import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppStorageConfig } from '../config/env.config';
import {
  PAYMENT_PROVIDER,
  PaymentProvider,
} from '../payments/payment-provider.interface';
import { PrismaService } from '../prisma/prisma.service';
import { APP_STORAGE_CONFIG } from '../storage/storage.module';

export const POSTER_PUBLISH_FEE_PAISE = 500; // ₹5.00

@Injectable()
export class PostersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER) private readonly provider: PaymentProvider,
    @Inject(APP_STORAGE_CONFIG) private readonly config: AppStorageConfig
  ) {}

  async createPoster(
    userId: string,
    body: {
      title: string;
      description: string;
      imageUrl: string;
      contactPhone: string;
      contactWhatsapp?: string;
      contactEmail?: string;
      district?: string;
    }
  ) {
    if (!body.title?.trim() || body.title.trim().length < 2) {
      throw new BadRequestException('Poster title is required (minimum 2 characters).');
    }
    if (!body.description?.trim()) {
      throw new BadRequestException('Poster description is required.');
    }
    if (!body.imageUrl?.trim()) {
      throw new BadRequestException('Poster image is required.');
    }
    if (!body.contactPhone?.trim() || body.contactPhone.trim().length < 8) {
      throw new BadRequestException('Valid contact phone number is required.');
    }

    const poster = await this.prisma.poster.create({
      data: {
        userId,
        title: body.title.trim(),
        description: body.description.trim(),
        imageUrl: body.imageUrl.trim(),
        contactPhone: body.contactPhone.trim(),
        contactWhatsapp: body.contactWhatsapp?.trim() || null,
        contactEmail: body.contactEmail?.trim() || null,
        district: body.district?.trim() || null,
        status: 'DRAFT',
        isPaid: false,
      },
    });
    return { poster };
  }

  async updatePoster(
    userId: string,
    posterId: string,
    body: {
      title?: string;
      description?: string;
      imageUrl?: string;
      contactPhone?: string;
      contactWhatsapp?: string;
      contactEmail?: string;
      district?: string;
    }
  ) {
    const existing = await this.prisma.poster.findUnique({ where: { id: posterId } });
    if (!existing) throw new NotFoundException('Poster not found.');
    if (existing.userId !== userId) {
      throw new ForbiddenException('You do not own this poster.');
    }

    // Editing an already-published poster updates its fields without charging again
    const poster = await this.prisma.poster.update({
      where: { id: posterId },
      data: {
        ...(body.title !== undefined ? { title: body.title.trim() } : {}),
        ...(body.description !== undefined ? { description: body.description.trim() } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl.trim() } : {}),
        ...(body.contactPhone !== undefined ? { contactPhone: body.contactPhone.trim() } : {}),
        ...(body.contactWhatsapp !== undefined
          ? { contactWhatsapp: body.contactWhatsapp?.trim() || null }
          : {}),
        ...(body.contactEmail !== undefined
          ? { contactEmail: body.contactEmail?.trim() || null }
          : {}),
        ...(body.district !== undefined ? { district: body.district?.trim() || null } : {}),
      },
    });
    return { poster };
  }

  async listPublishedPosters(district?: string) {
    const where: any = { status: 'PUBLISHED', isPaid: true };
    if (district?.trim() && district.trim().toLowerCase() !== 'all') {
      where.district = { equals: district.trim(), mode: 'insensitive' };
    }
    const posters = await this.prisma.poster.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      take: 50,
    });
    return { posters };
  }

  async listMyPosters(userId: string) {
    const posters = await this.prisma.poster.findMany({
      where: { userId },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return { posters };
  }

  async createPaymentOrder(userId: string, posterId: string) {
    const poster = await this.prisma.poster.findUnique({ where: { id: posterId } });
    if (!poster) throw new NotFoundException('Poster not found.');
    if (poster.userId !== userId) {
      throw new ForbiddenException('You do not own this poster.');
    }
    if (poster.isPaid) {
      throw new ConflictException('This poster is already paid and published.');
    }

    // Check if an existing PENDING payment order already exists for this poster
    const existingPending = await this.prisma.posterPayment.findFirst({
      where: { posterId, userId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
    if (existingPending && existingPending.razorpayOrderId) {
      return {
        posterPayment: existingPending,
        orderId: existingPending.razorpayOrderId,
        amountPaise: existingPending.amountPaise,
        currency: existingPending.currency,
        provider: existingPending.provider,
        keyId: this.config.payment.razorpayKeyId || undefined,
      };
    }

    const orderResult = await this.provider.createOrder({
      amountPaise: POSTER_PUBLISH_FEE_PAISE,
      currency: 'INR',
      receipt: `poster_${poster.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        purpose: 'POSTER_PUBLISHING_FEE',
        posterId: poster.id,
        userId,
      },
    });

    const posterPayment = await this.prisma.posterPayment.create({
      data: {
        posterId: poster.id,
        userId,
        amountPaise: POSTER_PUBLISH_FEE_PAISE,
        currency: 'INR',
        provider: orderResult.provider,
        razorpayOrderId: orderResult.orderId,
        transactionId: orderResult.transactionId,
        status: 'PENDING',
        verified: false,
      },
    });

    await this.prisma.poster.update({
      where: { id: poster.id },
      data: { status: 'PENDING_PAYMENT' },
    });

    return {
      posterPayment,
      orderId: orderResult.orderId,
      amountPaise: POSTER_PUBLISH_FEE_PAISE,
      currency: 'INR',
      provider: orderResult.provider,
      keyId: orderResult.publicKey || this.config.payment.razorpayKeyId || undefined,
    };
  }

  async verifyPayment(
    userId: string,
    posterId: string,
    body: {
      orderId: string;
      paymentId?: string;
      signature?: string;
    }
  ) {
    const poster = await this.prisma.poster.findUnique({ where: { id: posterId } });
    if (!poster) throw new NotFoundException('Poster not found.');
    if (poster.userId !== userId) {
      throw new ForbiddenException('You do not own this poster.');
    }
    if (poster.isPaid) {
      throw new ConflictException('Poster has already been paid for and published.');
    }

    const payment = await this.prisma.posterPayment.findFirst({
      where: {
        posterId,
        userId,
        razorpayOrderId: body.orderId,
      },
    });
    if (!payment) {
      throw new NotFoundException('Matching poster payment order not found.');
    }
    if (payment.verified || payment.status === 'SUCCESSFUL') {
      throw new ConflictException('Duplicate payment verification rejected.');
    }

    if (payment.provider === 'razorpay') {
      if (!body.paymentId || !body.signature) {
        throw new BadRequestException(
          'Razorpay paymentId and signature are required for verification.'
        );
      }
      const isValid = this.provider.verifyPaymentSignature
        ? this.provider.verifyPaymentSignature({
            orderId: body.orderId,
            paymentId: body.paymentId,
            signature: body.signature,
          })
        : false;
      if (!isValid) {
        await this.prisma.posterPayment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED',
            verified: false,
            failureReason: 'Invalid Razorpay signature',
          },
        });
        await this.prisma.poster.update({
          where: { id: poster.id },
          data: { status: 'DRAFT', isPaid: false },
        });
        throw new BadRequestException('Payment signature verification failed.');
      }
    } else {
      // Dummy provider verification: forbidden in production
      if (this.config.nodeEnv === 'production') {
        throw new ForbiddenException('Dummy payment verification is disabled in production.');
      }
      if (!body.orderId) {
        throw new BadRequestException('orderId is required.');
      }
    }

    const now = new Date();
    const updatedPayment = await this.prisma.posterPayment.update({
      where: { id: payment.id },
      data: {
        status: 'SUCCESSFUL',
        verified: true,
        razorpayPaymentId:
          body.paymentId || `pay_dev_${Date.now().toString(36)}`,
        razorpaySignature: body.signature || null,
      },
    });

    const updatedPoster = await this.prisma.poster.update({
      where: { id: poster.id },
      data: {
        status: 'PUBLISHED',
        isPaid: true,
        publishedAt: now,
      },
    });

    return {
      verified: true,
      poster: updatedPoster,
      payment: updatedPayment,
    };
  }

  async failPayment(
    userId: string,
    posterId: string,
    body: { orderId?: string; reason?: string; cancelled?: boolean }
  ) {
    const poster = await this.prisma.poster.findUnique({ where: { id: posterId } });
    if (!poster) throw new NotFoundException('Poster not found.');
    if (poster.userId !== userId) {
      throw new ForbiddenException('You do not own this poster.');
    }
    if (poster.isPaid) {
      throw new ConflictException('Already-paid poster cannot be marked failed.');
    }

    const payment = await this.prisma.posterPayment.findFirst({
      where: {
        posterId,
        userId,
        ...(body.orderId ? { razorpayOrderId: body.orderId } : {}),
        status: 'PENDING',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (payment) {
      await this.prisma.posterPayment.update({
        where: { id: payment.id },
        data: {
          status: body.cancelled ? 'CANCELLED' : 'FAILED',
          verified: false,
          failureReason: body.reason?.trim() || (body.cancelled ? 'Cancelled by user' : 'Payment failed'),
        },
      });
    }

    const updatedPoster = await this.prisma.poster.update({
      where: { id: posterId },
      data: { status: 'DRAFT', isPaid: false },
    });

    return { poster: updatedPoster, status: body.cancelled ? 'CANCELLED' : 'FAILED' };
  }

  // Admin Poster Payments Dashboard
  async adminGetPosterPayments(params: { status?: string; search?: string }) {
    const [totalPosters, publishedPosters, allPayments] = await Promise.all([
      this.prisma.poster.count(),
      this.prisma.poster.count({ where: { status: 'PUBLISHED', isPaid: true } }),
      this.prisma.posterPayment.findMany({
        include: {
          poster: true,
          user: {
            select: {
              id: true,
              email: true,
              phone: true,
              profile: { select: { fullName: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const pendingPayments = allPayments.filter((p) => p.status === 'PENDING').length;
    const successfulPaymentsList = allPayments.filter((p) => p.status === 'SUCCESSFUL');
    const failedPayments = allPayments.filter(
      (p) => p.status === 'FAILED' || p.status === 'CANCELLED'
    ).length;
    const totalRevenuePaise = successfulPaymentsList.reduce(
      (sum, p) => sum + Number(p.amountPaise || 0),
      0
    );

    const statusFilter = params.status?.trim().toUpperCase();
    const q = params.search?.trim().toLowerCase();

    const filtered = allPayments.filter((p) => {
      if (statusFilter && statusFilter !== 'ALL' && p.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.transactionId.toLowerCase().includes(q) ||
        String(p.razorpayOrderId || '').toLowerCase().includes(q) ||
        String(p.razorpayPaymentId || '').toLowerCase().includes(q) ||
        String(p.poster?.title || '').toLowerCase().includes(q) ||
        String(p.user?.email || '').toLowerCase().includes(q) ||
        String(p.user?.phone || '').toLowerCase().includes(q) ||
        String(p.user?.profile?.fullName || '').toLowerCase().includes(q)
      );
    });

    return {
      stats: {
        totalPosters,
        publishedPosters,
        pendingPayments,
        successfulPayments: successfulPaymentsList.length,
        failedPayments,
        totalRevenuePaise,
        totalRevenueInr: Math.round((totalRevenuePaise / 100) * 100) / 100,
      },
      payments: filtered,
    };
  }
}

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AppStorageConfig } from '../config/env.config';
import { PrismaService } from '../prisma/prisma.service';
import { APP_STORAGE_CONFIG } from '../storage/storage.module';
import {
  PAYMENT_PROVIDER,
  PaymentProvider,
} from './payment-provider.interface';

export interface CreateOrderRequestDto {
  planId?: string;
  planCode?: string;
  fullName?: string;
  bio?: string;
  district?: string;
  city?: string;
  idempotencyKey?: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER) private readonly provider: PaymentProvider,
    @Inject(APP_STORAGE_CONFIG) private readonly config: AppStorageConfig
  ) {}

  private assertDummySimulationAllowed() {
    if (this.config.nodeEnv === 'production') {
      throw new ForbiddenException(
        'Payment simulation endpoints are disabled in production.'
      );
    }
    if (this.config.payment.provider !== 'dummy') {
      throw new ForbiddenException(
        'Simulation endpoints are only available when PAYMENT_PROVIDER=dummy.'
      );
    }
  }

  private async calculatePlanAmountPaise(
    userId: string,
    plan: {
      id: string;
      code: string;
      module: string;
      tier: string;
      pricePaise: number;
      upgradePaise: number | null;
    }
  ): Promise<number> {
    if (plan.upgradePaise && plan.tier === 'PREMIUM') {
      const existingBasic = await this.prisma.membershipSubscription.findFirst({
        where: {
          userId,
          module: plan.module,
          tier: 'BASIC',
          status: 'ACTIVE',
        },
        orderBy: { createdAt: 'desc' },
      });
      if (existingBasic) {
        return plan.upgradePaise;
      }
    }
    return plan.pricePaise;
  }

  async createOrder(userId: string, dto: CreateOrderRequestDto) {
    if (!dto.planId && !dto.planCode) {
      throw new BadRequestException('planId or planCode is required.');
    }

    const plan = await this.prisma.membershipPlan.findFirst({
      where: {
        ...(dto.planId ? { id: dto.planId } : { code: dto.planCode }),
        isActive: true,
      },
    });
    if (!plan) {
      throw new NotFoundException('Membership plan not found or inactive.');
    }

    if (dto.idempotencyKey) {
      const existingByKey = await this.prisma.payment.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
        include: { plan: true, profile: true },
      });
      if (existingByKey) {
        if (existingByKey.userId !== userId) {
          throw new ForbiddenException('Unauthorized idempotency key.');
        }
        return this.formatPaymentResponse(existingByKey);
      }
    }

    // Step 3: Upsert UserProfile as PENDING_PAYMENT (prevents duplicate profile per user)
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user) {
      throw new NotFoundException('Authenticated user not found.');
    }

    const profile = await this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        fullName: (dto.fullName || 'StoreMate Member').trim(),
        bio: dto.bio?.trim() || null,
        district: dto.district?.trim() || null,
        city: dto.city?.trim() || null,
        selectedPlanId: plan.id,
        status: 'PENDING_PAYMENT',
      },
      update: {
        ...(dto.fullName ? { fullName: dto.fullName.trim() } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio.trim() || null } : {}),
        ...(dto.district ? { district: dto.district.trim() } : {}),
        ...(dto.city ? { city: dto.city.trim() } : {}),
        selectedPlanId: plan.id,
        ...(user.profile?.status === 'ACTIVE' ? {} : { status: 'PENDING_PAYMENT' }),
      },
    });

    // Prevent duplicate pending payment for same user + plan
    const existingPending = await this.prisma.payment.findFirst({
      where: {
        userId,
        planId: plan.id,
        status: 'PENDING',
        provider: this.provider.providerName,
      },
      include: { plan: true, profile: true },
      orderBy: { createdAt: 'desc' },
    });
    if (existingPending) {
      return this.formatPaymentResponse(existingPending);
    }

    // Backend calculates final payment amount (users cannot modify amount)
    const amountPaise = await this.calculatePlanAmountPaise(userId, plan);

    const orderResult = await this.provider.createOrder({
      amountPaise,
      currency: 'INR',
      receipt: `sm_${plan.code.slice(0, 14)}_${Date.now().toString(36)}`,
      notes: {
        userId,
        planId: plan.id,
        profileId: profile.id,
      },
    });

    const payment = await this.prisma.payment.create({
      data: {
        userId,
        profileId: profile.id,
        planId: plan.id,
        transactionId: orderResult.transactionId,
        amountPaise,
        currency: 'INR',
        provider: orderResult.provider,
        isTestData: orderResult.isTestData,
        idempotencyKey: dto.idempotencyKey || null,
        status: 'PENDING',
        razorpayOrderId: orderResult.orderId,
      },
      include: { plan: true, profile: true },
    });

    return {
      ...this.formatPaymentResponse(payment),
      publicKey: orderResult.publicKey,
    };
  }

  private async activatePaymentAndMembership(paymentId: string, razorpayPaymentId?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { plan: true, profile: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment record not found.');
    }
    if (payment.status === 'SUCCESSFUL') {
      throw new ConflictException('Payment has already been completed.');
    }
    if (payment.status === 'CANCELLED') {
      throw new BadRequestException(
        'Cancelled payments cannot be activated. Please create a new payment order to retry.'
      );
    }

    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + payment.plan.validityDays * 24 * 60 * 60 * 1000
    );

    const existingActive = await this.prisma.membershipSubscription.findFirst({
      where: {
        userId: payment.userId,
        module: payment.plan.module,
        status: 'ACTIVE',
      },
      orderBy: { createdAt: 'desc' },
    });

    const subscription = existingActive
      ? await this.prisma.membershipSubscription.update({
          where: { id: existingActive.id },
          data: {
            planId: payment.planId,
            tier: payment.plan.tier,
            status: 'ACTIVE',
            startsAt: existingActive.startsAt ?? now,
            expiresAt,
          },
        })
      : await this.prisma.membershipSubscription.create({
          data: {
            userId: payment.userId,
            planId: payment.planId,
            module: payment.plan.module,
            tier: payment.plan.tier,
            status: 'ACTIVE',
            startsAt: now,
            expiresAt,
          },
        });

    if (payment.profileId) {
      await this.prisma.userProfile.update({
        where: { id: payment.profileId },
        data: { status: 'ACTIVE', selectedPlanId: payment.planId },
      });
    }

    const updatedPayment = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'SUCCESSFUL',
        subscriptionId: subscription.id,
        paidAt: now,
        ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
      },
      include: { plan: true, profile: true },
    });

    return {
      payment: this.formatPaymentResponse(updatedPayment),
      subscription: {
        id: subscription.id,
        planId: subscription.planId,
        status: subscription.status,
        startDate: subscription.startsAt?.toISOString() ?? now.toISOString(),
        expiryDate: subscription.expiresAt?.toISOString() ?? expiresAt.toISOString(),
      },
    };
  }

  async simulateSuccess(userId: string, paymentId: string) {
    this.assertDummySimulationAllowed();
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found.');
    }
    if (payment.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to this payment.');
    }
    if (payment.provider !== 'dummy') {
      throw new ForbiddenException('Only dummy payments can be simulated.');
    }
    return this.activatePaymentAndMembership(paymentId);
  }

  async simulateFailure(userId: string, paymentId: string) {
    this.assertDummySimulationAllowed();
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { plan: true, profile: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found.');
    }
    if (payment.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to this payment.');
    }
    if (payment.status === 'SUCCESSFUL') {
      throw new ConflictException('Cannot mark a successful payment as failed.');
    }
    const updated = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'FAILED' },
      include: { plan: true, profile: true },
    });
    return {
      payment: this.formatPaymentResponse(updated),
      membershipActivated: false,
    };
  }

  async cancelPayment(userId: string, paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { plan: true, profile: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found.');
    }
    if (payment.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to this payment.');
    }
    if (payment.status === 'SUCCESSFUL') {
      throw new ConflictException('Cannot cancel an already successful payment.');
    }
    const updated = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'CANCELLED' },
      include: { plan: true, profile: true },
    });
    return {
      payment: this.formatPaymentResponse(updated),
      membershipActivated: false,
    };
  }

  async verifyRazorpayPayment(
    userId: string,
    dto: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }
  ) {
    if (this.provider.providerName !== 'razorpay' || !this.provider.verifyPaymentSignature) {
      throw new ForbiddenException('Razorpay provider is not active.');
    }
    const payment = await this.prisma.payment.findUnique({
      where: { razorpayOrderId: dto.razorpayOrderId },
    });
    if (!payment) {
      throw new NotFoundException('Payment order not found.');
    }
    if (payment.userId !== userId) {
      throw new ForbiddenException('Unauthorized payment verification.');
    }
    const valid = this.provider.verifyPaymentSignature({
      orderId: dto.razorpayOrderId,
      paymentId: dto.razorpayPaymentId,
      signature: dto.razorpaySignature,
    });
    if (!valid) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      });
      throw new BadRequestException('Invalid Razorpay payment signature.');
    }
    return this.activatePaymentAndMembership(payment.id, dto.razorpayPaymentId);
  }

  async handleRazorpayWebhook(rawBody: string, signature: string, payload: any) {
    if (this.provider.providerName !== 'razorpay' || !this.provider.verifyWebhookSignature) {
      throw new ForbiddenException('Razorpay webhook is only active when PAYMENT_PROVIDER=razorpay.');
    }
    if (!this.provider.verifyWebhookSignature(rawBody, signature)) {
      throw new BadRequestException('Invalid Razorpay webhook signature.');
    }
    const event = String(payload?.event || '');
    const eventId = String(
      payload?.payload?.payment?.entity?.id || `${event}:${payload?.created_at || Date.now()}`
    );
    const orderId = payload?.payload?.payment?.entity?.order_id;
    const rzpPayId = payload?.payload?.payment?.entity?.id;
    if (!orderId) return { received: true };

    const existingEvt = await this.prisma.paymentWebhookEvent.findUnique({
      where: { eventId },
    });
    if (existingEvt) {
      return { received: true, duplicate: true };
    }

    await this.prisma.paymentWebhookEvent.create({
      data: {
        eventId,
        provider: 'razorpay',
        eventType: event,
        payloadJson: payload,
      },
    });

    const payment = await this.prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
    });
    if (!payment) return { received: true };

    if (event === 'payment.captured' && payment.status !== 'SUCCESSFUL') {
      await this.activatePaymentAndMembership(payment.id, rzpPayId);
    } else if (event === 'payment.failed' && payment.status === 'PENDING') {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' },
      });
    }
    return { received: true };
  }

  async getPaymentStatus(userId: string, paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { plan: true, profile: true, subscription: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found.');
    }
    if (payment.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to this payment.');
    }
    return {
      payment: this.formatPaymentResponse(payment),
      subscription: payment.subscription
        ? {
            id: payment.subscription.id,
            status: payment.subscription.status,
            startDate: payment.subscription.startsAt?.toISOString() ?? null,
            expiryDate: payment.subscription.expiresAt?.toISOString() ?? null,
          }
        : null,
    };
  }

  async getMyTransactions(userId: string) {
    const rows = await this.prisma.payment.findMany({
      where: { userId },
      include: { plan: true, profile: true },
      orderBy: { createdAt: 'desc' },
    });
    return {
      transactions: rows.map((r) => this.formatPaymentResponse(r)),
    };
  }

  async getAdminPaymentReport(filters: { search?: string; status?: string; provider?: string }) {
    const where: any = {};
    if (filters.status) where.status = filters.status.toUpperCase();
    if (filters.provider) where.provider = filters.provider.toLowerCase();

    const rows = await this.prisma.payment.findMany({
      where,
      include: {
        user: { include: { profile: true } },
        plan: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const q = (filters.search || '').trim().toLowerCase();
    const filtered = q
      ? rows.filter(
          (r) =>
            r.transactionId.toLowerCase().includes(q) ||
            (r.user?.profile?.fullName || '').toLowerCase().includes(q) ||
            (r.plan?.name || '').toLowerCase().includes(q)
        )
      : rows;

    const totalAttempts = filtered.length;
    const successfulCount = filtered.filter((r) => r.status === 'SUCCESSFUL').length;
    const failedCount = filtered.filter((r) => r.status === 'FAILED').length;
    const pendingCount = filtered.filter((r) => r.status === 'PENDING').length;
    const cancelledCount = filtered.filter((r) => r.status === 'CANCELLED').length;

    // Separate simulated/test revenue from real revenue!
    const simulatedSuccessfulAmountInr =
      filtered
        .filter((r) => r.status === 'SUCCESSFUL' && r.isTestData)
        .reduce((sum, r) => sum + r.amountPaise, 0) / 100;
    const realSuccessfulAmountInr =
      filtered
        .filter((r) => r.status === 'SUCCESSFUL' && !r.isTestData)
        .reduce((sum, r) => sum + r.amountPaise, 0) / 100;

    return {
      summary: {
        totalAttempts,
        successfulCount,
        failedCount,
        pendingCount,
        cancelledCount,
        simulatedSuccessfulAmountInr,
        realSuccessfulAmountInr,
      },
      transactions: filtered.map((r) => ({
        id: r.id,
        transactionId: r.transactionId,
        customerName: r.user?.profile?.fullName || r.user?.email || 'StoreMate User',
        planName: r.plan?.name || 'Membership Plan',
        amountInr: r.amountPaise / 100,
        currency: r.currency,
        provider: r.provider,
        isTestData: r.isTestData,
        label: r.isTestData ? 'TEST DATA' : 'LIVE',
        status: r.status,
        paymentDate: (r.paidAt || r.createdAt).toISOString(),
      })),
    };
  }

  private formatPaymentResponse(p: any) {
    return {
      id: p.id,
      userId: p.userId,
      profileId: p.profileId ?? null,
      planId: p.planId,
      planName: p.plan?.name ?? null,
      transactionId: p.transactionId,
      orderId: p.razorpayOrderId ?? null,
      amountInr: p.amountPaise / 100,
      amountPaise: p.amountPaise,
      currency: p.currency,
      provider: p.provider,
      isTestData: Boolean(p.isTestData),
      status: p.status,
      profileStatus: p.profile?.status ?? null,
      paidAt: p.paidAt ? p.paidAt.toISOString() : null,
      createdAt: p.createdAt.toISOString(),
    };
  }
}

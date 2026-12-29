import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { POSTER_PUBLISH_FEE_PAISE, PostersService } from './posters.service';
import { DummyPaymentProvider } from '../payments/dummy-payment.provider';
import { RazorpayPaymentProvider } from '../payments/razorpay-payment.provider';
import { UsersService } from '../users/users.service';

function createMockPrisma() {
  const posters: any[] = [];
  const posterPayments: any[] = [];
  const users: any[] = [
    { id: 'user-1', email: 'user1@storemate.in', phone: '9876543210', preferredLanguage: 'en' },
  ];
  let seq = 1;
  const nextId = (p: string) => `${p}-${seq++}`;

  return {
    user: {
      update: async ({ where, data }: any) => {
        const idx = users.findIndex((u) => u.id === where.id);
        users[idx] = { ...users[idx], ...data };
        return users[idx];
      },
    },
    poster: {
      create: async ({ data }: any) => {
        const row = { id: nextId('poster'), createdAt: new Date(), updatedAt: new Date(), ...data };
        posters.push(row);
        return row;
      },
      findUnique: async ({ where }: any) => posters.find((p) => p.id === where.id) || null,
      findMany: async ({ where }: any = {}) =>
        posters.filter((p) => (!where?.userId || p.userId === where.userId)),
      update: async ({ where, data }: any) => {
        const idx = posters.findIndex((p) => p.id === where.id);
        posters[idx] = { ...posters[idx], ...data, updatedAt: new Date() };
        return posters[idx];
      },
      count: async ({ where }: any = {}) =>
        posters.filter((p) => (!where?.status || p.status === where.status)).length,
    },
    posterPayment: {
      create: async ({ data }: any) => {
        const row = { id: nextId('ppay'), createdAt: new Date(), updatedAt: new Date(), ...data };
        posterPayments.push(row);
        return row;
      },
      findFirst: async ({ where }: any) =>
        posterPayments.find(
          (pp) =>
            (!where.posterId || pp.posterId === where.posterId) &&
            (!where.userId || pp.userId === where.userId) &&
            (!where.status || pp.status === where.status) &&
            (!where.razorpayOrderId || pp.razorpayOrderId === where.razorpayOrderId)
        ) || null,
      update: async ({ where, data }: any) => {
        const idx = posterPayments.findIndex((pp) => pp.id === where.id);
        posterPayments[idx] = { ...posterPayments[idx], ...data, updatedAt: new Date() };
        return posterPayments[idx];
      },
      findMany: async () =>
        posterPayments.map((pp) => ({
          ...pp,
          poster: posters.find((p) => p.id === pp.posterId) || null,
          user: users.find((u) => u.id === pp.userId) || null,
        })),
    },
  };
}

describe('Posters ₹5 Payment & User Language Persistence', () => {
  const dummyConfig: any = {
    nodeEnv: 'development',
    payment: { provider: 'dummy', razorpayKeyId: '', razorpayKeySecret: '', razorpayWebhookSecret: '' },
  };

  it('persists user language preference and rejects invalid languages', async () => {
    const prisma = createMockPrisma();
    const usersService = new UsersService(prisma as any);

    const updated = await usersService.updateLanguage('user-1', 'ta');
    expect(updated.preferredLanguage).toBe('ta');

    await expect(usersService.updateLanguage('user-1', 'fr')).rejects.toThrow(
      BadRequestException
    );
  });

  it('creates draft poster, enforces ₹5 (500 paise) fee, handles failure without publishing, publishes on verify, and blocks duplicate payment', async () => {
    const prisma = createMockPrisma();
    const service = new PostersService(
      prisma as any,
      new DummyPaymentProvider(),
      dummyConfig
    );

    const { poster } = await service.createPoster('user-1', {
      title: 'Pongal Offer',
      description: 'Flat 25% off on silk sarees',
      imageUrl: 'https://example.com/poster.jpg',
      contactPhone: '9876543210',
      district: 'Madurai',
    });
    expect(poster.status).toBe('DRAFT');
    expect(poster.isPaid).toBe(false);

    // Other user cannot create order for user-1's poster
    await expect(service.createPaymentOrder('user-2', poster.id)).rejects.toThrow(
      ForbiddenException
    );

    // Create ₹5 payment order
    const order = await service.createPaymentOrder('user-1', poster.id);
    expect(order.amountPaise).toBe(POSTER_PUBLISH_FEE_PAISE);
    expect(order.amountPaise).toBe(500);

    // Failed payment keeps poster as DRAFT
    const failed = await service.failPayment('user-1', poster.id, {
      orderId: order.orderId,
      reason: 'Insufficient funds',
    });
    expect(failed.poster.status).toBe('DRAFT');
    expect(failed.poster.isPaid).toBe(false);

    // Retry payment order & verify
    const retryOrder = await service.createPaymentOrder('user-1', poster.id);
    const verified = await service.verifyPayment('user-1', poster.id, {
      orderId: retryOrder.orderId,
    });
    expect(verified.verified).toBe(true);
    expect(verified.poster.status).toBe('PUBLISHED');
    expect(verified.poster.isPaid).toBe(true);

    // Duplicate order or duplicate verification must be rejected
    await expect(service.createPaymentOrder('user-1', poster.id)).rejects.toThrow(
      ConflictException
    );
    await expect(
      service.verifyPayment('user-1', poster.id, { orderId: retryOrder.orderId })
    ).rejects.toThrow(ConflictException);

    // Editing already-published poster does not revoke paid/published state
    const edited = await service.updatePoster('user-1', poster.id, {
      title: 'Pongal Mega Offer Updated',
    });
    expect(edited.poster.status).toBe('PUBLISHED');
    expect(edited.poster.isPaid).toBe(true);

    // Admin stats reflect 1 published poster, 1 failed, 1 successful, ₹5.00 revenue
    const adminReport = await service.adminGetPosterPayments({});
    expect(adminReport.stats.totalPosters).toBe(1);
    expect(adminReport.stats.publishedPosters).toBe(1);
    expect(adminReport.stats.successfulPayments).toBe(1);
    expect(adminReport.stats.failedPayments).toBe(1);
    expect(adminReport.stats.totalRevenuePaise).toBe(500);
    expect(adminReport.stats.totalRevenueInr).toBe(5);
  });

  it('verifies Razorpay HMAC signature on backend and rejects forged signatures', async () => {
    const prisma = createMockPrisma();
    const secret = 'rzp_test_secret_12345';
    const rzpConfig: any = {
      nodeEnv: 'production',
      payment: {
        provider: 'razorpay',
        razorpayKeyId: 'rzp_test_key',
        razorpayKeySecret: secret,
        razorpayWebhookSecret: 'whsec_test',
      },
    };
    const mockRzpClient: any = {
      orders: {
        create: async () => ({ id: 'order_rzp_500' }),
      },
    };
    const rzpProvider = new RazorpayPaymentProvider(rzpConfig, mockRzpClient);
    const service = new PostersService(prisma as any, rzpProvider, rzpConfig);

    const { poster } = await service.createPoster('user-1', {
      title: 'RZP Poster',
      description: 'Test poster',
      imageUrl: 'https://example.com/p.jpg',
      contactPhone: '9876543210',
    });

    const order = await service.createPaymentOrder('user-1', poster.id);
    expect(order.orderId).toBe('order_rzp_500');

    // Forged signature must fail and keep poster DRAFT
    await expect(
      service.verifyPayment('user-1', poster.id, {
        orderId: 'order_rzp_500',
        paymentId: 'pay_123',
        signature: 'forged_sig',
      })
    ).rejects.toThrow(BadRequestException);

    // Retry order & valid signature succeeds
    const retry = await service.createPaymentOrder('user-1', poster.id);
    const validSig = createHmac('sha256', secret)
      .update(`${retry.orderId}|pay_valid_999`)
      .digest('hex');

    const res = await service.verifyPayment('user-1', poster.id, {
      orderId: retry.orderId,
      paymentId: 'pay_valid_999',
      signature: validSig,
    });
    expect(res.poster.status).toBe('PUBLISHED');
    expect(res.poster.isPaid).toBe(true);
  });
});

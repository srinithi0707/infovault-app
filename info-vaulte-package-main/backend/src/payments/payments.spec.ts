import { ConflictException, ForbiddenException } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { buildStorageConfig, validateEnv } from '../config/env.config';
import { DummyPaymentProvider } from './dummy-payment.provider';
import { createPaymentProvider } from './payments.module';
import { PaymentsService } from './payments.service';
import { RazorpayPaymentProvider } from './razorpay-payment.provider';

describe('StoreMate Dummy Payment Gateway & Membership Activation', () => {
  const createConfig = (overrides: Record<string, unknown> = {}) => {
    const env = validateEnv({
      NODE_ENV: 'test',
      PORT: '5000',
      STORAGE_PROVIDER: 'local',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
      PAYMENT_PROVIDER: 'dummy',
      ...overrides,
    });
    return buildStorageConfig(env);
  };

  const createInMemoryPrisma = () => {
    const users = new Map<string, any>([
      ['user-1', { id: 'user-1', email: 'aravind@storemate.in', phone: '9842200123', profile: null }],
      ['user-2', { id: 'user-2', email: 'other@storemate.in', phone: '9842200999', profile: null }],
    ]);
    const profiles = new Map<string, any>();
    const plans = new Map<string, any>([
      [
        'plan-std-300',
        {
          id: 'plan-std-300',
          code: 'shops-services-basic',
          module: 'shops_services',
          tier: 'BASIC',
          name: 'Standard Business Profile',
          pricePaise: 30000,
          upgradePaise: null,
          validityDays: 365,
          isActive: true,
        },
      ],
    ]);
    const subscriptions = new Map<string, any>();
    const payments = new Map<string, any>();

    const attachRelations = (p: any) => ({
      ...p,
      plan: plans.get(p.planId) || null,
      profile: p.profileId ? profiles.get(p.profileId) || null : null,
      subscription: p.subscriptionId ? subscriptions.get(p.subscriptionId) || null : null,
      user: users.get(p.userId)
        ? { ...users.get(p.userId), profile: profiles.get(`prof-${p.userId}`) || null }
        : null,
    });

    const txClient: any = {
      membershipPlan: {
        findFirst: jest.fn(async ({ where }: any) => {
          for (const pl of plans.values()) {
            if (where.id && pl.id === where.id && pl.isActive) return pl;
            if (where.code && pl.code === where.code && pl.isActive) return pl;
          }
          return null;
        }),
      },
      user: {
        findUnique: jest.fn(async ({ where }: any) => {
          const u = users.get(where.id);
          if (!u) return null;
          return { ...u, profile: profiles.get(`prof-${u.id}`) || null };
        }),
      },
      userProfile: {
        upsert: jest.fn(async ({ where, create, update }: any) => {
          const key = `prof-${where.userId}`;
          const existing = profiles.get(key);
          const next = existing
            ? { ...existing, ...update, updatedAt: new Date() }
            : { id: key, ...create, createdAt: new Date(), updatedAt: new Date() };
          profiles.set(key, next);
          return next;
        }),
        update: jest.fn(async ({ where, data }: any) => {
          const existing = profiles.get(where.id);
          const next = { ...existing, ...data, updatedAt: new Date() };
          profiles.set(where.id, next);
          return next;
        }),
      },
      membershipSubscription: {
        findFirst: jest.fn(async ({ where }: any) => {
          for (const s of subscriptions.values()) {
            if (
              s.userId === where.userId &&
              s.module === where.module &&
              s.status === where.status
            ) {
              return s;
            }
          }
          return null;
        }),
        create: jest.fn(async ({ data }: any) => {
          const id = `sub-${subscriptions.size + 1}`;
          const rec = { id, ...data, createdAt: new Date(), updatedAt: new Date() };
          subscriptions.set(id, rec);
          return rec;
        }),
        update: jest.fn(async ({ where, data }: any) => {
          const existing = subscriptions.get(where.id);
          const next = { ...existing, ...data, updatedAt: new Date() };
          subscriptions.set(where.id, next);
          return next;
        }),
      },
      payment: {
        findUnique: jest.fn(async ({ where }: any) => {
          for (const p of payments.values()) {
            if (where.id && p.id === where.id) return attachRelations(p);
            if (where.idempotencyKey && p.idempotencyKey === where.idempotencyKey)
              return attachRelations(p);
            if (where.razorpayOrderId && p.razorpayOrderId === where.razorpayOrderId)
              return attachRelations(p);
          }
          return null;
        }),
        findFirst: jest.fn(async ({ where }: any) => {
          for (const p of payments.values()) {
            if (
              p.userId === where.userId &&
              p.planId === where.planId &&
              p.status === where.status &&
              p.provider === where.provider
            ) {
              return attachRelations(p);
            }
          }
          return null;
        }),
        findMany: jest.fn(async ({ where }: any) => {
          const list: any[] = [];
          for (const p of payments.values()) {
            if (where?.userId && p.userId !== where.userId) continue;
            if (where?.status && p.status !== where.status) continue;
            if (where?.provider && p.provider !== where.provider) continue;
            list.push(attachRelations(p));
          }
          return list;
        }),
        create: jest.fn(async ({ data }: any) => {
          const id = `pay-${payments.size + 1}`;
          const rec = { id, ...data, createdAt: new Date(), updatedAt: new Date() };
          payments.set(id, rec);
          return attachRelations(rec);
        }),
        update: jest.fn(async ({ where, data }: any) => {
          const existing = payments.get(where.id);
          const next = { ...existing, ...data, updatedAt: new Date() };
          payments.set(where.id, next);
          return attachRelations(next);
        }),
      },
    };

    return {
      ...txClient,
      profiles,
      subscriptions,
      payments,
      $transaction: jest.fn(async (cb: any) => cb(txClient)),
    };
  };

  it('validates PAYMENT_PROVIDER=razorpay startup error when keys are missing', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        PORT: '5000',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
        PAYMENT_PROVIDER: 'razorpay',
        RAZORPAY_KEY_ID: '',
        RAZORPAY_KEY_SECRET: '',
      })
    ).toThrow(/PAYMENT_PROVIDER=razorpay requires missing Razorpay environment variables/);
  });

  it('creates PENDING_PAYMENT profile, dummy order, simulates success, and calculates expiry', async () => {
    const prisma = createInMemoryPrisma();
    const cfg = createConfig();
    const provider = createPaymentProvider(cfg);
    expect(provider).toBeInstanceOf(DummyPaymentProvider);

    const service = new PaymentsService(prisma as any, provider, cfg);
    const order = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
      fullName: 'Aravind Kumar',
      district: 'Coimbatore',
    });

    expect(order.status).toBe('PENDING');
    expect(order.profileStatus).toBe('PENDING_PAYMENT');
    expect(order.amountInr).toBe(300);
    expect(order.isTestData).toBe(true);

    const res = await service.simulateSuccess('user-1', order.id);
    expect(res.payment.status).toBe('SUCCESSFUL');
    expect(res.payment.profileStatus).toBe('ACTIVE');
    expect(res.subscription.status).toBe('ACTIVE');

    const startMs = new Date(res.subscription.startDate).getTime();
    const expMs = new Date(res.subscription.expiryDate).getTime();
    const diffDays = Math.round((expMs - startMs) / 86400000);
    expect(diffDays).toBe(365);

    // Duplicate payment success prevented
    await expect(service.simulateSuccess('user-1', order.id)).rejects.toThrow(
      ConflictException
    );
  });

  it('handles failed payment, cancellation, and retry without premature activation', async () => {
    const prisma = createInMemoryPrisma();
    const cfg = createConfig();
    const service = new PaymentsService(prisma as any, new DummyPaymentProvider(), cfg);

    const order1 = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
      fullName: 'Aravind Kumar',
    });

    const failed = await service.simulateFailure('user-1', order1.id);
    expect(failed.payment.status).toBe('FAILED');
    expect(failed.membershipActivated).toBe(false);
    expect(prisma.subscriptions.size).toBe(0);

    // Retry creates a fresh order
    const order2 = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
      fullName: 'Aravind Kumar',
    });
    expect(order2.id).not.toBe(order1.id);

    const cancelled = await service.cancelPayment('user-1', order2.id);
    expect(cancelled.payment.status).toBe('CANCELLED');
    expect(cancelled.membershipActivated).toBe(false);

    // Retry again and succeed
    const order3 = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
      fullName: 'Aravind Kumar',
    });
    const success = await service.simulateSuccess('user-1', order3.id);
    expect(success.payment.status).toBe('SUCCESSFUL');
    expect(prisma.subscriptions.size).toBe(1);
  });

  it('blocks unauthorized user access and disables simulation in production', async () => {
    const prisma = createInMemoryPrisma();
    const cfg = createConfig();
    const service = new PaymentsService(prisma as any, new DummyPaymentProvider(), cfg);

    const order = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
    });

    await expect(service.simulateSuccess('user-2', order.id)).rejects.toThrow(
      ForbiddenException
    );
    await expect(service.getPaymentStatus('user-2', order.id)).rejects.toThrow(
      ForbiddenException
    );

    const prodCfg = createConfig({ NODE_ENV: 'production' });
    const prodService = new PaymentsService(prisma as any, new DummyPaymentProvider(), prodCfg);
    await expect(prodService.simulateSuccess('user-1', order.id)).rejects.toThrow(
      ForbiddenException
    );
  });

  it('generates Admin payment report separating TEST DATA from real revenue', async () => {
    const prisma = createInMemoryPrisma();
    const cfg = createConfig();
    const service = new PaymentsService(prisma as any, new DummyPaymentProvider(), cfg);

    const o1 = await service.createOrder('user-1', {
      planCode: 'shops-services-basic',
      fullName: 'Aravind Kumar',
    });
    await service.simulateSuccess('user-1', o1.id);

    const o2 = await service.createOrder('user-2', {
      planCode: 'shops-services-basic',
      fullName: 'Priya S',
    });
    await service.simulateFailure('user-2', o2.id);

    const report = await service.getAdminPaymentReport({});
    expect(report.summary.totalAttempts).toBe(2);
    expect(report.summary.successfulCount).toBe(1);
    expect(report.summary.failedCount).toBe(1);
    expect(report.summary.simulatedSuccessfulAmountInr).toBe(300);
    expect(report.summary.realSuccessfulAmountInr).toBe(0);
    expect(report.transactions[0].label).toBe('TEST DATA');
  });

  it('verifies Razorpay signatures correctly on RazorpayPaymentProvider', () => {
    const cfg = createConfig({
      PAYMENT_PROVIDER: 'razorpay',
      RAZORPAY_KEY_ID: 'rzp_test_123',
      RAZORPAY_KEY_SECRET: 'rzp_secret_xyz',
      RAZORPAY_WEBHOOK_SECRET: 'whsec_abc',
    });
    const rzp = new RazorpayPaymentProvider(cfg, { orders: { create: jest.fn() } } as any);
    const sig = createHmac('sha256', 'rzp_secret_xyz')
      .update('order_1|pay_1')
      .digest('hex');

    expect(rzp.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_1', signature: sig })).toBe(true);
    expect(rzp.verifyPaymentSignature({ orderId: 'order_1', paymentId: 'pay_1', signature: 'bad' })).toBe(false);
  });
});

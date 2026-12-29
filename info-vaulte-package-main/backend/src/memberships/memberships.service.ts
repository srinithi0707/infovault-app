import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureDefaultPlans() {
    const existingCanonical = await this.prisma.membershipPlan.findUnique({
      where: { code: 'BUSINESS_PREMIUM' },
    });
    if (existingCanonical) return;

    const defaults = [
      {
        code: 'PROFILE_BASIC',
        module: 'profile',
        tier: 'BASIC' as const,
        name: 'Profile',
        pricePaise: 10000,
        upgradePaise: null,
        maxItems: 5,
        validityDays: 36500,
        allowsEPage: true,
        allowsReviews: false,
      },
      {
        code: 'PROFILE_UNLIMITED',
        module: 'profile',
        tier: 'PREMIUM' as const,
        name: 'Unlimited Profile',
        pricePaise: 140000,
        upgradePaise: 130000,
        maxItems: null,
        validityDays: 36500,
        allowsEPage: true,
        allowsReviews: true,
      },
      {
        code: 'BUSINESS_BASIC',
        module: 'business',
        tier: 'BASIC' as const,
        name: 'Business Profile',
        pricePaise: 20000,
        upgradePaise: null,
        maxItems: 10,
        validityDays: 36500,
        allowsEPage: true,
        allowsReviews: false,
      },
      {
        code: 'BUSINESS_PREMIUM',
        module: 'business',
        tier: 'PREMIUM' as const,
        name: 'Premium Business Profile',
        pricePaise: 100000,
        upgradePaise: 80000,
        maxItems: null,
        validityDays: 36500,
        allowsEPage: true,
        allowsReviews: true,
      },
      {
        code: 'shops-services-basic',
        module: 'shops_services',
        tier: 'BASIC' as const,
        name: 'Business Basic',
        pricePaise: 20000,
        upgradePaise: null,
        maxItems: 10,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: false,
      },
      {
        code: 'shops-services-premium-upgrade',
        module: 'shops_services',
        tier: 'PREMIUM' as const,
        name: 'Business Pro',
        pricePaise: 180000,
        upgradePaise: 160000,
        maxItems: null,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: true,
      },
      {
        code: 'career-basic',
        module: 'career_portfolio',
        tier: 'BASIC' as const,
        name: 'Portfolio / Education Basic',
        pricePaise: 10000,
        upgradePaise: null,
        maxItems: 5,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: false,
      },
      {
        code: 'career-pro',
        module: 'career_portfolio',
        tier: 'PREMIUM' as const,
        name: 'Portfolio / Education Pro',
        pricePaise: 140000,
        upgradePaise: 130000,
        maxItems: null,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: true,
      },
      {
        code: 'elite-exclusive',
        module: 'elite',
        tier: 'PREMIUM' as const,
        name: 'StoreMate E Badge Membership',
        pricePaise: 180000,
        upgradePaise: null,
        maxItems: null,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: true,
      },
      {
        code: 'government-participation',
        module: 'government',
        tier: 'GOVERNMENT' as const,
        name: 'Government Participation Membership',
        pricePaise: 50000,
        upgradePaise: null,
        maxItems: null,
        validityDays: 365,
        allowsEPage: true,
        allowsReviews: false,
      },
    ];

    for (const p of defaults) {
      await this.prisma.membershipPlan.upsert({
        where: { code: p.code },
        create: p,
        update: {
          name: p.name,
          pricePaise: p.pricePaise,
          upgradePaise: p.upgradePaise,
          maxItems: p.maxItems,
          allowsEPage: p.allowsEPage,
          allowsReviews: p.allowsReviews,
        },
      });
    }
  }

  async getPlans() {
    await this.ensureDefaultPlans();
    const plans = await this.prisma.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: [{ module: 'asc' }, { pricePaise: 'asc' }],
    });
    return {
      plans: plans.map((p) => ({
        ...p,
        priceInr: p.pricePaise / 100,
        upgradeInr: p.upgradePaise !== null ? p.upgradePaise / 100 : null,
      })),
    };
  }

  async getMyMemberships(userId: string) {
    const now = new Date();
    // Auto-expire elapsed active subscriptions on the backend
    await this.prisma.membershipSubscription.updateMany({
      where: {
        userId,
        status: 'ACTIVE',
        expiresAt: { lt: now },
      },
      data: { status: 'EXPIRED' },
    });

    const memberships = await this.prisma.membershipSubscription.findMany({
      where: { userId },
      include: { plan: true, payments: true },
      orderBy: { createdAt: 'desc' },
    });

    const activeSubs = memberships.filter((m) => m.status === 'ACTIVE');
    const hasCode = (codes: string[]) =>
      activeSubs.some((m) => codes.includes(String(m.plan?.code || '')));

    const entitlements = {
      profileBasic: hasCode(['PROFILE_BASIC', 'PROFILE_UNLIMITED', 'career-basic', 'career-pro']),
      profileUnlimited: hasCode(['PROFILE_UNLIMITED', 'career-pro']),
      canPostUnlimitedReviews: hasCode(['PROFILE_UNLIMITED', 'career-pro', 'BUSINESS_PREMIUM']),
      businessBasic: hasCode(['BUSINESS_BASIC', 'BUSINESS_PREMIUM', 'shops-services-basic', 'shops-services-premium-upgrade']),
      businessPremium: hasCode(['BUSINESS_PREMIUM', 'shops-services-premium-upgrade']),
    };

    return {
      memberships: memberships.map((m) => ({
        ...m,
        remainingDays: m.expiresAt
          ? Math.max(0, Math.ceil((m.expiresAt.getTime() - now.getTime()) / 86400000))
          : 0,
      })),
      entitlements,
    };
  }

  async getMembershipById(userId: string, id: string) {
    const sub = await this.prisma.membershipSubscription.findUnique({
      where: { id },
      include: { plan: true, payments: true },
    });
    if (!sub) throw new NotFoundException('Membership not found.');
    if (sub.userId !== userId) throw new ForbiddenException('Unauthorized access.');
    return { membership: sub };
  }
}

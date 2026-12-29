import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { MembershipsService } from '../memberships/memberships.service';
import { ProfilesService } from './profiles.service';

describe('StoreMate Profiles, Career Privacy, Memberships & Admin', () => {
  const createMockPrisma = () => {
    const listings = new Map<string, any>();
    const plans = new Map<string, any>();
    const subscriptions = new Map<string, any>();
    const admins = new Map<string, any>();
    const auditLogs: any[] = [];

    return {
      listings,
      subscriptions,
      auditLogs,
      listingProfile: {
        create: jest.fn(async ({ data }: any) => {
          const id = `lp-${listings.size + 1}`;
          const rec = { id, ...data, createdAt: new Date(), updatedAt: new Date() };
          listings.set(id, rec);
          return rec;
        }),
        findMany: jest.fn(async ({ where }: any) => {
          const out: any[] = [];
          for (const r of listings.values()) {
            if (r.softDeletedAt) continue;
            if (where.ownerId && r.ownerId !== where.ownerId) continue;
            if (where.categoryKey && r.categoryKey !== where.categoryKey) continue;
            out.push(r);
          }
          return out;
        }),
        findFirst: jest.fn(async ({ where }: any) => {
          for (const r of listings.values()) {
            if (r.id === where.id && !r.softDeletedAt) return r;
          }
          return null;
        }),
        findUnique: jest.fn(async ({ where }: any) => listings.get(where.id) || null),
        update: jest.fn(async ({ where, data }: any) => {
          const existing = listings.get(where.id);
          const next = { ...existing, ...data, updatedAt: new Date() };
          listings.set(where.id, next);
          return next;
        }),
      },
      membershipPlan: {
        count: jest.fn(async () => plans.size),
        findUnique: jest.fn(async ({ where }: any) => plans.get(where.code) || null),
        upsert: jest.fn(async ({ where, create }: any) => {
          if (!plans.has(where.code)) {
            plans.set(where.code, { id: `plan-${plans.size + 1}`, ...create });
          }
          return plans.get(where.code);
        }),
        findMany: jest.fn(async () => Array.from(plans.values())),
      },
      membershipSubscription: {
        updateMany: jest.fn(async ({ where, data }: any) => {
          const now = where.expiresAt?.lt || new Date();
          for (const s of subscriptions.values()) {
            if (s.userId === where.userId && s.status === 'ACTIVE' && s.expiresAt < now) {
              s.status = data.status;
            }
          }
          return { count: 1 };
        }),
        findMany: jest.fn(async ({ where }: any) =>
          Array.from(subscriptions.values()).filter((s) => s.userId === where.userId)
        ),
      },
      admin: {
        count: jest.fn(async () => admins.size),
        create: jest.fn(async ({ data }: any) => {
          const rec = { id: `adm-${admins.size + 1}`, isActive: true, ...data };
          admins.set(rec.username, rec);
          return rec;
        }),
        findUnique: jest.fn(async ({ where }: any) => admins.get(where.username) || null),
      },
      auditLog: {
        create: jest.fn(async ({ data }: any) => {
          auditLogs.push(data);
          return data;
        }),
      },
    };
  };

  it('creates, edits, and soft-deletes profiles across categories with owner enforcement', async () => {
    const prisma = createMockPrisma();
    const service = new ProfilesService(prisma as any);

    const created = await service.createProfile('owner-1', {
      categoryKey: 'shops',
      profileType: 'business',
      title: 'Kovai Electronics',
      description: 'Authorized electronics & home appliances store.',
      district: 'Coimbatore',
      phone: '9842200123',
    });

    expect(created.profile.profileCode).toMatch(/^SM-SHO-/);
    expect(created.profile.ownerId).toBe('owner-1');

    // Non-owner cannot edit or delete
    await expect(
      service.updateProfile('other-user', created.profile.id, { title: 'Hacked' })
    ).rejects.toThrow(ForbiddenException);
    await expect(
      service.deleteProfile('other-user', created.profile.id)
    ).rejects.toThrow(ForbiddenException);

    // Owner can edit and delete
    const updated = await service.updateProfile('owner-1', created.profile.id, {
      title: 'Kovai Electronics Pro',
    });
    expect(updated.profile.title).toBe('Kovai Electronics Pro');

    const deleted = await service.deleteProfile('owner-1', created.profile.id);
    expect(deleted.deleted).toBe(true);
  });

  it('enforces Career Hub contact privacy (defaults FALSE and hides disabled numbers publicly)', async () => {
    const prisma = createMockPrisma();
    const service = new ProfilesService(prisma as any);

    const careerPrivate = await service.createProfile('owner-1', {
      categoryKey: 'career',
      profileType: 'career',
      title: 'Arjun Electrician',
      description: 'Licensed industrial and residential electrician.',
      district: 'Tiruppur',
      phone: '9842200111',
      whatsapp: '9842200222',
      details: {}, // showPhone & showWhatsapp omitted -> must default to false
    });

    const publicView = await service.getProfileById(careerPrivate.profile.id, 'viewer-2');
    expect(publicView.profile.phone).toBe('');
    expect(publicView.profile.whatsapp).toBe('');

    const ownerView = await service.getProfileById(careerPrivate.profile.id, 'owner-1');
    expect(ownerView.profile.ownerId).toBe('owner-1');
  });

  it('seeds default membership plans and auto-expires elapsed subscriptions', async () => {
    const prisma = createMockPrisma();
    const svc = new MembershipsService(prisma as any);

    const { plans } = await svc.getPlans();
    expect(plans.length).toBeGreaterThanOrEqual(5);
    expect(plans.some((p) => p.code === 'shops-services-basic' && p.priceInr === 200)).toBe(true);

    prisma.subscriptions.set('sub-expired', {
      id: 'sub-expired',
      userId: 'user-1',
      status: 'ACTIVE',
      expiresAt: new Date(Date.now() - 86400000), // yesterday
    });

    const { memberships } = await svc.getMyMemberships('user-1');
    expect(memberships[0].status).toBe('EXPIRED');
    expect(memberships[0].remainingDays).toBe(0);
  });

  it('authenticates Admin with Argon2id and logs profile approval in AuditLog', async () => {
    const prisma = createMockPrisma();
    const jwt = { signAsync: jest.fn(async () => 'mock-admin-jwt') } as any;
    const adminSvc = new AdminService(prisma as any, jwt);

    const loginRes = await adminSvc.login('admin', 'StoreMateAdmin@2026');
    expect(loginRes.token).toBe('mock-admin-jwt');

    await expect(adminSvc.login('admin', 'wrong-password')).rejects.toThrow(
      UnauthorizedException
    );

    const profSvc = new ProfilesService(prisma as any);
    const { profile } = await profSvc.createProfile('user-1', {
      categoryKey: 'services',
      profileType: 'BUSINESS',
      title: 'Fast AC Service',
      description: 'Same-day AC repair and installation.',
      district: 'Chennai',
    });

    const approved = await adminSvc.updateProfileStatus('adm-1', profile.id, 'APPROVED');
    expect(approved.profile.status).toBe('APPROVED');
    expect(approved.profile.isPublished).toBe(true);
    expect(prisma.auditLogs.length).toBe(1);
  });

  it('enforces BUSINESS and PORTFOLIO profile types with portfolioCategory storage and updates', async () => {
    const prisma = createMockPrisma();
    const service = new ProfilesService(prisma as any);

    const created = await service.createProfile('user-portfolio-1', {
      categoryKey: 'portfolio',
      profileType: 'PORTFOLIO',
      portfolioCategory: 'Rotaract',
      title: 'Priya S Portfolio',
      description: 'Rotaract community lead and software developer.',
      district: 'Coimbatore',
    });

    expect(created.profile.profileType).toBe('PORTFOLIO');
    expect(created.profile.subcategory).toBe('Rotaract');
    expect((created.profile.detailsJson as Record<string, any>)?.portfolioCategory).toBe('Rotaract');

    const updated = await service.updateProfile('user-portfolio-1', created.profile.id, {
      portfolioCategory: 'Freelancer',
    });
    expect(updated.profile.subcategory).toBe('Freelancer');
    expect((updated.profile.detailsJson as Record<string, any>)?.portfolioCategory).toBe('Freelancer');

    await expect(
      service.createProfile('user-portfolio-1', {
        categoryKey: 'government',
        profileType: 'government',
        title: 'Invalid Type',
        description: 'Should fail validation.',
        district: 'Chennai',
      })
    ).rejects.toThrow();
  });
});

import argon2 from 'argon2';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

async function verifyAdminPassword(hash: string, plain: string): Promise<boolean> {
  if (hash.startsWith('$argon2')) {
    return argon2.verify(hash, plain).catch(() => false);
  }
  return bcrypt.compare(plain, hash).catch(() => false);
}

export async function ensureDefaultAdmin(): Promise<void> {
  const count = await prisma.admin.count();
  if (count > 0) return;

  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!username || !password) {
    throw new AppError(
      503,
      'Admin account is not initialized. Configure ADMIN_USERNAME and ADMIN_PASSWORD in the backend environment.',
      'ADMIN_NOT_CONFIGURED'
    );
  }
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.create({
    data: {
      username,
      email: process.env.ADMIN_EMAIL || 'admin@infovault.in',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
}

export async function adminLogin(usernameRaw: string, passwordRaw: string) {
  const identifier = String(usernameRaw || '').trim();
  const password = String(passwordRaw || '');
  if (!identifier || !password) {
    throw new AppError(400, 'Username and password are required.', 'VALIDATION_ERROR');
  }

  await ensureDefaultAdmin();

  let admin = await prisma.admin.findUnique({ where: { username: identifier } });
  if (!admin && identifier.includes('@')) {
    admin = await prisma.admin.findUnique({ where: { email: identifier.toLowerCase() } });
  }

  if (!admin || !admin.isActive) {
    throw new AppError(401, 'Invalid admin username or password.', 'INVALID_ADMIN_CREDENTIALS');
  }

  const valid = await verifyAdminPassword(admin.passwordHash, password);
  if (!valid) {
    throw new AppError(401, 'Invalid admin username or password.', 'INVALID_ADMIN_CREDENTIALS');
  }

  const token = jwt.sign(
    {
      sub: admin.id,
      username: admin.username,
      role: admin.role,
      type: 'admin',
    },
    ENV.JWT_SECRET,
    { expiresIn: '8h' }
  );

  await prisma.auditLog
    .create({
      data: {
        adminId: admin.id,
        action: 'ADMIN_LOGIN',
        entityType: 'Admin',
        entityId: admin.id,
        details: `Admin "${admin.username}" signed into InfoVault Admin Portal`,
      },
    })
    .catch(() => {});

  return {
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      fullName: admin.username,
      role: admin.role,
    },
  };
}

export async function getAdminMe(adminId: string) {
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { id: true, username: true, email: true, role: true, isActive: true },
  });
  if (!admin || !admin.isActive) {
    throw new AppError(401, 'Invalid admin session.', 'ADMIN_UNAUTHORIZED');
  }
  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
    fullName: admin.username,
    role: admin.role,
  };
}

export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string
) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) {
    throw new AppError(404, 'Admin not found.', 'NOT_FOUND');
  }
  const valid = await verifyAdminPassword(admin.passwordHash, currentPassword);
  if (!valid) {
    throw new AppError(401, 'Current password is incorrect.', 'INVALID_CREDENTIALS');
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.admin.update({
    where: { id: adminId },
    data: { passwordHash },
  });
  await prisma.auditLog
    .create({
      data: {
        adminId,
        action: 'PASSWORD_CHANGED',
        entityType: 'Admin',
        entityId: adminId,
        details: 'Updated admin password',
      },
    })
    .catch(() => {});
  return { ok: true };
}

function buildTimeBuckets(period: AnalyticsPeriod): { key: string; label: string; start: Date; end: Date }[] {
  const now = new Date();
  const buckets: { key: string; label: string; start: Date; end: Date }[] = [];

  if (period === 'daily') {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
      const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      buckets.push({ key: start.toISOString().slice(0, 10), label, start, end });
    }
  } else if (period === 'weekly') {
    for (let i = 7; i >= 0; i--) {
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7, 23, 59, 59, 999);
      const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6, 0, 0, 0, 0);
      const label = `W${8 - i} (${start.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })})`;
      buckets.push({ key: `w-${i}`, label, start, end });
    }
  } else if (period === 'yearly') {
    for (let i = 3; i >= 0; i--) {
      const yr = now.getFullYear() - i;
      const start = new Date(yr, 0, 1, 0, 0, 0, 0);
      const end = new Date(yr, 11, 31, 23, 59, 59, 999);
      buckets.push({ key: String(yr), label: String(yr), start, end });
    }
  } else {
    // monthly (last 6 months)
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label, start, end });
    }
  }

  return buckets;
}

export async function getAdminOverview(period: AnalyticsPeriod = 'monthly') {
  const [
    totalUsers,
    activeUsers,
    totalBusinessProfiles,
    totalPortfolios,
    totalPosters,
    totalEmergency,
    recentUsers,
    allUsersTimestamps,
    payments,
    posterPayments,
    activeSubscriptions,
    allSubscriptions,
  ] = await Promise.all([
    prisma.appUser.count(),
    prisma.appUser.count({ where: { accountStatus: 'ACTIVE' } }),
    prisma.businessProfile.count(),
    prisma.appPortfolioProfile.count(),
    prisma.careerHubPoster.count(),
    prisma.emergencyService.count(),
    prisma.appUser.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        username: true,
        phoneNumber: true,
        accountStatus: true,
        createdAt: true,
      },
    }),
    prisma.appUser.findMany({
      select: { createdAt: true },
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
        plan: { select: { name: true, tier: true } },
      },
    }),
    prisma.posterPayment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
        poster: { select: { title: true } },
      },
    }),
    prisma.membershipSubscription.count({ where: { status: 'ACTIVE' } }),
    prisma.membershipSubscription.findMany({
      select: { status: true, plan: { select: { tier: true } } },
    }),
  ]);

  // Only count SUCCESSFUL & verified payments in collected revenue
  const successfulMain = payments.filter((p) => p.status === 'SUCCESSFUL');
  const successfulPosters = posterPayments.filter((p) => p.status === 'SUCCESSFUL' && p.verified);

  const pendingPayments =
    payments.filter((p) => p.status === 'PENDING').length +
    posterPayments.filter((p) => p.status === 'PENDING').length;

  const failedPayments =
    payments.filter((p) => p.status === 'FAILED').length +
    posterPayments.filter((p) => p.status === 'FAILED').length;

  const totalSuccessfulPayments = successfulMain.length + successfulPosters.length;
  const totalRevenuePaise =
    successfulMain.reduce((acc, p) => acc + p.amountPaise, 0) +
    successfulPosters.reduce((acc, p) => acc + p.amountPaise, 0);
  const totalRevenueInr = Math.round(totalRevenuePaise / 100);

  const buckets = buildTimeBuckets(period);
  const series = buckets.map((b) => {
    const customers = allUsersTimestamps.filter(
      (u) => u.createdAt >= b.start && u.createdAt <= b.end
    ).length;

    const mainBucket = successfulMain.filter((p) => {
      const dt = p.paidAt || p.createdAt;
      return dt >= b.start && dt <= b.end;
    });
    const posterBucket = successfulPosters.filter(
      (p) => p.createdAt >= b.start && p.createdAt <= b.end
    );
    const revPaise =
      mainBucket.reduce((sum, p) => sum + p.amountPaise, 0) +
      posterBucket.reduce((sum, p) => sum + p.amountPaise, 0);

    return {
      label: b.label,
      customers,
      payments: Math.round(revPaise / 100),
      transactions: mainBucket.length + posterBucket.length,
    };
  });

  const combinedTransactions = [
    ...payments.map((p) => ({
      transactionId: p.transactionId,
      customerName: p.user?.profile?.fullName || p.user?.email || p.user?.phone || 'InfoVault User',
      phoneNumber: p.user?.phone || '-',
      planName: p.plan?.name || 'Membership',
      amountInr: Math.round(p.amountPaise / 100),
      paymentDate: (p.paidAt || p.createdAt).toISOString(),
      status:
        p.status === 'SUCCESSFUL'
          ? ('Success' as const)
          : p.status === 'PENDING'
            ? ('Pending' as const)
            : ('Failed' as const),
    })),
    ...posterPayments.map((p) => ({
      transactionId: p.transactionId,
      customerName: p.user?.profile?.fullName || p.user?.email || p.user?.phone || 'InfoVault User',
      phoneNumber: p.user?.phone || '-',
      planName: `Poster: ${p.poster?.title || 'Career Hub'}`,
      amountInr: Math.round(p.amountPaise / 100),
      paymentDate: p.createdAt.toISOString(),
      status:
        p.status === 'SUCCESSFUL' && p.verified
          ? ('Success' as const)
          : p.status === 'PENDING'
            ? ('Pending' as const)
            : ('Failed' as const),
    })),
  ]
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
    .slice(0, 10);

  return {
    totalCustomers: totalUsers,
    activeCustomers: activeUsers,
    totalBusinessProfiles,
    totalPortfolios,
    totalPosters,
    totalEmergency,
    totalPaymentsCount: totalSuccessfulPayments,
    totalPaymentsInr: totalRevenueInr,
    pendingPayments,
    failedPayments,
    totalShopsAndServices: totalBusinessProfiles,
    totalVipMembers: activeSubscriptions,
    paymentAnalytics: {
      successful: totalSuccessfulPayments,
      failed: failedPayments,
      pending: pendingPayments,
      totalRevenueInr,
    },
    membershipAnalytics: {
      basic: allSubscriptions.filter((s) => s.plan?.tier === 'BASIC').length,
      premium: allSubscriptions.filter((s) => s.plan?.tier === 'PREMIUM').length,
      vip: allSubscriptions.filter((s) => s.plan?.tier === 'YEARLY').length,
      expired: allSubscriptions.filter((s) => s.status === 'EXPIRED').length,
    },
    recentUsers: recentUsers.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    })),
    recentTransactions: combinedTransactions,
    series,
  };
}

export async function listAdminUsers(params: {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize || 20));
  const skip = (page - 1) * pageSize;

  const where: Record<string, unknown> = {};
  if (params.status && params.status !== 'All') {
    where.accountStatus = params.status.toUpperCase();
  }
  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { username: { contains: q, mode: 'insensitive' } },
      { phoneNumber: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.appUser.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        username: true,
        phoneNumber: true,
        preferredLanguage: true,
        accountStatus: true,
        createdAt: true,
        _count: {
          select: {
            businessProfiles: true,
            portfolioProfiles: true,
            emergencyServices: true,
          },
        },
      },
    }),
    prisma.appUser.count({ where }),
  ]);

  return { users, total, page, pageSize };
}

export async function updateAdminUserStatus(
  adminId: string,
  userId: string,
  accountStatus: 'ACTIVE' | 'SUSPENDED'
) {
  const updated = await prisma.appUser.update({
    where: { id: userId },
    data: { accountStatus },
    select: {
      id: true,
      fullName: true,
      username: true,
      phoneNumber: true,
      accountStatus: true,
    },
  });
  await prisma.auditLog
    .create({
      data: {
        adminId,
        action: `USER_${accountStatus}`,
        entityType: 'AppUser',
        entityId: userId,
        details: `Set accountStatus to ${accountStatus} for @${updated.username}`,
      },
    })
    .catch(() => {});
  return updated;
}

export async function listAdminBusinessProfiles(params: {
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize || 20));
  const skip = (page - 1) * pageSize;
  const where = params.search?.trim()
    ? {
        OR: [
          { businessName: { contains: params.search.trim(), mode: 'insensitive' as const } },
          { district: { contains: params.search.trim(), mode: 'insensitive' as const } },
          { businessCategory: { contains: params.search.trim(), mode: 'insensitive' as const } },
        ],
      }
    : {};

  const [profiles, total] = await Promise.all([
    prisma.businessProfile.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true, username: true, phoneNumber: true } },
      },
    }),
    prisma.businessProfile.count({ where }),
  ]);
  return { profiles, total, page, pageSize };
}

export async function listAdminCareerHub() {
  const [portfolios, posters] = await Promise.all([
    prisma.appPortfolioProfile.findMany({
      take: 40,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { username: true, phoneNumber: true } },
      },
    }),
    prisma.careerHubPoster.findMany({
      take: 40,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true, username: true } },
      },
    }),
  ]);
  return { portfolios, posters };
}

export async function listAdminMemberships() {
  const [plans, subscriptions] = await Promise.all([
    prisma.membershipPlan.findMany({ orderBy: { pricePaise: 'asc' } }),
    prisma.membershipSubscription.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        plan: { select: { name: true, tier: true, pricePaise: true } },
        user: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
      },
    }),
  ]);
  return { plans, subscriptions };
}

export async function listAdminPayments(params: {
  search?: string;
  status?: string;
}) {
  const [payments, posterPayments] = await Promise.all([
    prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
        plan: { select: { name: true } },
      },
    }),
    prisma.posterPayment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { email: true, phone: true, profile: { select: { fullName: true } } } },
        poster: { select: { title: true } },
      },
    }),
  ]);

  let rows = [
    ...payments.map((p) => ({
      transactionId: p.transactionId,
      customerName: p.user?.profile?.fullName || p.user?.email || p.user?.phone || 'InfoVault User',
      phoneNumber: p.user?.phone || '-',
      planName: p.plan?.name || 'Membership',
      amountInr: Math.round(p.amountPaise / 100),
      paymentDate: (p.paidAt || p.createdAt).toISOString(),
      status:
        p.status === 'SUCCESSFUL'
          ? ('Success' as const)
          : p.status === 'PENDING'
            ? ('Pending' as const)
            : ('Failed' as const),
    })),
    ...posterPayments.map((p) => ({
      transactionId: p.transactionId,
      customerName: p.user?.profile?.fullName || p.user?.email || p.user?.phone || 'InfoVault User',
      phoneNumber: p.user?.phone || '-',
      planName: `Poster: ${p.poster?.title || 'Career Hub'}`,
      amountInr: Math.round(p.amountPaise / 100),
      paymentDate: p.createdAt.toISOString(),
      status:
        p.status === 'SUCCESSFUL' && p.verified
          ? ('Success' as const)
          : p.status === 'PENDING'
            ? ('Pending' as const)
            : ('Failed' as const),
    })),
  ].sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());

  if (params.status && params.status !== 'All') {
    rows = rows.filter((r) => r.status === params.status);
  }
  if (params.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.transactionId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.planName.toLowerCase().includes(q)
    );
  }

  const totalCollectedInr = rows
    .filter((r) => r.status === 'Success')
    .reduce((sum, r) => sum + r.amountInr, 0);

  return { payments: rows, totalCollectedInr };
}

export async function listAdminNotificationsAndLogs() {
  const [history, logs] = await Promise.all([
    prisma.accountHistory.findMany({
      take: 30,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true, username: true } } },
    }),
    prisma.auditLog.findMany({
      take: 30,
      orderBy: { createdAt: 'desc' },
      include: { admin: { select: { username: true } } },
    }),
  ]);
  return { history, logs };
}

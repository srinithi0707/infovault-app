import { Router } from 'express';
import { z } from 'zod';
import { requireAdminAuth } from '../middleware/adminAuth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { createRateLimiter } from '../middleware/rateLimit.middleware';
import {
  adminLogin,
  AnalyticsPeriod,
  changeAdminPassword,
  getAdminMe,
  getAdminOverview,
  listAdminBusinessProfiles,
  listAdminCareerHub,
  listAdminMemberships,
  listAdminNotificationsAndLogs,
  listAdminPayments,
  listAdminUsers,
  updateAdminUserStatus,
} from '../services/adminPortal.service';
import {
  adminUpdateCategoryPrice,
  adminUpdatePlatformFeeConfig,
  getAdminPricingOverview,
  getPlatformFeeConfig,
} from '../services/pricing.service';

export const adminRouter = Router();

const adminLoginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many admin login attempts. Please try again later.',
});

const loginSchema = z.object({
  username: z.string({ required_error: 'Username is required' }).trim().min(1),
  password: z.string({ required_error: 'Password is required' }).min(1),
});

adminRouter.post(
  '/login',
  adminLoginRateLimiter,
  asyncHandler(async (req, res) => {
    const { username, password } = loginSchema.parse(req.body);
    const result = await adminLogin(username, password);
    res.status(200).json(result);
  })
);

adminRouter.use(requireAdminAuth);

adminRouter.get(
  '/pricing',
  asyncHandler(async (_req, res) => {
    const data = await getAdminPricingOverview();
    res.status(200).json(data);
  })
);

adminRouter.patch(
  '/pricing/:key',
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        priceInr: z.coerce.number().int().min(0).max(100000).optional(),
        isActive: z.boolean().optional(),
        label: z.string().trim().min(2).max(120).optional(),
      })
      .parse(req.body);
    const updated = await adminUpdateCategoryPrice(
      req.authAdmin!.id,
      String(req.params.key),
      body
    );
    res.status(200).json({ price: updated });
  })
);

adminRouter.get(
  '/platform-fee',
  asyncHandler(async (_req, res) => {
    const config = await getPlatformFeeConfig();
    res.status(200).json({ config });
  })
);

adminRouter.patch(
  '/platform-fee',
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        platformFeePaise: z.coerce.number().int().min(0).max(50000).optional(),
        platformFeeEnabled: z.boolean().optional(),
        taxRateBps: z.coerce.number().int().min(0).max(5000).optional(),
      })
      .parse(req.body);
    const config = await adminUpdatePlatformFeeConfig(req.authAdmin!.id, body);
    res.status(200).json({ config });
  })
);

adminRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    const admin = await getAdminMe(req.authAdmin!.id);
    res.status(200).json({ admin });
  })
);

adminRouter.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const raw = typeof req.query.period === 'string' ? req.query.period : 'monthly';
    const period: AnalyticsPeriod = ['daily', 'weekly', 'monthly', 'yearly'].includes(raw)
      ? (raw as AnalyticsPeriod)
      : 'monthly';
    const data = await getAdminOverview(period);
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/users',
  asyncHandler(async (req, res) => {
    const data = await listAdminUsers({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
    });
    res.status(200).json(data);
  })
);

adminRouter.patch(
  '/users/:id/status',
  asyncHandler(async (req, res) => {
    const { accountStatus } = z
      .object({ accountStatus: z.enum(['ACTIVE', 'SUSPENDED']) })
      .parse(req.body);
    const user = await updateAdminUserStatus(
      req.authAdmin!.id,
      String(req.params.id),
      accountStatus
    );
    res.status(200).json({ user });
  })
);

adminRouter.get(
  '/business-profiles',
  asyncHandler(async (req, res) => {
    const data = await listAdminBusinessProfiles({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
    });
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/career-hub',
  asyncHandler(async (_req, res) => {
    const data = await listAdminCareerHub();
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/memberships',
  asyncHandler(async (_req, res) => {
    const data = await listAdminMemberships();
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/payments',
  asyncHandler(async (req, res) => {
    const data = await listAdminPayments({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/notifications',
  asyncHandler(async (_req, res) => {
    const data = await listAdminNotificationsAndLogs();
    res.status(200).json(data);
  })
);

adminRouter.get(
  '/pricing',
  asyncHandler(async (_req, res) => {
    const data = await getAdminPricingOverview();
    res.status(200).json(data);
  })
);

adminRouter.patch(
  '/pricing/:key',
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        priceInr: z.coerce.number().int().min(0).max(100000).optional(),
        isActive: z.boolean().optional(),
        label: z.string().trim().min(2).max(120).optional(),
      })
      .parse(req.body);
    const updated = await adminUpdateCategoryPrice(
      req.authAdmin!.id,
      String(req.params.key),
      body
    );
    res.status(200).json({ price: updated });
  })
);

adminRouter.post(
  '/change-password',
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = z
      .object({
        currentPassword: z.string().min(1),
        newPassword: z.string().min(8),
      })
      .parse(req.body);
    const result = await changeAdminPassword(
      req.authAdmin!.id,
      currentPassword,
      newPassword
    );
    res.status(200).json(result);
  })
);

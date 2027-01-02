import { Router } from 'express';
import { z } from 'zod';
import { requireAdminAuth } from '../middleware/adminAuth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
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
import {
  adminListRankings,
  adminToggleRankingEligibility,
} from '../services/ranking.service';
import {
  adminListClubTypes,
  adminListClubs,
  adminToggleClubActive,
  adminUpdateClubApproval,
  adminUpdateClubType,
  updateClubRecord,
} from '../services/club.service';
import {
  adminListAccommodationBookings,
  adminUpdateAccommodationStatus,
  adminUpdateEducationStatus,
  listAccommodations,
  listEducationInstitutions,
  updateAccommodation,
  updateEducationInstitution,
} from '../services/eduAccom.service';
import {
  adminListEventBookings,
  adminListREEnquiries,
  adminUpdateEventProviderStatus,
  adminUpdateREBusinessStatus,
  listEventProviders,
  listPropertyListings,
  listREBusinesses,
} from '../services/eventsRealEstate.service';

export const adminRouter = Router();

const loginSchema = z.object({
  username: z.string({ required_error: 'Username is required' }).trim().min(1),
  password: z.string({ required_error: 'Password is required' }).min(1),
});

adminRouter.post(
  '/login',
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
        rankingTotalInr: z.coerce.number().int().min(0).max(100000).nullable().optional(),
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
        rankingTotalInr: z.coerce.number().int().min(0).max(100000).nullable().optional(),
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

// ─── Admin Clubs & Club Types ─────────────────────────────────────────────────
adminRouter.get(
  '/clubs',
  asyncHandler(async (req, res) => {
    const clubs = await adminListClubs({
      clubType: typeof req.query.clubType === 'string' ? req.query.clubType : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    res.status(200).json({ clubs });
  })
);

adminRouter.put(
  '/clubs/:id',
  asyncHandler(async (req, res) => {
    const club = await updateClubRecord(
      String(req.params.id),
      req.authAdmin!.id,
      req.body || {},
      true
    );
    res.status(200).json({ club });
  })
);

adminRouter.post(
  '/clubs/:id/approve',
  asyncHandler(async (req, res) => {
    const adminNotes = typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined;
    const club = await adminUpdateClubApproval(String(req.params.id), 'APPROVED', adminNotes);
    res.status(200).json({ club });
  })
);

adminRouter.post(
  '/clubs/:id/reject',
  asyncHandler(async (req, res) => {
    const status = req.body?.status === 'SUSPENDED' ? 'SUSPENDED' : 'REJECTED';
    const adminNotes = typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined;
    const club = await adminUpdateClubApproval(String(req.params.id), status, adminNotes);
    res.status(200).json({ club });
  })
);

adminRouter.post(
  '/clubs/:id/toggle-active',
  asyncHandler(async (req, res) => {
    const isActive = Boolean(req.body?.isActive);
    const club = await adminToggleClubActive(String(req.params.id), isActive);
    res.status(200).json({ club });
  })
);

adminRouter.get(
  '/club-types',
  asyncHandler(async (_req, res) => {
    const clubTypes = await adminListClubTypes();
    res.status(200).json({ clubTypes });
  })
);

adminRouter.patch(
  '/club-types/:id',
  asyncHandler(async (req, res) => {
    const updated = await adminUpdateClubType(String(req.params.id), req.body || {});
    res.status(200).json({ clubType: updated });
  })
);

// ─── Admin Education & Institutions ──────────────────────────────────────────
adminRouter.get(
  '/education',
  asyncHandler(async (req, res) => {
    const institutions = await listEducationInstitutions({
      institutionType: typeof req.query.institutionType === 'string' ? req.query.institutionType : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      includeAll: true,
    });
    res.status(200).json({ institutions });
  })
);

adminRouter.put(
  '/education/:id',
  asyncHandler(async (req, res) => {
    const institution = await updateEducationInstitution(
      String(req.params.id),
      req.authAdmin!.id,
      req.body || {},
      true
    );
    res.status(200).json({ institution });
  })
);

adminRouter.post(
  '/education/:id/approve',
  asyncHandler(async (req, res) => {
    const institution = await adminUpdateEducationStatus(String(req.params.id), {
      approvalStatus: 'APPROVED',
      isActive: true,
      adminNotes: typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined,
    });
    res.status(200).json({ institution });
  })
);

adminRouter.post(
  '/education/:id/reject',
  asyncHandler(async (req, res) => {
    const institution = await adminUpdateEducationStatus(String(req.params.id), {
      approvalStatus: 'REJECTED',
      isActive: false,
      adminNotes: typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined,
    });
    res.status(200).json({ institution });
  })
);

adminRouter.post(
  '/education/:id/toggle-active',
  asyncHandler(async (req, res) => {
    const institution = await adminUpdateEducationStatus(String(req.params.id), {
      isActive: Boolean(req.body?.isActive),
    });
    res.status(200).json({ institution });
  })
);

// ─── Admin Accommodations & Bookings ─────────────────────────────────────────
adminRouter.get(
  '/accommodations',
  asyncHandler(async (req, res) => {
    const properties = await listAccommodations({
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      includeAll: true,
    });
    res.status(200).json({ properties });
  })
);

adminRouter.put(
  '/accommodations/:id',
  asyncHandler(async (req, res) => {
    const property = await updateAccommodation(
      String(req.params.id),
      req.authAdmin!.id,
      req.body || {},
      true
    );
    res.status(200).json({ property });
  })
);

adminRouter.post(
  '/accommodations/:id/approve',
  asyncHandler(async (req, res) => {
    const property = await adminUpdateAccommodationStatus(String(req.params.id), {
      approvalStatus: 'APPROVED',
      isActive: true,
      adminNotes: typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined,
    });
    res.status(200).json({ property });
  })
);

adminRouter.post(
  '/accommodations/:id/reject',
  asyncHandler(async (req, res) => {
    const property = await adminUpdateAccommodationStatus(String(req.params.id), {
      approvalStatus: 'REJECTED',
      isActive: false,
      adminNotes: typeof req.body?.adminNotes === 'string' ? req.body.adminNotes : undefined,
    });
    res.status(200).json({ property });
  })
);

adminRouter.post(
  '/accommodations/:id/toggle-active',
  asyncHandler(async (req, res) => {
    const property = await adminUpdateAccommodationStatus(String(req.params.id), {
      isActive: Boolean(req.body?.isActive),
    });
    res.status(200).json({ property });
  })
);

adminRouter.get(
  '/accommodation-bookings',
  asyncHandler(async (_req, res) => {
    const bookings = await adminListAccommodationBookings();
    res.status(200).json({ bookings });
  })
);

// ─── Admin Events & Functions ─────────────────────────────────────────────────
adminRouter.get(
  '/events',
  asyncHandler(async (req, res) => {
    const providers = await listEventProviders({
      eventCategory: typeof req.query.eventCategory === 'string' ? req.query.eventCategory : undefined,
      eventSubcategory: typeof req.query.eventSubcategory === 'string' ? req.query.eventSubcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      includeAll: true,
    });
    res.status(200).json({ providers });
  })
);

adminRouter.post(
  '/events/:id/approve',
  asyncHandler(async (req, res) => {
    const provider = await adminUpdateEventProviderStatus(String(req.params.id), { approvalStatus: 'APPROVED', isActive: true });
    res.status(200).json({ provider });
  })
);

adminRouter.post(
  '/events/:id/reject',
  asyncHandler(async (req, res) => {
    const provider = await adminUpdateEventProviderStatus(String(req.params.id), { approvalStatus: 'REJECTED', isActive: false });
    res.status(200).json({ provider });
  })
);

adminRouter.post(
  '/events/:id/toggle-active',
  asyncHandler(async (req, res) => {
    const provider = await adminUpdateEventProviderStatus(String(req.params.id), { isActive: Boolean(req.body?.isActive) });
    res.status(200).json({ provider });
  })
);

adminRouter.get(
  '/event-bookings',
  asyncHandler(async (_req, res) => {
    const bookings = await adminListEventBookings();
    res.status(200).json({ bookings });
  })
);

// ─── Admin Real Estate & Construction ─────────────────────────────────────────
adminRouter.get(
  '/real-estate',
  asyncHandler(async (req, res) => {
    const businesses = await listREBusinesses({
      mainSection: typeof req.query.mainSection === 'string' ? req.query.mainSection : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      includeAll: true,
    });
    res.status(200).json({ businesses });
  })
);

adminRouter.get(
  '/real-estate/properties',
  asyncHandler(async (_req, res) => {
    const properties = await listPropertyListings({ includeAll: true });
    res.status(200).json({ properties });
  })
);

adminRouter.post(
  '/real-estate/:id/approve',
  asyncHandler(async (req, res) => {
    const business = await adminUpdateREBusinessStatus(String(req.params.id), { approvalStatus: 'APPROVED', isActive: true });
    res.status(200).json({ business });
  })
);

adminRouter.post(
  '/real-estate/:id/reject',
  asyncHandler(async (req, res) => {
    const business = await adminUpdateREBusinessStatus(String(req.params.id), { approvalStatus: 'REJECTED', isActive: false });
    res.status(200).json({ business });
  })
);

adminRouter.post(
  '/real-estate/:id/toggle-active',
  asyncHandler(async (req, res) => {
    const business = await adminUpdateREBusinessStatus(String(req.params.id), { isActive: Boolean(req.body?.isActive) });
    res.status(200).json({ business });
  })
);

adminRouter.get(
  '/real-estate/enquiries',
  asyncHandler(async (_req, res) => {
    const enquiries = await adminListREEnquiries();
    res.status(200).json({ enquiries });
  })
);

// ─── Admin Global Rankings Management ─────────────────────────────────────────
adminRouter.get(
  '/rankings',
  asyncHandler(async (req, res) => {
    const rankings = await adminListRankings({
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      district: typeof req.query.district === 'string' ? req.query.district : undefined,
    });
    res.status(200).json({ rankings });
  })
);

adminRouter.post(
  '/rankings/:id/toggle',
  asyncHandler(async (req, res) => {
    const updated = await adminToggleRankingEligibility(
      String(req.params.id),
      Boolean(req.body?.isActive)
    );
    res.status(200).json({ ranking: updated });
  })
);

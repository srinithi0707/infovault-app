import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import {
  createAccommodation,
  createAccommodationBooking,
  createEducationInstitution,
  getAccommodationById,
  getEducationInstitutionById,
  listAccommodations,
  listEducationInstitutions,
  listMyAccommodationBookings,
  listMyAccommodations,
  listMyEducationInstitutions,
  updateAccommodation,
  updateBookingStatus,
  updateEducationInstitution,
} from '../services/eduAccom.service';

export const educationRouter = Router();

educationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const institutions = await listEducationInstitutions({
      institutionType: typeof req.query.institutionType === 'string' ? req.query.institutionType : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ institutions });
  })
);

educationRouter.get(
  '/my/list',
  requireAuth,
  asyncHandler(async (req, res) => {
    const institutions = await listMyEducationInstitutions(req.authUser!.id);
    res.json({ institutions });
  })
);

educationRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const institution = await getEducationInstitutionById(String(req.params.id));
    res.json({ institution });
  })
);

educationRouter.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const institution = await createEducationInstitution(req.authUser!.id, req.body || {});
    res.status(201).json({ institution });
  })
);

educationRouter.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const institution = await updateEducationInstitution(
      String(req.params.id),
      req.authUser!.id,
      req.body || {},
      false
    );
    res.json({ institution });
  })
);

export const accommodationRouter = Router();

accommodationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const properties = await listAccommodations({
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ properties });
  })
);

accommodationRouter.get(
  '/my/list',
  requireAuth,
  asyncHandler(async (req, res) => {
    const properties = await listMyAccommodations(req.authUser!.id);
    res.json({ properties });
  })
);

accommodationRouter.get(
  '/my/bookings',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await listMyAccommodationBookings(req.authUser!.id);
    res.json(data);
  })
);

accommodationRouter.patch(
  '/bookings/:bookingId/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const status = String(req.body?.bookingStatus || '') as
      | 'Pending'
      | 'Confirmed'
      | 'Rejected'
      | 'Cancelled'
      | 'Completed';
    if (!['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid booking status.' });
      return;
    }
    const booking = await updateBookingStatus(
      String(req.params.bookingId),
      req.authUser!.id,
      status,
      false
    );
    res.json({ booking });
  })
);

accommodationRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const property = await getAccommodationById(String(req.params.id));
    res.json({ property });
  })
);

accommodationRouter.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const property = await createAccommodation(req.authUser!.id, req.body || {});
    res.status(201).json({ property });
  })
);

accommodationRouter.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const property = await updateAccommodation(
      String(req.params.id),
      req.authUser!.id,
      req.body || {},
      false
    );
    res.json({ property });
  })
);

accommodationRouter.post(
  '/:id/bookings',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const booking = await createAccommodationBooking(
      String(req.params.id),
      req.authUser?.id || null,
      req.body || {}
    );
    res.status(201).json({ booking });
  })
);

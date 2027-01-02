import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import {
  createEventBooking,
  createEventProvider,
  createPropertyListing,
  createREBusiness,
  createREEnquiry,
  getEventProviderById,
  getREBusinessById,
  listEventProviders,
  listMyEventBookings,
  listMyEventProviders,
  listMyREBusinesses,
  listMyREEnquiries,
  listPropertyListings,
  listREBusinesses,
  updateEventBookingStatus,
  updateEventProvider,
  updateREBusiness,
} from '../services/eventsRealEstate.service';

export const eventsRouter = Router();

eventsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const providers = await listEventProviders({
      eventCategory: typeof req.query.eventCategory === 'string' ? req.query.eventCategory : undefined,
      eventSubcategory: typeof req.query.eventSubcategory === 'string' ? req.query.eventSubcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ providers });
  })
);

eventsRouter.get(
  '/my/list',
  requireAuth,
  asyncHandler(async (req, res) => {
    const providers = await listMyEventProviders(req.authUser!.id);
    res.json({ providers });
  })
);

eventsRouter.get(
  '/my/bookings',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = await listMyEventBookings(req.authUser!.id);
    res.json(data);
  })
);

eventsRouter.patch(
  '/bookings/:bookingId/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const booking = await updateEventBookingStatus(
      String(req.params.bookingId),
      req.authUser!.id,
      String(req.body?.bookingStatus || ''),
      false
    );
    res.json({ booking });
  })
);

eventsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const provider = await getEventProviderById(String(req.params.id));
    res.json({ provider });
  })
);

eventsRouter.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const provider = await createEventProvider(req.authUser!.id, req.body || {});
    res.status(201).json({ provider });
  })
);

eventsRouter.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const provider = await updateEventProvider(
      String(req.params.id),
      req.authUser!.id,
      req.body || {},
      false
    );
    res.json({ provider });
  })
);

eventsRouter.post(
  '/:id/bookings',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const booking = await createEventBooking(
      String(req.params.id),
      req.authUser?.id || null,
      req.body || {}
    );
    res.status(201).json({ booking });
  })
);

export const realEstateRouter = Router();

realEstateRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const businesses = await listREBusinesses({
      mainSection: typeof req.query.mainSection === 'string' ? req.query.mainSection : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ businesses });
  })
);

realEstateRouter.get(
  '/properties',
  asyncHandler(async (req, res) => {
    const properties = await listPropertyListings({
      propertyType: typeof req.query.propertyType === 'string' ? req.query.propertyType : undefined,
      listingCategory: typeof req.query.listingCategory === 'string' ? req.query.listingCategory : undefined,
      town: typeof req.query.town === 'string' ? req.query.town : undefined,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    });
    res.json({ properties });
  })
);

realEstateRouter.get(
  '/my/list',
  requireAuth,
  asyncHandler(async (req, res) => {
    const businesses = await listMyREBusinesses(req.authUser!.id);
    res.json({ businesses });
  })
);

realEstateRouter.get(
  '/my/enquiries',
  requireAuth,
  asyncHandler(async (req, res) => {
    const enquiries = await listMyREEnquiries(req.authUser!.id);
    res.json({ enquiries });
  })
);

realEstateRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = await getREBusinessById(String(req.params.id));
    res.json(data);
  })
);

realEstateRouter.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await createREBusiness(req.authUser!.id, req.body || {});
    res.status(201).json({ business });
  })
);

realEstateRouter.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const business = await updateREBusiness(
      String(req.params.id),
      req.authUser!.id,
      req.body || {},
      false
    );
    res.json({ business });
  })
);

realEstateRouter.post(
  '/:id/properties',
  requireAuth,
  asyncHandler(async (req, res) => {
    const property = await createPropertyListing(
      String(req.params.id),
      req.authUser!.id,
      req.body || {},
      false
    );
    res.status(201).json({ property });
  })
);

realEstateRouter.post(
  '/:id/enquiries',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const enquiry = await createREEnquiry(
      String(req.params.id),
      req.authUser?.id || null,
      req.body || {}
    );
    res.status(201).json({ enquiry });
  })
);

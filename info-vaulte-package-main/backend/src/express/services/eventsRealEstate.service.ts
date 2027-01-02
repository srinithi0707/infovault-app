import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { canonicalLaunchLocation, isAllDistrict, LAUNCH_LOCATIONS } from '../config/launchLocations';

let tablesReady = false;
let tablesPromise: Promise<void> | null = null;

export async function ensureEventsRealEstateTables(): Promise<void> {
  if (tablesReady) return;
  if (tablesPromise) return tablesPromise;

  tablesPromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppEventProviders" (
        "id" UUID PRIMARY KEY,
        "ownerId" UUID NOT NULL,
        "eventCategory" TEXT NOT NULL,
        "eventSubcategory" TEXT NOT NULL,
        "providerName" TEXT NOT NULL,
        "logo" TEXT,
        "coverImage" TEXT,
        "description" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "town" TEXT NOT NULL,
        "district" TEXT NOT NULL DEFAULT '',
        "providerInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "categorySpecificInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "servicesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "packagesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "galleryJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "availabilityJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "contactInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "socialMediaJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "adminNotes" TEXT NOT NULL DEFAULT '',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppEventBookings" (
        "id" UUID PRIMARY KEY,
        "providerId" UUID NOT NULL REFERENCES "AppEventProviders"("id") ON DELETE CASCADE,
        "ownerId" UUID NOT NULL,
        "customerUserId" UUID,
        "bookingKind" TEXT NOT NULL DEFAULT 'service',
        "customerInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "eventDetailsJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "eventDate" TEXT NOT NULL,
        "endDate" TEXT NOT NULL DEFAULT '',
        "bookingStatus" TEXT NOT NULL DEFAULT 'Pending',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppRealEstateConstruction" (
        "id" UUID PRIMARY KEY,
        "ownerId" UUID NOT NULL,
        "mainSection" TEXT NOT NULL,
        "category" TEXT NOT NULL,
        "subcategory" TEXT NOT NULL,
        "companyName" TEXT NOT NULL,
        "logo" TEXT,
        "coverImage" TEXT,
        "establishedYear" TEXT NOT NULL DEFAULT '',
        "description" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "town" TEXT NOT NULL,
        "district" TEXT NOT NULL DEFAULT '',
        "pinCode" TEXT NOT NULL DEFAULT '',
        "companyInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "categorySpecificInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "servicesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "projectsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "galleryJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "contactInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "socialMediaJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "adminNotes" TEXT NOT NULL DEFAULT '',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppPropertyListings" (
        "id" UUID PRIMARY KEY,
        "businessId" UUID NOT NULL REFERENCES "AppRealEstateConstruction"("id") ON DELETE CASCADE,
        "ownerId" UUID NOT NULL,
        "propertyTitle" TEXT NOT NULL,
        "propertyType" TEXT NOT NULL,
        "listingCategory" TEXT NOT NULL DEFAULT 'Sale',
        "description" TEXT NOT NULL DEFAULT '',
        "priceInr" BIGINT NOT NULL DEFAULT 0,
        "propertyDetailsJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "imagesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "town" TEXT NOT NULL,
        "district" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppREEnquiries" (
        "id" UUID PRIMARY KEY,
        "businessId" UUID NOT NULL REFERENCES "AppRealEstateConstruction"("id") ON DELETE CASCADE,
        "propertyId" UUID,
        "ownerId" UUID NOT NULL,
        "customerUserId" UUID,
        "enquiryKind" TEXT NOT NULL,
        "customerInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "enquiryDetailsJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "enquiryStatus" TEXT NOT NULL DEFAULT 'Pending',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    tablesReady = true;
  })().finally(() => {
    tablesPromise = null;
  });

  return tablesPromise;
}

function asStrMap(val: unknown): Record<string, string> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      out[k] = String(v).trim();
    }
  }
  return out;
}

function asJsonObj(val: unknown): Record<string, unknown> {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function mapEventProviderRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    ownerId: String(r.ownerId),
    eventCategory: String(r.eventCategory || ''),
    eventSubcategory: String(r.eventSubcategory || ''),
    providerName: String(r.providerName || ''),
    logo: r.logo ? String(r.logo) : null,
    coverImage: r.coverImage ? String(r.coverImage) : null,
    description: String(r.description || ''),
    address: String(r.address || ''),
    town: String(r.town || ''),
    district: String(r.district || ''),
    providerInformation: asJsonObj(r.providerInformationJson),
    categorySpecificInformation: asStrMap(r.categorySpecificInfoJson),
    services: Array.isArray(r.servicesJson) ? (r.servicesJson as string[]) : [],
    packages: Array.isArray(r.packagesJson) ? (r.packagesJson as string[]) : [],
    gallery: Array.isArray(r.galleryJson) ? (r.galleryJson as string[]) : [],
    availability: asJsonObj(r.availabilityJson),
    contactInformation: asStrMap(r.contactInformationJson),
    socialMedia: asStrMap(r.socialMediaJson),
    approvalStatus: String(r.approvalStatus || 'APPROVED'),
    isActive: Boolean(r.isActive ?? true),
    adminNotes: String(r.adminNotes || ''),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

function mapEventBookingRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    providerId: String(r.providerId),
    providerName: r.providerName ? String(r.providerName) : undefined,
    ownerId: String(r.ownerId),
    customerUserId: r.customerUserId ? String(r.customerUserId) : null,
    bookingKind: String(r.bookingKind || 'service'),
    customerInformation: asStrMap(r.customerInformationJson),
    eventDetails: asStrMap(r.eventDetailsJson),
    eventDate: String(r.eventDate || ''),
    endDate: String(r.endDate || ''),
    bookingStatus: String(r.bookingStatus || 'Pending'),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

function mapREBusinessRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    ownerId: String(r.ownerId),
    mainSection: String(r.mainSection || 'real_estate'),
    category: String(r.category || ''),
    subcategory: String(r.subcategory || ''),
    companyName: String(r.companyName || ''),
    logo: r.logo ? String(r.logo) : null,
    coverImage: r.coverImage ? String(r.coverImage) : null,
    establishedYear: String(r.establishedYear || ''),
    description: String(r.description || ''),
    address: String(r.address || ''),
    town: String(r.town || ''),
    district: String(r.district || ''),
    pinCode: String(r.pinCode || ''),
    companyInformation: asJsonObj(r.companyInformationJson),
    categorySpecificInformation: asStrMap(r.categorySpecificInfoJson),
    services: Array.isArray(r.servicesJson) ? (r.servicesJson as string[]) : [],
    projects: Array.isArray(r.projectsJson) ? (r.projectsJson as string[]) : [],
    gallery: Array.isArray(r.galleryJson) ? (r.galleryJson as string[]) : [],
    contactInformation: asStrMap(r.contactInformationJson),
    socialMedia: asStrMap(r.socialMediaJson),
    approvalStatus: String(r.approvalStatus || 'APPROVED'),
    isActive: Boolean(r.isActive ?? true),
    adminNotes: String(r.adminNotes || ''),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

function mapPropertyRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    businessId: String(r.businessId),
    companyName: r.companyName ? String(r.companyName) : undefined,
    ownerId: String(r.ownerId),
    propertyTitle: String(r.propertyTitle || ''),
    propertyType: String(r.propertyType || ''),
    listingCategory: String(r.listingCategory || 'Sale'),
    description: String(r.description || ''),
    priceInr: Number(r.priceInr || 0),
    propertyDetails: asJsonObj(r.propertyDetailsJson),
    images: Array.isArray(r.imagesJson) ? (r.imagesJson as string[]) : [],
    town: String(r.town || ''),
    district: String(r.district || ''),
    address: String(r.address || ''),
    approvalStatus: String(r.approvalStatus || 'APPROVED'),
    isActive: Boolean(r.isActive ?? true),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

function mapEnquiryRow(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    businessId: String(r.businessId),
    companyName: r.companyName ? String(r.companyName) : undefined,
    propertyId: r.propertyId ? String(r.propertyId) : null,
    ownerId: String(r.ownerId),
    customerUserId: r.customerUserId ? String(r.customerUserId) : null,
    enquiryKind: String(r.enquiryKind || ''),
    customerInformation: asStrMap(r.customerInformationJson),
    enquiryDetails: asStrMap(r.enquiryDetailsJson),
    enquiryStatus: String(r.enquiryStatus || 'Pending'),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

// ─── Events & Functions ───────────────────────────────────────────────────────

export async function listEventProviders(filters?: {
  eventCategory?: string;
  eventSubcategory?: string;
  town?: string;
  search?: string;
  includeAll?: boolean;
}) {
  await ensureEventsRealEstateTables();
  const where: string[] = filters?.includeAll
    ? ['1=1']
    : [`"isActive" = TRUE`, `"approvalStatus" = 'APPROVED'`];
  const params: unknown[] = [];

  if (filters?.eventCategory?.trim()) {
    params.push(filters.eventCategory.trim());
    where.push(`LOWER("eventCategory") = LOWER($${params.length})`);
  }
  if (filters?.eventSubcategory?.trim()) {
    params.push(filters.eventSubcategory.trim());
    where.push(`LOWER("eventSubcategory") = LOWER($${params.length})`);
  }
  if (!isAllDistrict(filters?.town)) {
    const allowed = canonicalLaunchLocation(filters!.town!);
    if (!allowed) return [];
    params.push(allowed);
    where.push(`LOWER("town") = LOWER($${params.length})`);
  } else if (!filters?.includeAll) {
    where.push(`LOWER("town") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`);
  }
  if (filters?.search?.trim()) {
    params.push(`%${filters.search.trim()}%`);
    where.push(`("providerName" ILIKE $${params.length} OR "eventSubcategory" ILIKE $${params.length} OR "description" ILIKE $${params.length})`);
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEventProviders" WHERE ${where.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 200`,
    ...params
  );
  return rows.map(mapEventProviderRow);
}

export async function getEventProviderById(id: string) {
  await ensureEventsRealEstateTables();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new AppError(404, 'Event provider not found.', 'NOT_FOUND');
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEventProviders" WHERE "id" = $1::uuid LIMIT 1`,
    id
  );
  if (!rows[0]) throw new AppError(404, 'Event provider not found.', 'NOT_FOUND');
  return mapEventProviderRow(rows[0]);
}

export async function listMyEventProviders(userId: string) {
  await ensureEventsRealEstateTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEventProviders" WHERE "ownerId" = $1::uuid ORDER BY "updatedAt" DESC LIMIT 50`,
    userId
  );
  return rows.map(mapEventProviderRow);
}

export async function createEventProvider(ownerId: string, input: Record<string, unknown>) {
  await ensureEventsRealEstateTables();
  const canonicalTown = canonicalLaunchLocation(String(input.town || ''));
  if (!canonicalTown) {
    throw new AppError(400, `Please select a supported town: ${LAUNCH_LOCATIONS.join(', ')}.`, 'INVALID_LAUNCH_LOCATION');
  }
  const providerName = String(input.providerName || '').trim();
  const eventCategory = String(input.eventCategory || '').trim();
  const eventSubcategory = String(input.eventSubcategory || '').trim();
  if (!providerName || !eventCategory || !eventSubcategory) {
    throw new AppError(400, 'Provider Name, Event Category, and Subcategory are required.', 'VALIDATION_ERROR');
  }
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppEventProviders" (
      "id", "ownerId", "eventCategory", "eventSubcategory", "providerName",
      "logo", "coverImage", "description", "address", "town", "district",
      "providerInformationJson", "categorySpecificInfoJson", "servicesJson", "packagesJson",
      "galleryJson", "availabilityJson", "contactInformationJson", "socialMediaJson",
      "approvalStatus", "isActive"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5,
      $6, $7, $8, $9, $10, $11,
      $12::jsonb, $13::jsonb, $14::jsonb, $15::jsonb,
      $16::jsonb, $17::jsonb, $18::jsonb, $19::jsonb,
      'APPROVED', TRUE
    ) RETURNING *`,
    id,
    ownerId,
    eventCategory,
    eventSubcategory,
    providerName,
    input.logo ? String(input.logo) : null,
    input.coverImage ? String(input.coverImage) : null,
    String(input.description || '').trim(),
    String(input.address || '').trim(),
    canonicalTown,
    String(input.district || canonicalTown).trim(),
    JSON.stringify(asJsonObj(input.providerInformation)),
    JSON.stringify(asStrMap(input.categorySpecificInformation)),
    JSON.stringify(Array.isArray(input.services) ? input.services : []),
    JSON.stringify(Array.isArray(input.packages) ? input.packages : []),
    JSON.stringify(Array.isArray(input.gallery) ? input.gallery : []),
    JSON.stringify(asJsonObj(input.availability)),
    JSON.stringify(asStrMap(input.contactInformation)),
    JSON.stringify(asStrMap(input.socialMedia))
  );
  return mapEventProviderRow(rows[0]);
}

export async function updateEventProvider(
  id: string,
  actorId: string,
  input: Record<string, unknown>,
  isAdmin = false
) {
  const existing = await getEventProviderById(id);
  if (!isAdmin && existing.ownerId !== actorId) {
    throw new AppError(403, 'Not authorized to edit this event provider.', 'FORBIDDEN');
  }
  const canonicalTown = input.town ? canonicalLaunchLocation(String(input.town)) : existing.town;
  if (!canonicalTown) {
    throw new AppError(400, `Supported towns: ${LAUNCH_LOCATIONS.join(', ')}.`, 'INVALID_LAUNCH_LOCATION');
  }
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppEventProviders"
     SET "eventCategory" = $2, "eventSubcategory" = $3, "providerName" = $4,
         "logo" = $5, "coverImage" = $6, "description" = $7, "address" = $8,
         "town" = $9, "district" = $10, "providerInformationJson" = $11::jsonb,
         "categorySpecificInfoJson" = $12::jsonb, "servicesJson" = $13::jsonb,
         "packagesJson" = $14::jsonb, "galleryJson" = $15::jsonb,
         "availabilityJson" = $16::jsonb, "contactInformationJson" = $17::jsonb,
         "socialMediaJson" = $18::jsonb, "updatedAt" = NOW()
     WHERE "id" = $1::uuid RETURNING *`,
    id,
    String(input.eventCategory ?? existing.eventCategory).trim(),
    String(input.eventSubcategory ?? existing.eventSubcategory).trim(),
    String(input.providerName ?? existing.providerName).trim(),
    input.logo !== undefined ? (input.logo ? String(input.logo) : null) : existing.logo,
    input.coverImage !== undefined ? (input.coverImage ? String(input.coverImage) : null) : existing.coverImage,
    String(input.description ?? existing.description).trim(),
    String(input.address ?? existing.address).trim(),
    canonicalTown,
    String(input.district ?? existing.district).trim(),
    JSON.stringify(input.providerInformation ?? existing.providerInformation),
    JSON.stringify(input.categorySpecificInformation !== undefined ? asStrMap(input.categorySpecificInformation) : existing.categorySpecificInformation),
    JSON.stringify(input.services ?? existing.services),
    JSON.stringify(input.packages ?? existing.packages),
    JSON.stringify(input.gallery ?? existing.gallery),
    JSON.stringify(input.availability ?? existing.availability),
    JSON.stringify(input.contactInformation !== undefined ? asStrMap(input.contactInformation) : existing.contactInformation),
    JSON.stringify(input.socialMedia !== undefined ? asStrMap(input.socialMedia) : existing.socialMedia)
  );
  return mapEventProviderRow(rows[0]);
}

export async function adminUpdateEventProviderStatus(
  id: string,
  patch: { approvalStatus?: string; isActive?: boolean }
) {
  const existing = await getEventProviderById(id);
  const nextStatus = patch.approvalStatus || existing.approvalStatus;
  const nextActive =
    patch.isActive !== undefined
      ? patch.isActive
      : patch.approvalStatus
      ? patch.approvalStatus === 'APPROVED'
      : existing.isActive;
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppEventProviders" SET "approvalStatus" = $2, "isActive" = $3, "updatedAt" = NOW() WHERE "id" = $1::uuid RETURNING *`,
    id,
    nextStatus,
    nextActive
  );
  return mapEventProviderRow(rows[0]);
}

export async function createEventBooking(
  providerId: string,
  customerUserId: string | null,
  input: Record<string, unknown>
) {
  const provider = await getEventProviderById(providerId);
  if (!provider.isActive || provider.approvalStatus !== 'APPROVED') {
    throw new AppError(400, 'This provider is not currently accepting bookings.', 'UNAVAILABLE');
  }
  const customerName = String(input.customerName || '').trim();
  const mobileNumber = String(input.mobileNumber || '').trim();
  const eventDate = String(input.eventDate || input.rentalStartDate || '').trim();
  const endDate = String(input.endDate || input.rentalEndDate || '').trim();
  if (!customerName || !mobileNumber || !eventDate) {
    throw new AppError(400, 'Customer Name, Mobile Number, and Event Date are required.', 'VALIDATION_ERROR');
  }
  const d1 = new Date(eventDate);
  if (Number.isNaN(d1.getTime())) {
    throw new AppError(400, 'Invalid Event Date format (YYYY-MM-DD).', 'INVALID_DATES');
  }
  if (endDate) {
    const d2 = new Date(endDate);
    if (Number.isNaN(d2.getTime()) || d2.getTime() < d1.getTime()) {
      throw new AppError(400, 'End date cannot be before start date.', 'INVALID_DATES');
    }
  }
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppEventBookings" (
      "id", "providerId", "ownerId", "customerUserId", "bookingKind",
      "customerInformationJson", "eventDetailsJson", "eventDate", "endDate", "bookingStatus"
    ) VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, $6::jsonb, $7::jsonb, $8, $9, 'Pending') RETURNING *`,
    id,
    provider.id,
    provider.ownerId,
    customerUserId,
    String(input.bookingKind || 'service'),
    JSON.stringify({
      customerName,
      mobileNumber,
      whatsappNumber: String(input.whatsappNumber || mobileNumber).trim(),
      email: String(input.email || '').trim(),
    }),
    JSON.stringify(asStrMap(input.eventDetails)),
    eventDate,
    endDate
  );

  try {
    await prisma.notification.create({
      data: {
        userId: provider.ownerId,
        title: `New Event Booking Request: ${provider.providerName}`,
        body: `${customerName} (${mobileNumber}) requested booking for ${eventDate}`,
      },
    });
  } catch {
    // ignore if legacy User row absent
  }

  return mapEventBookingRow({ ...rows[0], providerName: provider.providerName });
}

export async function listMyEventBookings(userId: string) {
  await ensureEventsRealEstateTables();
  const incoming = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, p."providerName" FROM "AppEventBookings" b
     JOIN "AppEventProviders" p ON p."id" = b."providerId"
     WHERE b."ownerId" = $1::uuid ORDER BY b."createdAt" DESC LIMIT 100`,
    userId
  );
  const mine = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, p."providerName" FROM "AppEventBookings" b
     JOIN "AppEventProviders" p ON p."id" = b."providerId"
     WHERE b."customerUserId" = $1::uuid ORDER BY b."createdAt" DESC LIMIT 100`,
    userId
  );
  return {
    incomingBookings: incoming.map(mapEventBookingRow),
    myBookings: mine.map(mapEventBookingRow),
  };
}

export async function updateEventBookingStatus(
  bookingId: string,
  actorId: string,
  bookingStatus: string,
  isAdmin = false
) {
  await ensureEventsRealEstateTables();
  if (!['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'].includes(bookingStatus)) {
    throw new AppError(400, 'Invalid booking status.', 'VALIDATION_ERROR');
  }
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, p."providerName" FROM "AppEventBookings" b
     JOIN "AppEventProviders" p ON p."id" = b."providerId"
     WHERE b."id" = $1::uuid LIMIT 1`,
    bookingId
  );
  if (!rows[0]) throw new AppError(404, 'Booking not found.', 'NOT_FOUND');
  const b = mapEventBookingRow(rows[0]);
  if (!isAdmin && b.ownerId !== actorId && !(b.customerUserId === actorId && bookingStatus === 'Cancelled')) {
    throw new AppError(403, 'Not authorized.', 'FORBIDDEN');
  }
  const updated = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppEventBookings" SET "bookingStatus" = $2, "updatedAt" = NOW() WHERE "id" = $1::uuid RETURNING *`,
    bookingId,
    bookingStatus
  );
  return mapEventBookingRow({ ...updated[0], providerName: b.providerName });
}

export async function adminListEventBookings() {
  await ensureEventsRealEstateTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, p."providerName" FROM "AppEventBookings" b
     JOIN "AppEventProviders" p ON p."id" = b."providerId"
     ORDER BY b."createdAt" DESC LIMIT 250`
  );
  return rows.map(mapEventBookingRow);
}

// ─── Real Estate & Construction ───────────────────────────────────────────────

export async function listREBusinesses(filters?: {
  mainSection?: string;
  subcategory?: string;
  town?: string;
  search?: string;
  includeAll?: boolean;
}) {
  await ensureEventsRealEstateTables();
  const where: string[] = filters?.includeAll
    ? ['1=1']
    : [`"isActive" = TRUE`, `"approvalStatus" = 'APPROVED'`];
  const params: unknown[] = [];

  if (filters?.mainSection?.trim()) {
    params.push(filters.mainSection.trim());
    where.push(`LOWER("mainSection") = LOWER($${params.length})`);
  }
  if (filters?.subcategory?.trim()) {
    params.push(filters.subcategory.trim());
    where.push(`LOWER("subcategory") = LOWER($${params.length})`);
  }
  if (!isAllDistrict(filters?.town)) {
    const allowed = canonicalLaunchLocation(filters!.town!);
    if (!allowed) return [];
    params.push(allowed);
    where.push(`LOWER("town") = LOWER($${params.length})`);
  } else if (!filters?.includeAll) {
    where.push(`LOWER("town") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`);
  }
  if (filters?.search?.trim()) {
    params.push(`%${filters.search.trim()}%`);
    where.push(`("companyName" ILIKE $${params.length} OR "subcategory" ILIKE $${params.length} OR "description" ILIKE $${params.length})`);
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppRealEstateConstruction" WHERE ${where.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 200`,
    ...params
  );
  return rows.map(mapREBusinessRow);
}

export async function getREBusinessById(id: string) {
  await ensureEventsRealEstateTables();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new AppError(404, 'Business not found.', 'NOT_FOUND');
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppRealEstateConstruction" WHERE "id" = $1::uuid LIMIT 1`,
    id
  );
  if (!rows[0]) throw new AppError(404, 'Business not found.', 'NOT_FOUND');
  const propRows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppPropertyListings" WHERE "businessId" = $1::uuid AND "isActive" = TRUE ORDER BY "createdAt" DESC`,
    id
  );
  return {
    business: mapREBusinessRow(rows[0]),
    properties: propRows.map(mapPropertyRow),
  };
}

export async function listMyREBusinesses(userId: string) {
  await ensureEventsRealEstateTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppRealEstateConstruction" WHERE "ownerId" = $1::uuid ORDER BY "updatedAt" DESC LIMIT 50`,
    userId
  );
  return rows.map(mapREBusinessRow);
}

export async function createREBusiness(ownerId: string, input: Record<string, unknown>) {
  await ensureEventsRealEstateTables();
  const canonicalTown = canonicalLaunchLocation(String(input.town || ''));
  if (!canonicalTown) {
    throw new AppError(400, `Please confirm a supported town: ${LAUNCH_LOCATIONS.join(', ')}.`, 'INVALID_LAUNCH_LOCATION');
  }
  const mainSection = String(input.mainSection || 'real_estate').trim();
  const category = String(input.category || '').trim();
  const subcategory = String(input.subcategory || '').trim();
  const companyName = String(input.companyName || '').trim();
  if (!companyName || !subcategory) {
    throw new AppError(400, 'Business Name and Subcategory are required.', 'VALIDATION_ERROR');
  }
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppRealEstateConstruction" (
      "id", "ownerId", "mainSection", "category", "subcategory", "companyName",
      "logo", "coverImage", "establishedYear", "description", "address", "town", "district", "pinCode",
      "companyInformationJson", "categorySpecificInfoJson", "servicesJson", "projectsJson",
      "galleryJson", "contactInformationJson", "socialMediaJson", "approvalStatus", "isActive"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6,
      $7, $8, $9, $10, $11, $12, $13, $14,
      $15::jsonb, $16::jsonb, $17::jsonb, $18::jsonb,
      $19::jsonb, $20::jsonb, $21::jsonb, 'APPROVED', TRUE
    ) RETURNING *`,
    id,
    ownerId,
    mainSection,
    category || (mainSection === 'real_estate' ? 'Real Estate' : 'Construction'),
    subcategory,
    companyName,
    input.logo ? String(input.logo) : null,
    input.coverImage ? String(input.coverImage) : null,
    String(input.establishedYear || '').trim(),
    String(input.description || '').trim(),
    String(input.address || '').trim(),
    canonicalTown,
    String(input.district || canonicalTown).trim(),
    String(input.pinCode || '').trim(),
    JSON.stringify(asJsonObj(input.companyInformation)),
    JSON.stringify(asStrMap(input.categorySpecificInformation)),
    JSON.stringify(Array.isArray(input.services) ? input.services : []),
    JSON.stringify(Array.isArray(input.projects) ? input.projects : []),
    JSON.stringify(Array.isArray(input.gallery) ? input.gallery : []),
    JSON.stringify(asStrMap(input.contactInformation)),
    JSON.stringify(asStrMap(input.socialMedia))
  );

  // Also insert any initial property listings for Real Estate
  if (Array.isArray(input.propertyListings)) {
    for (const p of input.propertyListings as Record<string, unknown>[]) {
      if (p && p.propertyTitle) {
        await createPropertyListing(id, ownerId, p, true);
      }
    }
  }

  return mapREBusinessRow(rows[0]);
}

export async function updateREBusiness(
  id: string,
  actorId: string,
  input: Record<string, unknown>,
  isAdmin = false
) {
  const { business: existing } = await getREBusinessById(id);
  if (!isAdmin && existing.ownerId !== actorId) {
    throw new AppError(403, 'Not authorized.', 'FORBIDDEN');
  }
  const canonicalTown = input.town ? canonicalLaunchLocation(String(input.town)) : existing.town;
  if (!canonicalTown) {
    throw new AppError(400, `Supported towns: ${LAUNCH_LOCATIONS.join(', ')}.`, 'INVALID_LAUNCH_LOCATION');
  }
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppRealEstateConstruction"
     SET "mainSection" = $2, "category" = $3, "subcategory" = $4, "companyName" = $5,
         "logo" = $6, "coverImage" = $7, "establishedYear" = $8, "description" = $9,
         "address" = $10, "town" = $11, "district" = $12, "pinCode" = $13,
         "companyInformationJson" = $14::jsonb, "categorySpecificInfoJson" = $15::jsonb,
         "servicesJson" = $16::jsonb, "projectsJson" = $17::jsonb, "galleryJson" = $18::jsonb,
         "contactInformationJson" = $19::jsonb, "socialMediaJson" = $20::jsonb, "updatedAt" = NOW()
     WHERE "id" = $1::uuid RETURNING *`,
    id,
    String(input.mainSection ?? existing.mainSection).trim(),
    String(input.category ?? existing.category).trim(),
    String(input.subcategory ?? existing.subcategory).trim(),
    String(input.companyName ?? existing.companyName).trim(),
    input.logo !== undefined ? (input.logo ? String(input.logo) : null) : existing.logo,
    input.coverImage !== undefined ? (input.coverImage ? String(input.coverImage) : null) : existing.coverImage,
    String(input.establishedYear ?? existing.establishedYear).trim(),
    String(input.description ?? existing.description).trim(),
    String(input.address ?? existing.address).trim(),
    canonicalTown,
    String(input.district ?? existing.district).trim(),
    String(input.pinCode ?? existing.pinCode).trim(),
    JSON.stringify(input.companyInformation ?? existing.companyInformation),
    JSON.stringify(input.categorySpecificInformation !== undefined ? asStrMap(input.categorySpecificInformation) : existing.categorySpecificInformation),
    JSON.stringify(input.services ?? existing.services),
    JSON.stringify(input.projects ?? existing.projects),
    JSON.stringify(input.gallery ?? existing.gallery),
    JSON.stringify(input.contactInformation !== undefined ? asStrMap(input.contactInformation) : existing.contactInformation),
    JSON.stringify(input.socialMedia !== undefined ? asStrMap(input.socialMedia) : existing.socialMedia)
  );
  return mapREBusinessRow(rows[0]);
}

export async function adminUpdateREBusinessStatus(
  id: string,
  patch: { approvalStatus?: string; isActive?: boolean }
) {
  const { business: existing } = await getREBusinessById(id);
  const nextStatus = patch.approvalStatus || existing.approvalStatus;
  const nextActive =
    patch.isActive !== undefined
      ? patch.isActive
      : patch.approvalStatus
      ? patch.approvalStatus === 'APPROVED'
      : existing.isActive;
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppRealEstateConstruction" SET "approvalStatus" = $2, "isActive" = $3, "updatedAt" = NOW() WHERE "id" = $1::uuid RETURNING *`,
    id,
    nextStatus,
    nextActive
  );
  return mapREBusinessRow(rows[0]);
}

export async function createPropertyListing(
  businessId: string,
  actorId: string,
  input: Record<string, unknown>,
  isAdminOrInternal = false
) {
  const { business } = await getREBusinessById(businessId);
  if (!isAdminOrInternal && business.ownerId !== actorId) {
    throw new AppError(403, 'Not authorized to add property to this business.', 'FORBIDDEN');
  }
  const canonicalTown = canonicalLaunchLocation(String(input.town || business.town));
  if (!canonicalTown) {
    throw new AppError(400, `Supported towns: ${LAUNCH_LOCATIONS.join(', ')}.`, 'INVALID_LAUNCH_LOCATION');
  }
  const propertyTitle = String(input.propertyTitle || '').trim();
  const propertyType = String(input.propertyType || '').trim();
  const listingCategory = String(input.listingCategory || 'Sale').trim();
  if (!propertyTitle || !propertyType) {
    throw new AppError(400, 'Property Title and Property Type are required.', 'VALIDATION_ERROR');
  }
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppPropertyListings" (
      "id", "businessId", "ownerId", "propertyTitle", "propertyType", "listingCategory",
      "description", "priceInr", "propertyDetailsJson", "imagesJson", "town", "district", "address"
    ) VALUES (
      $1::uuid, $2::uuid, $3::uuid, $4, $5, $6,
      $7, $8, $9::jsonb, $10::jsonb, $11, $12, $13
    ) RETURNING *`,
    id,
    business.id,
    business.ownerId,
    propertyTitle,
    propertyType,
    listingCategory,
    String(input.description || '').trim(),
    Math.max(0, Math.round(Number(input.priceInr || 0) || 0)),
    JSON.stringify(asJsonObj(input.propertyDetails ?? input)),
    JSON.stringify(Array.isArray(input.images) ? input.images : []),
    canonicalTown,
    String(input.district || canonicalTown).trim(),
    String(input.address || '').trim()
  );
  return mapPropertyRow({ ...rows[0], companyName: business.companyName });
}

export async function listPropertyListings(filters?: {
  propertyType?: string;
  listingCategory?: string;
  town?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  includeAll?: boolean;
}) {
  await ensureEventsRealEstateTables();
  const where: string[] = filters?.includeAll
    ? ['1=1']
    : [`p."isActive" = TRUE`, `p."approvalStatus" = 'APPROVED'`, `b."isActive" = TRUE`];
  const params: unknown[] = [];

  if (filters?.propertyType?.trim()) {
    params.push(filters.propertyType.trim());
    where.push(`LOWER(p."propertyType") = LOWER($${params.length})`);
  }
  if (filters?.listingCategory?.trim()) {
    params.push(filters.listingCategory.trim());
    where.push(`LOWER(p."listingCategory") = LOWER($${params.length})`);
  }
  if (!isAllDistrict(filters?.town)) {
    const allowed = canonicalLaunchLocation(filters!.town!);
    if (!allowed) return [];
    params.push(allowed);
    where.push(`LOWER(p."town") = LOWER($${params.length})`);
  } else if (!filters?.includeAll) {
    where.push(`LOWER(p."town") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`);
  }
  if (filters?.minPrice && filters.minPrice > 0) {
    params.push(filters.minPrice);
    where.push(`p."priceInr" >= $${params.length}`);
  }
  if (filters?.maxPrice && filters.maxPrice > 0) {
    params.push(filters.maxPrice);
    where.push(`p."priceInr" <= $${params.length}`);
  }
  if (filters?.search?.trim()) {
    params.push(`%${filters.search.trim()}%`);
    where.push(`(p."propertyTitle" ILIKE $${params.length} OR p."propertyType" ILIKE $${params.length} OR p."description" ILIKE $${params.length})`);
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT p.*, b."companyName"
     FROM "AppPropertyListings" p
     JOIN "AppRealEstateConstruction" b ON b."id" = p."businessId"
     WHERE ${where.join(' AND ')}
     ORDER BY p."createdAt" DESC
     LIMIT 200`,
    ...params
  );
  return rows.map(mapPropertyRow);
}

export async function createREEnquiry(
  businessId: string,
  customerUserId: string | null,
  input: Record<string, unknown>
) {
  const { business } = await getREBusinessById(businessId);
  const customerName = String(input.customerName || '').trim();
  const mobileNumber = String(input.mobileNumber || '').trim();
  if (!customerName || !mobileNumber) {
    throw new AppError(400, 'Customer Name and Mobile Number are required.', 'VALIDATION_ERROR');
  }
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppREEnquiries" (
      "id", "businessId", "propertyId", "ownerId", "customerUserId",
      "enquiryKind", "customerInformationJson", "enquiryDetailsJson", "enquiryStatus"
    ) VALUES ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6, $7::jsonb, $8::jsonb, 'Pending') RETURNING *`,
    id,
    business.id,
    input.propertyId ? String(input.propertyId) : null,
    business.ownerId,
    customerUserId,
    String(input.enquiryKind || 'material_enquiry'),
    JSON.stringify({
      customerName,
      mobileNumber,
      email: String(input.email || '').trim(),
    }),
    JSON.stringify(asStrMap(input.enquiryDetails))
  );

  try {
    await prisma.notification.create({
      data: {
        userId: business.ownerId,
        title: `New Enquiry: ${business.companyName}`,
        body: `${customerName} (${mobileNumber}) submitted a ${String(input.enquiryKind || 'request').replace(/_/g, ' ')}`,
      },
    });
  } catch {
    // ignore
  }

  return mapEnquiryRow({ ...rows[0], companyName: business.companyName });
}

export async function listMyREEnquiries(userId: string) {
  await ensureEventsRealEstateTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT e.*, b."companyName" FROM "AppREEnquiries" e
     JOIN "AppRealEstateConstruction" b ON b."id" = e."businessId"
     WHERE e."ownerId" = $1::uuid ORDER BY e."createdAt" DESC LIMIT 100`,
    userId
  );
  return rows.map(mapEnquiryRow);
}

export async function adminListREEnquiries() {
  await ensureEventsRealEstateTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT e.*, b."companyName" FROM "AppREEnquiries" e
     JOIN "AppRealEstateConstruction" b ON b."id" = e."businessId"
     ORDER BY e."createdAt" DESC LIMIT 250`
  );
  return rows.map(mapEnquiryRow);
}

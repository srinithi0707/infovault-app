import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { canonicalLaunchLocation, isAllDistrict, LAUNCH_LOCATIONS } from '../config/launchLocations';

export const MAX_INSTITUTION_ACHIEVEMENTS = 5;

export interface InstitutionAchievementInput {
  id?: string;
  title: string;
  description?: string;
  dateOrYear?: string;
  image?: string | null;
}

export interface RoomTypeInput {
  id?: string;
  roomName: string;
  description?: string;
  availableRooms: number;
  acType: 'AC' | 'Non-AC' | 'Both';
  occupancyType: 'Single' | 'Double' | 'Family' | 'Other';
  bedType?: string;
  maxGuestCapacity: number;
  facilities?: string;
  attachedBathroom?: boolean;
  wifiAvailable?: boolean;
  parkingAvailable?: boolean;
  images?: string[];
  pricePerNight: number;
  availabilityStatus: 'Available' | 'Limited' | 'Unavailable';
}

export interface EducationInstitutionRecord {
  id: string;
  ownerId: string;
  institutionType: string;
  institutionSubcategory: string;
  institutionName: string;
  logo: string | null;
  coverImage: string | null;
  establishedYear: string;
  description: string;
  address: string;
  town: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsLocation: string;
  commonInformation: Record<string, unknown>;
  institutionSpecificInformation: Record<string, string>;
  courses: string[];
  facilities: Record<string, string>;
  achievements: InstitutionAchievementInput[];
  gallery: string[];
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccommodationRecord {
  id: string;
  ownerId: string;
  accommodationCategory: string;
  accommodationSubcategory: string;
  propertyName: string;
  logo: string | null;
  coverImage: string | null;
  description: string;
  address: string;
  town: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsLocation: string;
  propertyInformation: Record<string, string>;
  roomTypes: RoomTypeInput[];
  pricing: Record<string, unknown>;
  availability: Record<string, unknown>;
  gallery: string[];
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccommodationBookingRecord {
  id: string;
  propertyId: string;
  propertyName?: string;
  ownerId: string;
  guestUserId: string | null;
  roomTypeId: string;
  roomTypeName: string;
  guestInformation: {
    guestName: string;
    mobileNumber: string;
    whatsappNumber: string;
    email?: string;
  };
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  roomCount: number;
  estimatedTotalInr: number;
  specialRequirements: string;
  bookingStatus: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed';
  createdAt: string;
  updatedAt: string;
}

let tablesReady = false;
let tablesPromise: Promise<void> | null = null;

export async function ensureEduAccomTables(): Promise<void> {
  if (tablesReady) return;
  if (tablesPromise) return tablesPromise;

  tablesPromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppEducationInstitutions" (
        "id" UUID PRIMARY KEY,
        "ownerId" UUID NOT NULL,
        "institutionType" TEXT NOT NULL,
        "institutionSubcategory" TEXT NOT NULL,
        "institutionName" TEXT NOT NULL,
        "logo" TEXT,
        "coverImage" TEXT,
        "establishedYear" TEXT NOT NULL DEFAULT '',
        "description" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "town" TEXT NOT NULL,
        "district" TEXT NOT NULL DEFAULT '',
        "state" TEXT NOT NULL DEFAULT 'Tamil Nadu',
        "pinCode" TEXT NOT NULL DEFAULT '',
        "googleMapsLocation" TEXT NOT NULL DEFAULT '',
        "commonInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "institutionSpecificInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "coursesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "facilitiesJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "achievementsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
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
      CREATE TABLE IF NOT EXISTS "AppAccommodations" (
        "id" UUID PRIMARY KEY,
        "ownerId" UUID NOT NULL,
        "accommodationCategory" TEXT NOT NULL,
        "accommodationSubcategory" TEXT NOT NULL,
        "propertyName" TEXT NOT NULL,
        "logo" TEXT,
        "coverImage" TEXT,
        "description" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "town" TEXT NOT NULL,
        "district" TEXT NOT NULL DEFAULT '',
        "state" TEXT NOT NULL DEFAULT 'Tamil Nadu',
        "pinCode" TEXT NOT NULL DEFAULT '',
        "googleMapsLocation" TEXT NOT NULL DEFAULT '',
        "propertyInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "roomTypesJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "pricingJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "availabilityJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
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
      CREATE TABLE IF NOT EXISTS "AppAccommodationBookings" (
        "id" UUID PRIMARY KEY,
        "propertyId" UUID NOT NULL REFERENCES "AppAccommodations"("id") ON DELETE CASCADE,
        "ownerId" UUID NOT NULL,
        "guestUserId" UUID,
        "roomTypeId" TEXT NOT NULL,
        "roomTypeName" TEXT NOT NULL DEFAULT '',
        "guestInformationJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "checkInDate" TEXT NOT NULL,
        "checkOutDate" TEXT NOT NULL,
        "nights" INTEGER NOT NULL DEFAULT 1,
        "adults" INTEGER NOT NULL DEFAULT 1,
        "children" INTEGER NOT NULL DEFAULT 0,
        "roomCount" INTEGER NOT NULL DEFAULT 1,
        "estimatedTotalInr" INTEGER NOT NULL DEFAULT 0,
        "specialRequirements" TEXT NOT NULL DEFAULT '',
        "bookingStatus" TEXT NOT NULL DEFAULT 'Pending',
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

function normalizeEduAchievements(raw: unknown): InstitutionAchievementInput[] {
  if (!Array.isArray(raw)) return [];
  if (raw.length > MAX_INSTITUTION_ACHIEVEMENTS) {
    throw new AppError(
      400,
      `You can add a maximum of ${MAX_INSTITUTION_ACHIEVEMENTS} achievements.`,
      'MAX_ACHIEVEMENTS_EXCEEDED'
    );
  }
  return raw
    .map((item) => {
      const o = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: o.id ? String(o.id) : randomUUID(),
        title: String(o.title || '').trim(),
        description: String(o.description || '').trim(),
        dateOrYear: String(o.dateOrYear || '').trim(),
        image: o.image ? String(o.image).trim() : null,
      };
    })
    .filter((a) => a.title.length > 0);
}

function normalizeRoomTypes(raw: unknown): RoomTypeInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const o = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const acRaw = String(o.acType || 'AC');
      const occRaw = String(o.occupancyType || 'Double');
      const statusRaw = String(o.availabilityStatus || 'Available');
      return {
        id: o.id ? String(o.id) : randomUUID(),
        roomName: String(o.roomName || '').trim(),
        description: String(o.description || '').trim(),
        availableRooms: Math.max(0, Number(o.availableRooms ?? 1) || 0),
        acType: (['AC', 'Non-AC', 'Both'].includes(acRaw) ? acRaw : 'AC') as RoomTypeInput['acType'],
        occupancyType: (['Single', 'Double', 'Family', 'Other'].includes(occRaw)
          ? occRaw
          : 'Double') as RoomTypeInput['occupancyType'],
        bedType: String(o.bedType || '').trim(),
        maxGuestCapacity: Math.max(1, Number(o.maxGuestCapacity ?? 2) || 2),
        facilities: String(o.facilities || '').trim(),
        attachedBathroom: Boolean(o.attachedBathroom ?? true),
        wifiAvailable: Boolean(o.wifiAvailable ?? true),
        parkingAvailable: Boolean(o.parkingAvailable ?? true),
        images: Array.isArray(o.images) ? o.images.map((x) => String(x)).filter(Boolean) : [],
        pricePerNight: Math.max(0, Number(o.pricePerNight ?? 0) || 0),
        availabilityStatus: (['Available', 'Limited', 'Unavailable'].includes(statusRaw)
          ? statusRaw
          : 'Available') as RoomTypeInput['availabilityStatus'],
      };
    })
    .filter((r) => r.roomName.length > 0);
}

function mapEducationRow(r: Record<string, unknown>): EducationInstitutionRecord {
  return {
    id: String(r.id),
    ownerId: String(r.ownerId),
    institutionType: String(r.institutionType || ''),
    institutionSubcategory: String(r.institutionSubcategory || ''),
    institutionName: String(r.institutionName || ''),
    logo: r.logo ? String(r.logo) : null,
    coverImage: r.coverImage ? String(r.coverImage) : null,
    establishedYear: String(r.establishedYear || ''),
    description: String(r.description || ''),
    address: String(r.address || ''),
    town: String(r.town || ''),
    district: String(r.district || ''),
    state: String(r.state || 'Tamil Nadu'),
    pinCode: String(r.pinCode || ''),
    googleMapsLocation: String(r.googleMapsLocation || ''),
    commonInformation:
      r.commonInformationJson && typeof r.commonInformationJson === 'object'
        ? (r.commonInformationJson as Record<string, unknown>)
        : {},
    institutionSpecificInformation: asStrMap(r.institutionSpecificInfoJson),
    courses: Array.isArray(r.coursesJson) ? (r.coursesJson as string[]) : [],
    facilities: asStrMap(r.facilitiesJson),
    achievements: Array.isArray(r.achievementsJson)
      ? (r.achievementsJson as InstitutionAchievementInput[])
      : [],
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

function mapAccommodationRow(r: Record<string, unknown>): AccommodationRecord {
  return {
    id: String(r.id),
    ownerId: String(r.ownerId),
    accommodationCategory: String(r.accommodationCategory || ''),
    accommodationSubcategory: String(r.accommodationSubcategory || ''),
    propertyName: String(r.propertyName || ''),
    logo: r.logo ? String(r.logo) : null,
    coverImage: r.coverImage ? String(r.coverImage) : null,
    description: String(r.description || ''),
    address: String(r.address || ''),
    town: String(r.town || ''),
    district: String(r.district || ''),
    state: String(r.state || 'Tamil Nadu'),
    pinCode: String(r.pinCode || ''),
    googleMapsLocation: String(r.googleMapsLocation || ''),
    propertyInformation: asStrMap(r.propertyInformationJson),
    roomTypes: Array.isArray(r.roomTypesJson) ? (r.roomTypesJson as RoomTypeInput[]) : [],
    pricing:
      r.pricingJson && typeof r.pricingJson === 'object'
        ? (r.pricingJson as Record<string, unknown>)
        : {},
    availability:
      r.availabilityJson && typeof r.availabilityJson === 'object'
        ? (r.availabilityJson as Record<string, unknown>)
        : {},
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

function mapBookingRow(r: Record<string, unknown>): AccommodationBookingRecord {
  const gi = (r.guestInformationJson && typeof r.guestInformationJson === 'object'
    ? r.guestInformationJson
    : {}) as Record<string, unknown>;
  return {
    id: String(r.id),
    propertyId: String(r.propertyId),
    propertyName: r.propertyName ? String(r.propertyName) : undefined,
    ownerId: String(r.ownerId),
    guestUserId: r.guestUserId ? String(r.guestUserId) : null,
    roomTypeId: String(r.roomTypeId),
    roomTypeName: String(r.roomTypeName || ''),
    guestInformation: {
      guestName: String(gi.guestName || ''),
      mobileNumber: String(gi.mobileNumber || ''),
      whatsappNumber: String(gi.whatsappNumber || ''),
      email: gi.email ? String(gi.email) : undefined,
    },
    checkInDate: String(r.checkInDate || ''),
    checkOutDate: String(r.checkOutDate || ''),
    nights: Number(r.nights || 1),
    adults: Number(r.adults || 1),
    children: Number(r.children || 0),
    roomCount: Number(r.roomCount || 1),
    estimatedTotalInr: Number(r.estimatedTotalInr || 0),
    specialRequirements: String(r.specialRequirements || ''),
    bookingStatus: String(r.bookingStatus || 'Pending') as AccommodationBookingRecord['bookingStatus'],
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

// ─── Education CRUD ───────────────────────────────────────────────────────────

export async function listEducationInstitutions(filters?: {
  institutionType?: string;
  subcategory?: string;
  town?: string;
  search?: string;
  includeAll?: boolean;
  status?: string;
}): Promise<EducationInstitutionRecord[]> {
  await ensureEduAccomTables();
  const whereParts: string[] = filters?.includeAll
    ? ['1=1']
    : [`"isActive" = TRUE`, `"approvalStatus" = 'APPROVED'`];
  const values: unknown[] = [];

  if (filters?.institutionType?.trim()) {
    values.push(filters.institutionType.trim());
    whereParts.push(`LOWER("institutionType") = LOWER($${values.length})`);
  }
  if (filters?.subcategory?.trim()) {
    values.push(filters.subcategory.trim());
    whereParts.push(`LOWER("institutionSubcategory") = LOWER($${values.length})`);
  }
  if (!isAllDistrict(filters?.town)) {
    const allowed = canonicalLaunchLocation(filters!.town!);
    if (!allowed) return [];
    values.push(allowed);
    whereParts.push(`LOWER("town") = LOWER($${values.length})`);
  } else if (!filters?.includeAll) {
    whereParts.push(
      `LOWER("town") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`
    );
  }
  if (filters?.status && filters.status !== 'ALL') {
    values.push(filters.status.toUpperCase());
    whereParts.push(`"approvalStatus" = $${values.length}`);
  }
  if (filters?.search?.trim()) {
    values.push(`%${filters.search.trim()}%`);
    whereParts.push(
      `("institutionName" ILIKE $${values.length} OR "institutionSubcategory" ILIKE $${values.length} OR "description" ILIKE $${values.length})`
    );
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEducationInstitutions" WHERE ${whereParts.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 200`,
    ...values
  );
  return rows.map(mapEducationRow);
}

export async function getEducationInstitutionById(id: string): Promise<EducationInstitutionRecord> {
  await ensureEduAccomTables();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new AppError(404, 'Institution not found.', 'NOT_FOUND');
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEducationInstitutions" WHERE "id" = $1::uuid LIMIT 1`,
    id
  );
  if (!rows[0]) throw new AppError(404, 'Institution not found.', 'NOT_FOUND');
  return mapEducationRow(rows[0]);
}

export async function listMyEducationInstitutions(userId: string): Promise<EducationInstitutionRecord[]> {
  await ensureEduAccomTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppEducationInstitutions" WHERE "ownerId" = $1::uuid ORDER BY "updatedAt" DESC LIMIT 50`,
    userId
  );
  return rows.map(mapEducationRow);
}

export async function createEducationInstitution(
  ownerId: string,
  input: Record<string, unknown>
): Promise<EducationInstitutionRecord> {
  await ensureEduAccomTables();
  const canonicalTown = canonicalLaunchLocation(String(input.town || input.district || ''));
  if (!canonicalTown) {
    throw new AppError(
      400,
      `Institutions can only be created in: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const institutionName = String(input.institutionName || '').trim();
  const institutionType = String(input.institutionType || '').trim();
  const institutionSubcategory = String(input.institutionSubcategory || '').trim();
  if (!institutionName || !institutionType || !institutionSubcategory) {
    throw new AppError(
      400,
      'Institution Type, Subcategory, and Institution Name are required.',
      'VALIDATION_ERROR'
    );
  }
  const achievements = normalizeEduAchievements(input.achievements);
  const id = randomUUID();
  const courses = Array.isArray(input.courses)
    ? input.courses.map((c) => String(c).trim()).filter(Boolean)
    : [];
  const gallery = Array.isArray(input.gallery)
    ? input.gallery.map((g) => String(g).trim()).filter(Boolean)
    : [];

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppEducationInstitutions" (
      "id", "ownerId", "institutionType", "institutionSubcategory", "institutionName",
      "logo", "coverImage", "establishedYear", "description", "address", "town",
      "district", "state", "pinCode", "googleMapsLocation",
      "commonInformationJson", "institutionSpecificInfoJson", "coursesJson",
      "facilitiesJson", "achievementsJson", "galleryJson", "contactInformationJson", "socialMediaJson",
      "approvalStatus", "isActive"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5,
      $6, $7, $8, $9, $10, $11,
      $12, $13, $14, $15,
      $16::jsonb, $17::jsonb, $18::jsonb,
      $19::jsonb, $20::jsonb, $21::jsonb, $22::jsonb, $23::jsonb,
      'APPROVED', TRUE
    ) RETURNING *`,
    id,
    ownerId,
    institutionType,
    institutionSubcategory,
    institutionName,
    input.logo ? String(input.logo) : null,
    input.coverImage ? String(input.coverImage) : null,
    String(input.establishedYear || '').trim(),
    String(input.description || '').trim(),
    String(input.address || '').trim(),
    canonicalTown,
    String(input.district || canonicalTown).trim(),
    String(input.state || 'Tamil Nadu').trim(),
    String(input.pinCode || '').trim(),
    String(input.googleMapsLocation || '').trim(),
    JSON.stringify(input.commonInformation || {}),
    JSON.stringify(asStrMap(input.institutionSpecificInformation)),
    JSON.stringify(courses),
    JSON.stringify(asStrMap(input.facilities)),
    JSON.stringify(achievements),
    JSON.stringify(gallery),
    JSON.stringify(asStrMap(input.contactInformation)),
    JSON.stringify(asStrMap(input.socialMedia))
  );
  return mapEducationRow(rows[0]);
}

export async function updateEducationInstitution(
  id: string,
  actorId: string,
  input: Record<string, unknown>,
  isAdmin = false
): Promise<EducationInstitutionRecord> {
  const existing = await getEducationInstitutionById(id);
  if (!isAdmin && existing.ownerId !== actorId) {
    throw new AppError(403, 'Only the institution owner or admin can edit this listing.', 'FORBIDDEN');
  }
  const canonicalTown = input.town
    ? canonicalLaunchLocation(String(input.town))
    : existing.town;
  if (!canonicalTown) {
    throw new AppError(
      400,
      `Supported locations: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const achievements =
    input.achievements !== undefined
      ? normalizeEduAchievements(input.achievements)
      : existing.achievements;

  const courses =
    input.courses !== undefined && Array.isArray(input.courses)
      ? input.courses.map((c) => String(c).trim()).filter(Boolean)
      : existing.courses;
  const gallery =
    input.gallery !== undefined && Array.isArray(input.gallery)
      ? input.gallery.map((g) => String(g).trim()).filter(Boolean)
      : existing.gallery;

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppEducationInstitutions"
     SET "institutionType" = $2,
         "institutionSubcategory" = $3,
         "institutionName" = $4,
         "logo" = $5,
         "coverImage" = $6,
         "establishedYear" = $7,
         "description" = $8,
         "address" = $9,
         "town" = $10,
         "district" = $11,
         "state" = $12,
         "pinCode" = $13,
         "googleMapsLocation" = $14,
         "commonInformationJson" = $15::jsonb,
         "institutionSpecificInfoJson" = $16::jsonb,
         "coursesJson" = $17::jsonb,
         "facilitiesJson" = $18::jsonb,
         "achievementsJson" = $19::jsonb,
         "galleryJson" = $20::jsonb,
         "contactInformationJson" = $21::jsonb,
         "socialMediaJson" = $22::jsonb,
         "updatedAt" = NOW()
     WHERE "id" = $1::uuid
     RETURNING *`,
    id,
    String(input.institutionType ?? existing.institutionType).trim(),
    String(input.institutionSubcategory ?? existing.institutionSubcategory).trim(),
    String(input.institutionName ?? existing.institutionName).trim(),
    input.logo !== undefined ? (input.logo ? String(input.logo) : null) : existing.logo,
    input.coverImage !== undefined ? (input.coverImage ? String(input.coverImage) : null) : existing.coverImage,
    String(input.establishedYear ?? existing.establishedYear).trim(),
    String(input.description ?? existing.description).trim(),
    String(input.address ?? existing.address).trim(),
    canonicalTown,
    String(input.district ?? existing.district).trim(),
    String(input.state ?? existing.state).trim(),
    String(input.pinCode ?? existing.pinCode).trim(),
    String(input.googleMapsLocation ?? existing.googleMapsLocation).trim(),
    JSON.stringify(input.commonInformation ?? existing.commonInformation),
    JSON.stringify(
      input.institutionSpecificInformation !== undefined
        ? asStrMap(input.institutionSpecificInformation)
        : existing.institutionSpecificInformation
    ),
    JSON.stringify(courses),
    JSON.stringify(input.facilities !== undefined ? asStrMap(input.facilities) : existing.facilities),
    JSON.stringify(achievements),
    JSON.stringify(gallery),
    JSON.stringify(
      input.contactInformation !== undefined
        ? asStrMap(input.contactInformation)
        : existing.contactInformation
    ),
    JSON.stringify(
      input.socialMedia !== undefined ? asStrMap(input.socialMedia) : existing.socialMedia
    )
  );
  return mapEducationRow(rows[0]);
}

export async function adminUpdateEducationStatus(
  id: string,
  patch: { approvalStatus?: string; isActive?: boolean; adminNotes?: string }
): Promise<EducationInstitutionRecord> {
  const existing = await getEducationInstitutionById(id);
  const nextStatus = patch.approvalStatus || existing.approvalStatus;
  const nextActive =
    patch.isActive !== undefined
      ? patch.isActive
      : patch.approvalStatus
      ? patch.approvalStatus === 'APPROVED'
      : existing.isActive;
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppEducationInstitutions"
     SET "approvalStatus" = $2, "isActive" = $3, "adminNotes" = COALESCE($4, "adminNotes"), "updatedAt" = NOW()
     WHERE "id" = $1::uuid RETURNING *`,
    id,
    nextStatus,
    nextActive,
    patch.adminNotes ?? null
  );
  return mapEducationRow(rows[0]);
}

// ─── Accommodation CRUD ───────────────────────────────────────────────────────

export async function listAccommodations(filters?: {
  category?: string;
  subcategory?: string;
  town?: string;
  search?: string;
  includeAll?: boolean;
  status?: string;
}): Promise<AccommodationRecord[]> {
  await ensureEduAccomTables();
  const whereParts: string[] = filters?.includeAll
    ? ['1=1']
    : [`"isActive" = TRUE`, `"approvalStatus" = 'APPROVED'`];
  const values: unknown[] = [];

  if (filters?.category?.trim()) {
    values.push(filters.category.trim());
    whereParts.push(`LOWER("accommodationCategory") = LOWER($${values.length})`);
  }
  if (filters?.subcategory?.trim()) {
    values.push(filters.subcategory.trim());
    whereParts.push(`LOWER("accommodationSubcategory") = LOWER($${values.length})`);
  }
  if (!isAllDistrict(filters?.town)) {
    const allowed = canonicalLaunchLocation(filters!.town!);
    if (!allowed) return [];
    values.push(allowed);
    whereParts.push(`LOWER("town") = LOWER($${values.length})`);
  } else if (!filters?.includeAll) {
    whereParts.push(
      `LOWER("town") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`
    );
  }
  if (filters?.status && filters.status !== 'ALL') {
    values.push(filters.status.toUpperCase());
    whereParts.push(`"approvalStatus" = $${values.length}`);
  }
  if (filters?.search?.trim()) {
    values.push(`%${filters.search.trim()}%`);
    whereParts.push(
      `("propertyName" ILIKE $${values.length} OR "accommodationSubcategory" ILIKE $${values.length} OR "description" ILIKE $${values.length})`
    );
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppAccommodations" WHERE ${whereParts.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 200`,
    ...values
  );
  return rows.map(mapAccommodationRow);
}

export async function getAccommodationById(id: string): Promise<AccommodationRecord> {
  await ensureEduAccomTables();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new AppError(404, 'Property not found.', 'NOT_FOUND');
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppAccommodations" WHERE "id" = $1::uuid LIMIT 1`,
    id
  );
  if (!rows[0]) throw new AppError(404, 'Property not found.', 'NOT_FOUND');
  return mapAccommodationRow(rows[0]);
}

export async function listMyAccommodations(userId: string): Promise<AccommodationRecord[]> {
  await ensureEduAccomTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppAccommodations" WHERE "ownerId" = $1::uuid ORDER BY "updatedAt" DESC LIMIT 50`,
    userId
  );
  return rows.map(mapAccommodationRow);
}

export async function createAccommodation(
  ownerId: string,
  input: Record<string, unknown>
): Promise<AccommodationRecord> {
  await ensureEduAccomTables();
  const canonicalTown = canonicalLaunchLocation(String(input.town || input.district || ''));
  if (!canonicalTown) {
    throw new AppError(
      400,
      `Accommodations can only be created in: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const propertyName = String(input.propertyName || '').trim();
  const accommodationCategory = String(input.accommodationCategory || 'Rooms / Accommodation').trim();
  const accommodationSubcategory = String(input.accommodationSubcategory || '').trim();
  if (!propertyName || !accommodationSubcategory) {
    throw new AppError(400, 'Property Name and Subcategory are required.', 'VALIDATION_ERROR');
  }
  const roomTypes = normalizeRoomTypes(input.roomTypes);
  const gallery = Array.isArray(input.gallery)
    ? input.gallery.map((g) => String(g).trim()).filter(Boolean)
    : [];
  const minPrice =
    roomTypes.length > 0 ? Math.min(...roomTypes.map((r) => r.pricePerNight)) : 0;
  const pricing = { minPricePerNight: minPrice, ...(input.pricing && typeof input.pricing === 'object' ? input.pricing : {}) };
  const availability = {
    hasAvailableRooms: roomTypes.some((r) => r.availabilityStatus !== 'Unavailable' && r.availableRooms > 0),
    totalRooms: roomTypes.reduce((acc, r) => acc + r.availableRooms, 0),
  };

  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppAccommodations" (
      "id", "ownerId", "accommodationCategory", "accommodationSubcategory", "propertyName",
      "logo", "coverImage", "description", "address", "town", "district", "state", "pinCode",
      "googleMapsLocation", "propertyInformationJson", "roomTypesJson", "pricingJson",
      "availabilityJson", "galleryJson", "contactInformationJson", "socialMediaJson",
      "approvalStatus", "isActive"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5,
      $6, $7, $8, $9, $10, $11, $12, $13,
      $14, $15::jsonb, $16::jsonb, $17::jsonb,
      $18::jsonb, $19::jsonb, $20::jsonb, $21::jsonb,
      'APPROVED', TRUE
    ) RETURNING *`,
    id,
    ownerId,
    accommodationCategory,
    accommodationSubcategory,
    propertyName,
    input.logo ? String(input.logo) : null,
    input.coverImage ? String(input.coverImage) : null,
    String(input.description || '').trim(),
    String(input.address || '').trim(),
    canonicalTown,
    String(input.district || canonicalTown).trim(),
    String(input.state || 'Tamil Nadu').trim(),
    String(input.pinCode || '').trim(),
    String(input.googleMapsLocation || '').trim(),
    JSON.stringify(asStrMap(input.propertyInformation)),
    JSON.stringify(roomTypes),
    JSON.stringify(pricing),
    JSON.stringify(availability),
    JSON.stringify(gallery),
    JSON.stringify(asStrMap(input.contactInformation)),
    JSON.stringify(asStrMap(input.socialMedia))
  );
  return mapAccommodationRow(rows[0]);
}

export async function updateAccommodation(
  id: string,
  actorId: string,
  input: Record<string, unknown>,
  isAdmin = false
): Promise<AccommodationRecord> {
  const existing = await getAccommodationById(id);
  if (!isAdmin && existing.ownerId !== actorId) {
    throw new AppError(403, 'Only the property owner or admin can edit this listing.', 'FORBIDDEN');
  }
  const canonicalTown = input.town
    ? canonicalLaunchLocation(String(input.town))
    : existing.town;
  if (!canonicalTown) {
    throw new AppError(
      400,
      `Supported locations: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const roomTypes =
    input.roomTypes !== undefined ? normalizeRoomTypes(input.roomTypes) : existing.roomTypes;
  const gallery =
    input.gallery !== undefined && Array.isArray(input.gallery)
      ? input.gallery.map((g) => String(g).trim()).filter(Boolean)
      : existing.gallery;
  const minPrice =
    roomTypes.length > 0 ? Math.min(...roomTypes.map((r) => r.pricePerNight)) : 0;
  const pricing = { minPricePerNight: minPrice, ...existing.pricing, ...(input.pricing && typeof input.pricing === 'object' ? input.pricing : {}) };
  const availability = {
    hasAvailableRooms: roomTypes.some((r) => r.availabilityStatus !== 'Unavailable' && r.availableRooms > 0),
    totalRooms: roomTypes.reduce((acc, r) => acc + r.availableRooms, 0),
  };

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppAccommodations"
     SET "accommodationCategory" = $2,
         "accommodationSubcategory" = $3,
         "propertyName" = $4,
         "logo" = $5,
         "coverImage" = $6,
         "description" = $7,
         "address" = $8,
         "town" = $9,
         "district" = $10,
         "state" = $11,
         "pinCode" = $12,
         "googleMapsLocation" = $13,
         "propertyInformationJson" = $14::jsonb,
         "roomTypesJson" = $15::jsonb,
         "pricingJson" = $16::jsonb,
         "availabilityJson" = $17::jsonb,
         "galleryJson" = $18::jsonb,
         "contactInformationJson" = $19::jsonb,
         "socialMediaJson" = $20::jsonb,
         "updatedAt" = NOW()
     WHERE "id" = $1::uuid
     RETURNING *`,
    id,
    String(input.accommodationCategory ?? existing.accommodationCategory).trim(),
    String(input.accommodationSubcategory ?? existing.accommodationSubcategory).trim(),
    String(input.propertyName ?? existing.propertyName).trim(),
    input.logo !== undefined ? (input.logo ? String(input.logo) : null) : existing.logo,
    input.coverImage !== undefined ? (input.coverImage ? String(input.coverImage) : null) : existing.coverImage,
    String(input.description ?? existing.description).trim(),
    String(input.address ?? existing.address).trim(),
    canonicalTown,
    String(input.district ?? existing.district).trim(),
    String(input.state ?? existing.state).trim(),
    String(input.pinCode ?? existing.pinCode).trim(),
    String(input.googleMapsLocation ?? existing.googleMapsLocation).trim(),
    JSON.stringify(
      input.propertyInformation !== undefined
        ? asStrMap(input.propertyInformation)
        : existing.propertyInformation
    ),
    JSON.stringify(roomTypes),
    JSON.stringify(pricing),
    JSON.stringify(availability),
    JSON.stringify(gallery),
    JSON.stringify(
      input.contactInformation !== undefined
        ? asStrMap(input.contactInformation)
        : existing.contactInformation
    ),
    JSON.stringify(
      input.socialMedia !== undefined ? asStrMap(input.socialMedia) : existing.socialMedia
    )
  );
  return mapAccommodationRow(rows[0]);
}

export async function adminUpdateAccommodationStatus(
  id: string,
  patch: { approvalStatus?: string; isActive?: boolean; adminNotes?: string }
): Promise<AccommodationRecord> {
  const existing = await getAccommodationById(id);
  const nextStatus = patch.approvalStatus || existing.approvalStatus;
  const nextActive =
    patch.isActive !== undefined
      ? patch.isActive
      : patch.approvalStatus
      ? patch.approvalStatus === 'APPROVED'
      : existing.isActive;
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppAccommodations"
     SET "approvalStatus" = $2, "isActive" = $3, "adminNotes" = COALESCE($4, "adminNotes"), "updatedAt" = NOW()
     WHERE "id" = $1::uuid RETURNING *`,
    id,
    nextStatus,
    nextActive,
    patch.adminNotes ?? null
  );
  return mapAccommodationRow(rows[0]);
}

// ─── Booking System ───────────────────────────────────────────────────────────

export async function createAccommodationBooking(
  propertyId: string,
  guestUserId: string | null,
  input: {
    roomTypeId: string;
    guestName: string;
    mobileNumber: string;
    whatsappNumber?: string;
    email?: string;
    checkInDate: string;
    checkOutDate: string;
    adults: number;
    children?: number;
    roomCount: number;
    specialRequirements?: string;
  }
): Promise<AccommodationBookingRecord> {
  const property = await getAccommodationById(propertyId);
  if (!property.isActive || property.approvalStatus !== 'APPROVED') {
    throw new AppError(400, 'This property is not currently accepting bookings.', 'PROPERTY_UNAVAILABLE');
  }

  const guestName = String(input.guestName || '').trim();
  const mobileNumber = String(input.mobileNumber || '').trim();
  const whatsappNumber = String(input.whatsappNumber || mobileNumber).trim();
  if (!guestName || !mobileNumber) {
    throw new AppError(400, 'Guest Name and Mobile Number are required.', 'VALIDATION_ERROR');
  }

  const checkIn = new Date(input.checkInDate);
  const checkOut = new Date(input.checkOutDate);
  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    throw new AppError(400, 'Please enter valid check-in and check-out dates (YYYY-MM-DD).', 'INVALID_DATES');
  }
  const diffMs = checkOut.getTime() - checkIn.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    throw new AppError(400, 'Check-out date must be after check-in date.', 'INVALID_DATES');
  }

  const roomCount = Math.max(1, Number(input.roomCount || 1));
  const room = property.roomTypes.find((r) => r.id === input.roomTypeId);
  if (!room) {
    throw new AppError(400, 'Selected room type not found.', 'ROOM_NOT_FOUND');
  }
  if (room.availabilityStatus === 'Unavailable' || room.availableRooms < roomCount) {
    throw new AppError(
      400,
      `Only ${room.availableRooms} room(s) available for ${room.roomName}.`,
      'ROOM_UNAVAILABLE'
    );
  }

  const estimatedTotalInr = room.pricePerNight * nights * roomCount;
  const bookingId = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppAccommodationBookings" (
      "id", "propertyId", "ownerId", "guestUserId", "roomTypeId", "roomTypeName",
      "guestInformationJson", "checkInDate", "checkOutDate", "nights",
      "adults", "children", "roomCount", "estimatedTotalInr", "specialRequirements", "bookingStatus"
    ) VALUES (
      $1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, $6,
      $7::jsonb, $8, $9, $10,
      $11, $12, $13, $14, $15, 'Pending'
    ) RETURNING *`,
    bookingId,
    property.id,
    property.ownerId,
    guestUserId,
    room.id,
    room.roomName,
    JSON.stringify({
      guestName,
      mobileNumber,
      whatsappNumber,
      email: input.email ? String(input.email).trim() : '',
    }),
    input.checkInDate,
    input.checkOutDate,
    nights,
    Math.max(1, Number(input.adults || 1)),
    Math.max(0, Number(input.children || 0)),
    roomCount,
    estimatedTotalInr,
    String(input.specialRequirements || '').trim()
  );

  // Best-effort in-app notification to owner
  try {
    await prisma.notification.create({
      data: {
        userId: property.ownerId,
        title: `New Booking Request: ${property.propertyName}`,
        body: `${guestName} requested ${roomCount}x ${room.roomName} (${input.checkInDate} to ${input.checkOutDate})`,
      },
    });
  } catch {
    // Owner may be an AppUser without legacy User row; booking is persisted in AppAccommodationBookings.
  }

  return mapBookingRow({ ...rows[0], propertyName: property.propertyName });
}

export async function listMyAccommodationBookings(userId: string): Promise<{
  incomingOwnerBookings: AccommodationBookingRecord[];
  myGuestBookings: AccommodationBookingRecord[];
}> {
  await ensureEduAccomTables();
  const ownerRows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, a."propertyName"
     FROM "AppAccommodationBookings" b
     JOIN "AppAccommodations" a ON a."id" = b."propertyId"
     WHERE b."ownerId" = $1::uuid
     ORDER BY b."createdAt" DESC
     LIMIT 100`,
    userId
  );
  const guestRows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, a."propertyName"
     FROM "AppAccommodationBookings" b
     JOIN "AppAccommodations" a ON a."id" = b."propertyId"
     WHERE b."guestUserId" = $1::uuid
     ORDER BY b."createdAt" DESC
     LIMIT 100`,
    userId
  );
  return {
    incomingOwnerBookings: ownerRows.map(mapBookingRow),
    myGuestBookings: guestRows.map(mapBookingRow),
  };
}

export async function updateBookingStatus(
  bookingId: string,
  actorId: string,
  nextStatus: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed',
  isAdmin = false
): Promise<AccommodationBookingRecord> {
  await ensureEduAccomTables();
  if (!/^[0-9a-f-]{36}$/i.test(bookingId)) throw new AppError(404, 'Booking not found.', 'NOT_FOUND');
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, a."propertyName"
     FROM "AppAccommodationBookings" b
     JOIN "AppAccommodations" a ON a."id" = b."propertyId"
     WHERE b."id" = $1::uuid LIMIT 1`,
    bookingId
  );
  if (!rows[0]) throw new AppError(404, 'Booking not found.', 'NOT_FOUND');
  const booking = mapBookingRow(rows[0]);

  const isOwner = booking.ownerId === actorId;
  const isGuest = booking.guestUserId === actorId;
  if (!isAdmin && !isOwner && !(isGuest && nextStatus === 'Cancelled')) {
    throw new AppError(403, 'Not authorized to update this booking status.', 'FORBIDDEN');
  }

  const updated = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppAccommodationBookings"
     SET "bookingStatus" = $2, "updatedAt" = NOW()
     WHERE "id" = $1::uuid
     RETURNING *`,
    bookingId,
    nextStatus
  );
  return mapBookingRow({ ...updated[0], propertyName: booking.propertyName });
}

export async function adminListAccommodationBookings(): Promise<AccommodationBookingRecord[]> {
  await ensureEduAccomTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT b.*, a."propertyName"
     FROM "AppAccommodationBookings" b
     JOIN "AppAccommodations" a ON a."id" = b."propertyId"
     ORDER BY b."createdAt" DESC
     LIMIT 250`
  );
  return rows.map(mapBookingRow);
}

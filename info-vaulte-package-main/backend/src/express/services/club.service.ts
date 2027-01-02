import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { canonicalLaunchLocation, isAllDistrict, LAUNCH_LOCATIONS } from '../config/launchLocations';

export const MAX_CLUB_ACHIEVEMENTS = 5;

export interface ClubAchievementInput {
  id?: string;
  title: string;
  description?: string;
  dateOrYear?: string;
  image?: string | null;
}

export interface ClubActivityInput {
  id?: string;
  name: string;
  category?: string;
  description?: string;
  date?: string;
  location?: string;
  status?: string;
  images?: string[];
}

export interface ClubCategoryRecord {
  id: string;
  name: string;
  normalizedName: string;
  icon: string;
  groupLabel: string;
  approvalStatus: string;
  isVisible: number;
  isActive: number;
  clubCount: number;
  activeClubCount?: number;
  totalClubCount?: number;
  dynamicFields: Array<{
    key: string;
    label: string;
    placeholder?: string;
    multiline?: boolean;
    keyboardType?: 'default' | 'numeric';
    required?: boolean;
    section: 'typeSpecific' | 'leadership' | 'meeting' | 'activities';
  }>;
}

export interface ClubRecord {
  id: string;
  ownerUserId: string;
  clubName: string;
  logo: string | null;
  coverImage: string | null;
  clubTypeId: string | null;
  clubTypeName: string;
  clubTypeIcon: string;
  requestedClubType: string;
  description: string;
  district: string;
  town: string;
  city: string;
  state: string;
  pinCode: string;
  locality: string;
  address: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  socialLinks: Record<string, string>;
  activities: string;
  membershipInfo: string;
  establishedYear: string;
  media: string[];
  commonInformation: Record<string, unknown>;
  typeSpecificInformation: Record<string, string>;
  leadership: Record<string, string>;
  meetingInformation: Record<string, string>;
  achievements: ClubAchievementInput[];
  activitiesList: ClubActivityInput[];
  contactInformation: Record<string, string>;
  registrationStatus: string;
  paymentStatus: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amountInr: number;
  adminNotes: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const OFFICIAL_CLUB_CATEGORIES_47: Array<{
  id: string;
  name: string;
  icon: string;
  groupLabel: string;
  sortOrder: number;
}> = [
  // Social Service & International Clubs
  { id: 'club-cat-rotary', name: 'Rotary Club', icon: 'award', groupLabel: 'Social Service & International Clubs', sortOrder: 1 },
  { id: 'club-cat-lions', name: 'Lions Club', icon: 'award', groupLabel: 'Social Service & International Clubs', sortOrder: 2 },
  { id: 'club-cat-rotaract', name: 'Rotaract Club', icon: 'award', groupLabel: 'Social Service & International Clubs', sortOrder: 3 },
  { id: 'club-cat-inner-wheel', name: 'Inner Wheel Club', icon: 'heart-handshake', groupLabel: 'Social Service & International Clubs', sortOrder: 4 },
  { id: 'club-cat-leo', name: 'Leo Club', icon: 'award', groupLabel: 'Social Service & International Clubs', sortOrder: 5 },
  { id: 'club-cat-jci', name: 'JCI / Junior Chamber Club', icon: 'briefcase', groupLabel: 'Social Service & International Clubs', sortOrder: 6 },
  { id: 'club-cat-round-table', name: 'Round Table Club', icon: 'users', groupLabel: 'Social Service & International Clubs', sortOrder: 7 },
  { id: 'club-cat-jaycees', name: 'Jaycees Club', icon: 'users', groupLabel: 'Social Service & International Clubs', sortOrder: 8 },
  { id: 'club-cat-community', name: 'Community Club', icon: 'heart-handshake', groupLabel: 'Social Service & International Clubs', sortOrder: 9 },
  { id: 'club-cat-community-service', name: 'Community Service Club', icon: 'heart-handshake', groupLabel: 'Social Service & International Clubs', sortOrder: 10 },
  { id: 'club-cat-social-service', name: 'Social Service Club', icon: 'heart-handshake', groupLabel: 'Social Service & International Clubs', sortOrder: 11 },
  { id: 'club-cat-social-welfare', name: 'Social Welfare Club', icon: 'heart-handshake', groupLabel: 'Social Service & International Clubs', sortOrder: 12 },

  // Cultural & Creative Clubs
  { id: 'club-cat-cultural-club', name: 'Cultural Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 13 },
  { id: 'club-cat-music-club', name: 'Music Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 14 },
  { id: 'club-cat-dance', name: 'Dance Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 15 },
  { id: 'club-cat-arts', name: 'Arts Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 16 },
  { id: 'club-cat-drama', name: 'Drama Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 17 },
  { id: 'club-cat-photography', name: 'Photography Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 18 },
  { id: 'club-cat-literature', name: 'Literature Club', icon: 'graduation-cap', groupLabel: 'Cultural & Creative Clubs', sortOrder: 19 },
  { id: 'club-cat-reading', name: 'Reading Club', icon: 'graduation-cap', groupLabel: 'Cultural & Creative Clubs', sortOrder: 20 },
  { id: 'club-cat-heritage', name: 'Heritage Club', icon: 'sparkles', groupLabel: 'Cultural & Creative Clubs', sortOrder: 21 },

  // Youth, Education & Professional Clubs
  { id: 'club-cat-youth-club', name: 'Youth Club', icon: 'users', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 22 },
  { id: 'club-cat-students', name: 'Students Club', icon: 'graduation-cap', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 23 },
  { id: 'club-cat-alumni', name: 'Alumni Club', icon: 'graduation-cap', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 24 },
  { id: 'club-cat-science', name: 'Science Club', icon: 'graduation-cap', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 25 },
  { id: 'club-cat-technology', name: 'Technology Club', icon: 'briefcase', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 26 },
  { id: 'club-cat-entrepreneurship', name: 'Entrepreneurship Club', icon: 'briefcase', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 27 },
  { id: 'club-cat-business', name: 'Business Club', icon: 'briefcase', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 28 },
  { id: 'club-cat-professional-association', name: 'Professional Association Club', icon: 'briefcase', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 29 },
  { id: 'club-cat-nature', name: 'Nature Club', icon: 'sparkles', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 30 },
  { id: 'club-cat-environment', name: 'Environmental Club', icon: 'sparkles', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 31 },
  { id: 'club-cat-hobby', name: 'Hobby Club', icon: 'sparkles', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 32 },
  { id: 'club-cat-other', name: 'Other Club', icon: 'award', groupLabel: 'Youth, Education & Professional Clubs', sortOrder: 33 },
];

let clubTablesReady = false;
let clubTablesPromise: Promise<void> | null = null;

export async function ensureClubTables(): Promise<void> {
  if (clubTablesReady) return;
  if (clubTablesPromise) return clubTablesPromise;

  clubTablesPromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppClubCategories" (
        "id" TEXT PRIMARY KEY,
        "name" TEXT NOT NULL,
        "normalizedName" TEXT NOT NULL UNIQUE,
        "icon" TEXT NOT NULL DEFAULT 'award',
        "groupLabel" TEXT NOT NULL DEFAULT 'General Clubs',
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "isVisible" INTEGER NOT NULL DEFAULT 1,
        "isActive" INTEGER NOT NULL DEFAULT 1,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "dynamicFieldsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppClubCategories"
        ADD COLUMN IF NOT EXISTS "groupLabel" TEXT NOT NULL DEFAULT 'General Clubs',
        ADD COLUMN IF NOT EXISTS "dynamicFieldsJson" JSONB NOT NULL DEFAULT '[]'::jsonb;
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppClubs" (
        "id" UUID PRIMARY KEY,
        "ownerUserId" UUID NOT NULL,
        "clubName" TEXT NOT NULL,
        "logo" TEXT,
        "coverImage" TEXT,
        "clubTypeId" TEXT REFERENCES "AppClubCategories"("id") ON DELETE SET NULL,
        "clubTypeName" TEXT NOT NULL,
        "clubTypeIcon" TEXT NOT NULL DEFAULT 'award',
        "requestedClubType" TEXT NOT NULL DEFAULT '',
        "description" TEXT NOT NULL DEFAULT '',
        "district" TEXT NOT NULL,
        "town" TEXT NOT NULL DEFAULT '',
        "city" TEXT NOT NULL DEFAULT '',
        "state" TEXT NOT NULL DEFAULT 'Tamil Nadu',
        "pinCode" TEXT NOT NULL DEFAULT '',
        "locality" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "contactPerson" TEXT NOT NULL DEFAULT '',
        "phone" TEXT NOT NULL DEFAULT '',
        "whatsapp" TEXT NOT NULL DEFAULT '',
        "email" TEXT NOT NULL DEFAULT '',
        "website" TEXT NOT NULL DEFAULT '',
        "socialLinksJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "activities" TEXT NOT NULL DEFAULT '',
        "membershipInfo" TEXT NOT NULL DEFAULT '',
        "establishedYear" TEXT NOT NULL DEFAULT '',
        "mediaJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "commonInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "typeSpecificInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "leadershipJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "meetingInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "achievementsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "activitiesListJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "contactInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "registrationStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "paymentStatus" TEXT NOT NULL DEFAULT 'PAID',
        "amountInr" INTEGER NOT NULL DEFAULT 155,
        "adminNotes" TEXT NOT NULL DEFAULT '',
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppClubs"
        ADD COLUMN IF NOT EXISTS "coverImage" TEXT,
        ADD COLUMN IF NOT EXISTS "town" TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "state" TEXT NOT NULL DEFAULT 'Tamil Nadu',
        ADD COLUMN IF NOT EXISTS "pinCode" TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "whatsapp" TEXT NOT NULL DEFAULT '',
        ADD COLUMN IF NOT EXISTS "commonInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS "typeSpecificInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS "leadershipJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS "meetingInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS "achievementsJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        ADD COLUMN IF NOT EXISTS "activitiesListJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        ADD COLUMN IF NOT EXISTS "contactInfoJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        ADD COLUMN IF NOT EXISTS "adminNotes" TEXT NOT NULL DEFAULT '';
    `);

    if (OFFICIAL_CLUB_CATEGORIES_47.length > 0) {
      const vals: string[] = [];
      const params: unknown[] = [];
      OFFICIAL_CLUB_CATEGORIES_47.forEach((cat, idx) => {
        const base = idx * 6;
        vals.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`);
        params.push(
          cat.id,
          cat.name,
          cat.name.trim().toLowerCase(),
          cat.icon,
          cat.groupLabel,
          cat.sortOrder
        );
      });
      await prisma.$executeRawUnsafe(
        `UPDATE "AppClubCategories" SET "isVisible" = 0 WHERE "normalizedName" IN (
          'family club', 'athletic club', 'athletics club', 'sports club',
          'cricket club', 'football club', 'volleyball club', 'badminton club',
          'tennis club', 'chess club', 'cycling club', 'fitness club',
          'martial arts club', 'silambam club', 'karate club', 'football academy',
          'sports academy', 'adventure club', 'love', 'friends', 'teams',
          'gaming', 'sports', 'esports', 'educational club', 'professional association'
        )`
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppClubCategories" ("id", "name", "normalizedName", "icon", "groupLabel", "sortOrder")
         VALUES ${vals.join(', ')}
         ON CONFLICT ("normalizedName") DO UPDATE SET
           "name" = EXCLUDED."name",
           "icon" = EXCLUDED."icon",
           "groupLabel" = EXCLUDED."groupLabel",
           "sortOrder" = EXCLUDED."sortOrder",
           "isVisible" = 1,
           "isActive" = 1`,
        ...params
      );
    }

    clubTablesReady = true;
  })().finally(() => {
    clubTablesPromise = null;
  });

  return clubTablesPromise;
}

function asStringRecord(val: unknown): Record<string, string> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      out[k] = String(v).trim();
    }
  }
  return out;
}

function normalizeAchievements(raw: unknown): ClubAchievementInput[] {
  if (!Array.isArray(raw)) return [];
  if (raw.length > MAX_CLUB_ACHIEVEMENTS) {
    throw new AppError(
      400,
      `You can add a maximum of ${MAX_CLUB_ACHIEVEMENTS} achievements.`,
      'MAX_ACHIEVEMENTS_EXCEEDED'
    );
  }
  return raw
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: obj.id ? String(obj.id) : randomUUID(),
        title: String(obj.title || '').trim(),
        description: String(obj.description || '').trim(),
        dateOrYear: String(obj.dateOrYear || '').trim(),
        image: obj.image ? String(obj.image).trim() : null,
      };
    })
    .filter((a) => a.title.length > 0);
}

function normalizeActivitiesList(raw: unknown): ClubActivityInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        id: obj.id ? String(obj.id) : randomUUID(),
        name: String(obj.name || '').trim(),
        category: String(obj.category || '').trim(),
        description: String(obj.description || '').trim(),
        date: String(obj.date || '').trim(),
        location: String(obj.location || '').trim(),
        status: String(obj.status || 'Completed').trim(),
        images: Array.isArray(obj.images)
          ? obj.images.map((u) => String(u).trim()).filter(Boolean)
          : [],
      };
    })
    .filter((a) => a.name.length > 0);
}

function mapClubRow(r: Record<string, unknown>): ClubRecord {
  const socialLinks = asStringRecord(r.socialLinksJson);
  const media = Array.isArray(r.mediaJson) ? (r.mediaJson as string[]) : [];
  const commonInformation =
    r.commonInfoJson && typeof r.commonInfoJson === 'object' && !Array.isArray(r.commonInfoJson)
      ? (r.commonInfoJson as Record<string, unknown>)
      : {};
  const typeSpecificInformation = asStringRecord(r.typeSpecificInfoJson);
  const leadership = asStringRecord(r.leadershipJson);
  const meetingInformation = asStringRecord(r.meetingInfoJson);
  const achievements = Array.isArray(r.achievementsJson)
    ? (r.achievementsJson as ClubAchievementInput[])
    : [];
  const activitiesList = Array.isArray(r.activitiesListJson)
    ? (r.activitiesListJson as ClubActivityInput[])
    : [];
  const contactInformation = asStringRecord(r.contactInfoJson);

  return {
    id: String(r.id),
    ownerUserId: String(r.ownerUserId),
    clubName: String(r.clubName),
    logo: r.logo ? String(r.logo) : null,
    coverImage: r.coverImage ? String(r.coverImage) : null,
    clubTypeId: r.clubTypeId ? String(r.clubTypeId) : null,
    clubTypeName: String(r.clubTypeName || 'Club'),
    clubTypeIcon: String(r.clubTypeIcon || 'award'),
    requestedClubType: String(r.requestedClubType || r.clubTypeName || ''),
    description: String(r.description || ''),
    district: String(r.district || ''),
    town: String(r.town || r.city || r.district || ''),
    city: String(r.city || r.district || ''),
    state: String(r.state || 'Tamil Nadu'),
    pinCode: String(r.pinCode || ''),
    locality: String(r.locality || ''),
    address: String(r.address || ''),
    contactPerson: String(r.contactPerson || contactInformation.contactPerson || ''),
    phone: String(r.phone || contactInformation.phone || ''),
    whatsapp: String(r.whatsapp || contactInformation.whatsapp || ''),
    email: String(r.email || contactInformation.email || ''),
    website: String(r.website || contactInformation.website || ''),
    socialLinks,
    activities: String(r.activities || ''),
    membershipInfo: String(r.membershipInfo || ''),
    establishedYear: String(r.establishedYear || ''),
    media,
    commonInformation,
    typeSpecificInformation,
    leadership,
    meetingInformation,
    achievements,
    activitiesList,
    contactInformation,
    registrationStatus: String(r.registrationStatus || 'APPROVED'),
    paymentStatus: String(r.paymentStatus || 'PAID'),
    razorpayOrderId: null,
    razorpayPaymentId: null,
    amountInr: Number(r.amountInr || 155),
    adminNotes: String(r.adminNotes || ''),
    isActive: Boolean(r.isActive ?? true),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : String(r.updatedAt),
  };
}

export async function listClubCategories(): Promise<ClubCategoryRecord[]> {
  await ensureClubTables();
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      id: string;
      name: string;
      normalizedName: string;
      icon: string;
      groupLabel: string;
      approvalStatus: string;
      isVisible: number;
      isActive: number;
      clubCount: number;
      dynamicFieldsJson: unknown;
    }>
  >(
    `SELECT c."id", c."name", c."normalizedName", c."icon", c."groupLabel", c."approvalStatus", c."isVisible", c."isActive",
            c."dynamicFieldsJson",
            COUNT(cl."id")::int AS "clubCount"
     FROM "AppClubCategories" c
     LEFT JOIN "AppClubs" cl
       ON cl."clubTypeId" = c."id"
      AND cl."isActive" = TRUE
      AND cl."registrationStatus" = 'APPROVED'
     WHERE c."isActive" = 1 AND c."isVisible" = 1
     GROUP BY c."id", c."name", c."normalizedName", c."icon", c."groupLabel", c."approvalStatus", c."isVisible", c."isActive", c."dynamicFieldsJson", c."sortOrder"
     ORDER BY c."sortOrder" ASC, c."name" ASC`
  );
  return rows.map((r) => ({
    ...r,
    dynamicFields: Array.isArray(r.dynamicFieldsJson) ? r.dynamicFieldsJson : [],
  }));
}

export async function listClubs(params?: {
  clubTypeId?: string;
  district?: string;
  search?: string;
}): Promise<ClubRecord[]> {
  await ensureClubTables();
  const whereParts: string[] = [`"isActive" = TRUE`, `"registrationStatus" = 'APPROVED'`];
  const values: unknown[] = [];

  if (params?.clubTypeId && params.clubTypeId.trim()) {
    values.push(params.clubTypeId.trim());
    whereParts.push(`("clubTypeId" = $${values.length} OR LOWER("clubTypeName") = LOWER($${values.length}))`);
  }

  if (!isAllDistrict(params?.district)) {
    const allowed = canonicalLaunchLocation(params!.district!);
    if (!allowed) return [];
    values.push(allowed);
    whereParts.push(`(LOWER("district") = LOWER($${values.length}) OR LOWER("town") = LOWER($${values.length}))`);
  } else {
    whereParts.push(
      `LOWER("district") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`
    );
  }

  if (params?.search && params.search.trim()) {
    values.push(`%${params.search.trim()}%`);
    whereParts.push(
      `("clubName" ILIKE $${values.length} OR "description" ILIKE $${values.length} OR "activities" ILIKE $${values.length} OR "clubTypeName" ILIKE $${values.length})`
    );
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppClubs" WHERE ${whereParts.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 100`,
    ...values
  );
  return rows.map(mapClubRow);
}

export async function getClubById(id: string): Promise<ClubRecord> {
  await ensureClubTables();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) {
    throw new AppError(404, 'Club not found.', 'NOT_FOUND');
  }
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppClubs" WHERE "id" = $1::uuid LIMIT 1`,
    id
  );
  if (!rows[0]) {
    throw new AppError(404, 'Club not found.', 'NOT_FOUND');
  }
  return mapClubRow(rows[0]);
}

export async function listMyClubs(userId: string): Promise<ClubRecord[]> {
  await ensureClubTables();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppClubs" WHERE "ownerUserId" = $1::uuid ORDER BY "updatedAt" DESC LIMIT 50`,
    userId
  );
  return rows.map(mapClubRow);
}

export interface UpsertClubInput {
  clubName?: string;
  logo?: string | null;
  coverImage?: string | null;
  requestedClubType?: string;
  clubType?: string;
  description?: string;
  district?: string;
  town?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  locality?: string;
  address?: string;
  contactPerson?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  activities?: string;
  membershipInfo?: string;
  establishedYear?: string;
  media?: string[];
  commonInformation?: Record<string, unknown>;
  typeSpecificInformation?: Record<string, string>;
  leadership?: Record<string, string>;
  meetingInformation?: Record<string, string>;
  achievements?: ClubAchievementInput[];
  activitiesList?: ClubActivityInput[];
  contactInformation?: Record<string, string>;
}

export async function createClubRecord(
  userId: string,
  input: UpsertClubInput
): Promise<ClubRecord> {
  await ensureClubTables();
  const rawTown = input.town || input.district || input.city || '';
  const canonicalDistrict = canonicalLaunchLocation(rawTown);
  if (!canonicalDistrict) {
    throw new AppError(
      400,
      `Clubs can only be created in: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const clubName = String(input.clubName || '').trim();
  if (!clubName) {
    throw new AppError(400, 'Club Name is required.', 'VALIDATION_ERROR');
  }
  const typeName = String(input.requestedClubType || input.clubType || '').trim() || 'Other Club';
  const achievements = normalizeAchievements(input.achievements);
  const activitiesList = normalizeActivitiesList(input.activitiesList);

  const catRows = await prisma.$queryRawUnsafe<{ id: string; name: string; icon: string }[]>(
    `SELECT "id", "name", "icon" FROM "AppClubCategories" WHERE LOWER("name") = LOWER($1) LIMIT 1`,
    typeName
  );
  const matchedCat = catRows[0];
  const id = randomUUID();

  const contactInfo = {
    contactPerson: String(input.contactPerson || input.contactInformation?.contactPerson || '').trim(),
    phone: String(input.phone || input.contactInformation?.phone || '').trim(),
    whatsapp: String(input.whatsapp || input.contactInformation?.whatsapp || '').trim(),
    email: String(input.email || input.contactInformation?.email || '').trim(),
    website: String(input.website || input.contactInformation?.website || '').trim(),
  };

  const commonInfo = {
    ...(input.commonInformation || {}),
    establishedYear: String(input.establishedYear || '').trim(),
    description: String(input.description || '').trim(),
    town: canonicalDistrict,
    state: String(input.state || 'Tamil Nadu').trim(),
    pinCode: String(input.pinCode || '').trim(),
  };

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppClubs" (
      "id", "ownerUserId", "clubName", "logo", "coverImage", "clubTypeId", "clubTypeName", "clubTypeIcon",
      "requestedClubType", "description", "district", "town", "city", "state", "pinCode", "locality", "address",
      "contactPerson", "phone", "whatsapp", "email", "website", "socialLinksJson", "activities",
      "membershipInfo", "establishedYear", "mediaJson",
      "commonInfoJson", "typeSpecificInfoJson", "leadershipJson", "meetingInfoJson",
      "achievementsJson", "activitiesListJson", "contactInfoJson",
      "registrationStatus", "paymentStatus", "amountInr"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8,
      $9, $10, $11, $12, $13, $14, $15, $16, $17,
      $18, $19, $20, $21, $22, $23::jsonb, $24,
      $25, $26, $27::jsonb,
      $28::jsonb, $29::jsonb, $30::jsonb, $31::jsonb,
      $32::jsonb, $33::jsonb, $34::jsonb,
      'APPROVED', 'PAID', 155
    ) RETURNING *`,
    id,
    userId,
    clubName,
    input.logo || null,
    input.coverImage || null,
    matchedCat?.id || null,
    matchedCat?.name || typeName,
    matchedCat?.icon || 'award',
    typeName,
    String(input.description || '').trim(),
    canonicalDistrict,
    canonicalDistrict,
    input.city?.trim() || canonicalDistrict,
    String(input.state || 'Tamil Nadu').trim(),
    String(input.pinCode || '').trim(),
    input.locality?.trim() || '',
    input.address?.trim() || '',
    contactInfo.contactPerson,
    contactInfo.phone,
    contactInfo.whatsapp,
    contactInfo.email,
    contactInfo.website,
    JSON.stringify(asStringRecord(input.socialLinks)),
    input.activities?.trim() || '',
    input.membershipInfo?.trim() || '',
    input.establishedYear?.trim() || '',
    JSON.stringify(Array.isArray(input.media) ? input.media : []),
    JSON.stringify(commonInfo),
    JSON.stringify(asStringRecord(input.typeSpecificInformation)),
    JSON.stringify(asStringRecord(input.leadership)),
    JSON.stringify(asStringRecord(input.meetingInformation)),
    JSON.stringify(achievements),
    JSON.stringify(activitiesList),
    JSON.stringify(contactInfo)
  );
  return mapClubRow(rows[0]);
}

export async function updateClubRecord(
  id: string,
  actorUserId: string,
  input: UpsertClubInput,
  isAdmin = false
): Promise<ClubRecord> {
  const existing = await getClubById(id);
  if (!isAdmin && existing.ownerUserId !== actorUserId) {
    throw new AppError(403, 'Only the club owner or an admin can edit this club.', 'FORBIDDEN');
  }

  const rawTown = input.town || input.district || input.city || existing.district;
  const canonicalDistrict = canonicalLaunchLocation(rawTown);
  if (!canonicalDistrict) {
    throw new AppError(
      400,
      `Clubs can only be in: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }

  const achievements =
    input.achievements !== undefined
      ? normalizeAchievements(input.achievements)
      : existing.achievements;
  const activitiesList =
    input.activitiesList !== undefined
      ? normalizeActivitiesList(input.activitiesList)
      : existing.activitiesList;

  const typeName =
    String(input.requestedClubType || input.clubType || existing.requestedClubType || existing.clubTypeName).trim();
  const catRows = await prisma.$queryRawUnsafe<{ id: string; name: string; icon: string }[]>(
    `SELECT "id", "name", "icon" FROM "AppClubCategories" WHERE LOWER("name") = LOWER($1) LIMIT 1`,
    typeName
  );
  const matchedCat = catRows[0];

  const clubName = input.clubName !== undefined ? input.clubName.trim() : existing.clubName;
  if (!clubName) {
    throw new AppError(400, 'Club Name cannot be empty.', 'VALIDATION_ERROR');
  }

  const contactInfo = {
    contactPerson:
      input.contactPerson !== undefined
        ? input.contactPerson.trim()
        : input.contactInformation?.contactPerson ?? existing.contactPerson,
    phone:
      input.phone !== undefined
        ? input.phone.trim()
        : input.contactInformation?.phone ?? existing.phone,
    whatsapp:
      input.whatsapp !== undefined
        ? input.whatsapp.trim()
        : input.contactInformation?.whatsapp ?? existing.whatsapp,
    email:
      input.email !== undefined
        ? input.email.trim()
        : input.contactInformation?.email ?? existing.email,
    website:
      input.website !== undefined
        ? input.website.trim()
        : input.contactInformation?.website ?? existing.website,
  };

  const mergedSocial =
    input.socialLinks !== undefined ? asStringRecord(input.socialLinks) : existing.socialLinks;
  const mergedTypeSpecific =
    input.typeSpecificInformation !== undefined
      ? asStringRecord(input.typeSpecificInformation)
      : existing.typeSpecificInformation;
  const mergedLeadership =
    input.leadership !== undefined ? asStringRecord(input.leadership) : existing.leadership;
  const mergedMeeting =
    input.meetingInformation !== undefined
      ? asStringRecord(input.meetingInformation)
      : existing.meetingInformation;

  const nextDescription =
    input.description !== undefined ? input.description.trim() : existing.description;
  const nextEstablishedYear =
    input.establishedYear !== undefined ? input.establishedYear.trim() : existing.establishedYear;
  const nextState = input.state !== undefined ? input.state.trim() : existing.state;
  const nextPinCode = input.pinCode !== undefined ? input.pinCode.trim() : existing.pinCode;

  const commonInfo = {
    ...existing.commonInformation,
    ...(input.commonInformation || {}),
    establishedYear: nextEstablishedYear,
    description: nextDescription,
    town: canonicalDistrict,
    state: nextState,
    pinCode: nextPinCode,
  };

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppClubs"
     SET "clubName" = $2,
         "logo" = $3,
         "coverImage" = $4,
         "clubTypeId" = $5,
         "clubTypeName" = $6,
         "clubTypeIcon" = $7,
         "requestedClubType" = $8,
         "description" = $9,
         "district" = $10,
         "town" = $11,
         "city" = $12,
         "state" = $13,
         "pinCode" = $14,
         "locality" = $15,
         "address" = $16,
         "contactPerson" = $17,
         "phone" = $18,
         "whatsapp" = $19,
         "email" = $20,
         "website" = $21,
         "socialLinksJson" = $22::jsonb,
         "activities" = $23,
         "membershipInfo" = $24,
         "establishedYear" = $25,
         "mediaJson" = $26::jsonb,
         "commonInfoJson" = $27::jsonb,
         "typeSpecificInfoJson" = $28::jsonb,
         "leadershipJson" = $29::jsonb,
         "meetingInfoJson" = $30::jsonb,
         "achievementsJson" = $31::jsonb,
         "activitiesListJson" = $32::jsonb,
         "contactInfoJson" = $33::jsonb,
         "updatedAt" = NOW()
     WHERE "id" = $1::uuid
     RETURNING *`,
    id,
    clubName,
    input.logo !== undefined ? input.logo : existing.logo,
    input.coverImage !== undefined ? input.coverImage : existing.coverImage,
    matchedCat?.id ?? existing.clubTypeId,
    matchedCat?.name ?? typeName,
    matchedCat?.icon ?? existing.clubTypeIcon,
    typeName,
    nextDescription,
    canonicalDistrict,
    canonicalDistrict,
    input.city !== undefined ? input.city.trim() : canonicalDistrict,
    nextState,
    nextPinCode,
    input.locality !== undefined ? input.locality.trim() : existing.locality,
    input.address !== undefined ? input.address.trim() : existing.address,
    contactInfo.contactPerson,
    contactInfo.phone,
    contactInfo.whatsapp,
    contactInfo.email,
    contactInfo.website,
    JSON.stringify(mergedSocial),
    input.activities !== undefined ? input.activities.trim() : existing.activities,
    input.membershipInfo !== undefined ? input.membershipInfo.trim() : existing.membershipInfo,
    nextEstablishedYear,
    JSON.stringify(input.media !== undefined ? input.media : existing.media),
    JSON.stringify(commonInfo),
    JSON.stringify(mergedTypeSpecific),
    JSON.stringify(mergedLeadership),
    JSON.stringify(mergedMeeting),
    JSON.stringify(achievements),
    JSON.stringify(activitiesList),
    JSON.stringify(contactInfo)
  );
  return mapClubRow(rows[0]);
}

// ─── Admin Functions ──────────────────────────────────────────────────────────

export async function adminListClubs(filters?: {
  clubType?: string;
  town?: string;
  search?: string;
  status?: string;
}): Promise<ClubRecord[]> {
  await ensureClubTables();
  const whereParts: string[] = ['1=1'];
  const values: unknown[] = [];

  if (filters?.clubType && filters.clubType.trim()) {
    values.push(filters.clubType.trim());
    whereParts.push(`("clubTypeId" = $${values.length} OR LOWER("clubTypeName") = LOWER($${values.length}))`);
  }
  if (filters?.town && !isAllDistrict(filters.town)) {
    const allowed = canonicalLaunchLocation(filters.town);
    if (allowed) {
      values.push(allowed);
      whereParts.push(`(LOWER("district") = LOWER($${values.length}) OR LOWER("town") = LOWER($${values.length}))`);
    }
  }
  if (filters?.status && filters.status.trim() && filters.status !== 'ALL') {
    values.push(filters.status.trim().toUpperCase());
    whereParts.push(`"registrationStatus" = $${values.length}`);
  }
  if (filters?.search && filters.search.trim()) {
    values.push(`%${filters.search.trim()}%`);
    whereParts.push(`("clubName" ILIKE $${values.length} OR "clubTypeName" ILIKE $${values.length} OR "contactPerson" ILIKE $${values.length})`);
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppClubs" WHERE ${whereParts.join(' AND ')} ORDER BY "updatedAt" DESC LIMIT 250`,
    ...values
  );
  return rows.map(mapClubRow);
}

export async function adminUpdateClubApproval(
  id: string,
  status: 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'PENDING_APPROVAL',
  adminNotes?: string
): Promise<ClubRecord> {
  await getClubById(id);
  const isActive = status === 'APPROVED';
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppClubs"
     SET "registrationStatus" = $2,
         "isActive" = $3,
         "adminNotes" = COALESCE($4, "adminNotes"),
         "updatedAt" = NOW()
     WHERE "id" = $1::uuid
     RETURNING *`,
    id,
    status,
    isActive,
    adminNotes ?? null
  );
  return mapClubRow(rows[0]);
}

export async function adminToggleClubActive(id: string, isActive: boolean): Promise<ClubRecord> {
  await getClubById(id);
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppClubs" SET "isActive" = $2, "updatedAt" = NOW() WHERE "id" = $1::uuid RETURNING *`,
    id,
    isActive
  );
  return mapClubRow(rows[0]);
}

export async function adminListClubTypes(): Promise<ClubCategoryRecord[]> {
  await ensureClubTables();
  const rows = await prisma.$queryRawUnsafe<
    Array<{
      id: string;
      name: string;
      normalizedName: string;
      icon: string;
      groupLabel: string;
      approvalStatus: string;
      isVisible: number;
      isActive: number;
      dynamicFieldsJson: unknown;
      activeClubCount: number;
      totalClubCount: number;
    }>
  >(
    `SELECT c."id", c."name", c."normalizedName", c."icon", c."groupLabel", c."approvalStatus",
            c."isVisible", c."isActive", c."dynamicFieldsJson",
            COUNT(cl."id") FILTER (WHERE cl."isActive" = TRUE AND cl."registrationStatus" = 'APPROVED')::int AS "activeClubCount",
            COUNT(cl."id")::int AS "totalClubCount"
     FROM "AppClubCategories" c
     LEFT JOIN "AppClubs" cl ON cl."clubTypeId" = c."id"
     GROUP BY c."id", c."name", c."normalizedName", c."icon", c."groupLabel", c."approvalStatus", c."isVisible", c."isActive", c."dynamicFieldsJson", c."sortOrder"
     ORDER BY c."sortOrder" ASC, c."name" ASC`
  );
  return rows.map((r) => ({
    ...r,
    clubCount: r.activeClubCount,
    dynamicFields: Array.isArray(r.dynamicFieldsJson) ? r.dynamicFieldsJson : [],
  }));
}

export async function adminUpdateClubType(
  id: string,
  patch: {
    name?: string;
    groupLabel?: string;
    isVisible?: number;
    isActive?: number;
    dynamicFields?: ClubCategoryRecord['dynamicFields'];
  }
) {
  await ensureClubTables();
  const existing = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppClubCategories" WHERE "id" = $1 LIMIT 1`,
    id
  );
  if (!existing[0]) {
    throw new AppError(404, 'Club type not found.', 'NOT_FOUND');
  }
  const nextName = patch.name ? patch.name.trim() : String(existing[0].name);
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `UPDATE "AppClubCategories"
     SET "name" = $2,
         "normalizedName" = $3,
         "groupLabel" = COALESCE($4, "groupLabel"),
         "isVisible" = COALESCE($5, "isVisible"),
         "isActive" = COALESCE($6, "isActive"),
         "dynamicFieldsJson" = COALESCE($7::jsonb, "dynamicFieldsJson")
     WHERE "id" = $1
     RETURNING *`,
    id,
    nextName,
    nextName.toLowerCase(),
    patch.groupLabel ?? null,
    patch.isVisible ?? null,
    patch.isActive ?? null,
    patch.dynamicFields !== undefined ? JSON.stringify(patch.dynamicFields) : null
  );
  return rows[0];
}

import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { canonicalLaunchLocation, isAllDistrict, LAUNCH_LOCATIONS } from '../config/launchLocations';

export interface ClubCategoryRecord {
  id: string;
  name: string;
  normalizedName: string;
  icon: string;
  approvalStatus: string;
  isVisible: number;
  isActive: number;
  clubCount: number;
}

export interface ClubRecord {
  id: string;
  ownerUserId: string;
  clubName: string;
  logo: string | null;
  clubTypeId: string | null;
  clubTypeName: string;
  clubTypeIcon: string;
  requestedClubType: string;
  description: string;
  district: string;
  city: string;
  locality: string;
  address: string;
  contactPerson: string;
  phone: string;
  email: string;
  website: string;
  socialLinks: Record<string, string>;
  activities: string;
  membershipInfo: string;
  establishedYear: string;
  media: string[];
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

export const DEFAULT_CLUB_CATEGORIES: Array<{ id: string; name: string; icon: string; sortOrder: number }> = [
  { id: 'club-cat-love', name: 'Love', icon: 'heart-handshake', sortOrder: 1 },
  { id: 'club-cat-friends', name: 'Friends', icon: 'users', sortOrder: 2 },
  { id: 'club-cat-teams', name: 'Teams', icon: 'users', sortOrder: 3 },
  { id: 'club-cat-gaming', name: 'Gaming', icon: 'award', sortOrder: 4 },
  { id: 'club-cat-sports', name: 'Sports', icon: 'trophy', sortOrder: 5 },
  { id: 'club-cat-esports', name: 'Esports', icon: 'trophy', sortOrder: 6 },
  { id: 'club-cat-sports-club', name: 'Sports Club', icon: 'trophy', sortOrder: 7 },
  { id: 'club-cat-youth-club', name: 'Youth Club', icon: 'users', sortOrder: 8 },
  { id: 'club-cat-cultural-club', name: 'Cultural Club', icon: 'sparkles', sortOrder: 9 },
  { id: 'club-cat-social-service', name: 'Social Service Club', icon: 'heart-handshake', sortOrder: 10 },
  { id: 'club-cat-music-club', name: 'Music Club', icon: 'sparkles', sortOrder: 11 },
  { id: 'club-cat-rotaract', name: 'Rotaract Club', icon: 'award', sortOrder: 12 },
  { id: 'club-cat-educational', name: 'Educational Club', icon: 'graduation-cap', sortOrder: 13 },
  { id: 'club-cat-professional', name: 'Professional Association', icon: 'briefcase', sortOrder: 14 },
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
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "isVisible" INTEGER NOT NULL DEFAULT 1,
        "isActive" INTEGER NOT NULL DEFAULT 1,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppClubs" (
        "id" UUID PRIMARY KEY,
        "ownerUserId" UUID NOT NULL,
        "clubName" TEXT NOT NULL,
        "logo" TEXT,
        "clubTypeId" TEXT REFERENCES "AppClubCategories"("id") ON DELETE SET NULL,
        "clubTypeName" TEXT NOT NULL,
        "clubTypeIcon" TEXT NOT NULL DEFAULT 'award',
        "requestedClubType" TEXT NOT NULL DEFAULT '',
        "description" TEXT NOT NULL DEFAULT '',
        "district" TEXT NOT NULL,
        "city" TEXT NOT NULL DEFAULT '',
        "locality" TEXT NOT NULL DEFAULT '',
        "address" TEXT NOT NULL DEFAULT '',
        "contactPerson" TEXT NOT NULL DEFAULT '',
        "phone" TEXT NOT NULL DEFAULT '',
        "email" TEXT NOT NULL DEFAULT '',
        "website" TEXT NOT NULL DEFAULT '',
        "socialLinksJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "activities" TEXT NOT NULL DEFAULT '',
        "membershipInfo" TEXT NOT NULL DEFAULT '',
        "establishedYear" TEXT NOT NULL DEFAULT '',
        "mediaJson" JSONB NOT NULL DEFAULT '[]'::jsonb,
        "registrationStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "paymentStatus" TEXT NOT NULL DEFAULT 'PAID',
        "amountInr" INTEGER NOT NULL DEFAULT 155,
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    if (DEFAULT_CLUB_CATEGORIES.length > 0) {
      const vals: string[] = [];
      const params: unknown[] = [];
      DEFAULT_CLUB_CATEGORIES.forEach((cat, idx) => {
        const base = idx * 5;
        vals.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`);
        params.push(cat.id, cat.name, cat.name.trim().toLowerCase(), cat.icon, cat.sortOrder);
      });
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppClubCategories" ("id", "name", "normalizedName", "icon", "sortOrder")
         VALUES ${vals.join(', ')}
         ON CONFLICT ("normalizedName") DO UPDATE SET "name" = EXCLUDED."name", "icon" = EXCLUDED."icon", "sortOrder" = EXCLUDED."sortOrder"`,
        ...params
      );
    }

    clubTablesReady = true;
  })().finally(() => {
    clubTablesPromise = null;
  });

  return clubTablesPromise;
}

function mapClubRow(r: Record<string, unknown>): ClubRecord {
  const socialLinks =
    r.socialLinksJson && typeof r.socialLinksJson === 'object'
      ? (r.socialLinksJson as Record<string, string>)
      : {};
  const media = Array.isArray(r.mediaJson) ? (r.mediaJson as string[]) : [];
  return {
    id: String(r.id),
    ownerUserId: String(r.ownerUserId),
    clubName: String(r.clubName),
    logo: r.logo ? String(r.logo) : null,
    clubTypeId: r.clubTypeId ? String(r.clubTypeId) : null,
    clubTypeName: String(r.clubTypeName || 'Club'),
    clubTypeIcon: String(r.clubTypeIcon || 'award'),
    requestedClubType: String(r.requestedClubType || r.clubTypeName || ''),
    description: String(r.description || ''),
    district: String(r.district || ''),
    city: String(r.city || r.district || ''),
    locality: String(r.locality || ''),
    address: String(r.address || ''),
    contactPerson: String(r.contactPerson || ''),
    phone: String(r.phone || ''),
    email: String(r.email || ''),
    website: String(r.website || ''),
    socialLinks,
    activities: String(r.activities || ''),
    membershipInfo: String(r.membershipInfo || ''),
    establishedYear: String(r.establishedYear || ''),
    media,
    registrationStatus: String(r.registrationStatus || 'APPROVED'),
    paymentStatus: String(r.paymentStatus || 'PAID'),
    razorpayOrderId: null,
    razorpayPaymentId: null,
    amountInr: Number(r.amountInr || 155),
    adminNotes: '',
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
      approvalStatus: string;
      isVisible: number;
      isActive: number;
      clubCount: number;
    }>
  >(
    `SELECT c."id", c."name", c."normalizedName", c."icon", c."approvalStatus", c."isVisible", c."isActive",
            COUNT(cl."id")::int AS "clubCount"
     FROM "AppClubCategories" c
     LEFT JOIN "AppClubs" cl
       ON cl."clubTypeId" = c."id"
      AND cl."isActive" = TRUE
      AND cl."registrationStatus" = 'APPROVED'
     WHERE c."isActive" = 1 AND c."isVisible" = 1
     GROUP BY c."id", c."name", c."normalizedName", c."icon", c."approvalStatus", c."isVisible", c."isActive", c."sortOrder"
     ORDER BY c."sortOrder" ASC, c."name" ASC`
  );
  return rows;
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
    whereParts.push(`LOWER("district") = LOWER($${values.length})`);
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

export async function createClubRecord(
  userId: string,
  input: {
    clubName: string;
    logo?: string | null;
    requestedClubType: string;
    description: string;
    district: string;
    city?: string;
    locality?: string;
    address?: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    website?: string;
    socialLinks?: Record<string, string>;
    activities?: string;
    membershipInfo?: string;
    establishedYear?: string;
    media?: string[];
  }
): Promise<ClubRecord> {
  await ensureClubTables();
  const canonicalDistrict = canonicalLaunchLocation(input.district);
  if (!canonicalDistrict) {
    throw new AppError(
      400,
      `Clubs can only be created in: ${LAUNCH_LOCATIONS.join(', ')}.`,
      'INVALID_LAUNCH_LOCATION'
    );
  }
  const typeName = input.requestedClubType.trim() || 'Youth Club';
  const catRows = await prisma.$queryRawUnsafe<{ id: string; name: string; icon: string }[]>(
    `SELECT "id", "name", "icon" FROM "AppClubCategories" WHERE LOWER("name") = LOWER($1) LIMIT 1`,
    typeName
  );
  const matchedCat = catRows[0];
  const id = randomUUID();
  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `INSERT INTO "AppClubs" (
      "id", "ownerUserId", "clubName", "logo", "clubTypeId", "clubTypeName", "clubTypeIcon",
      "requestedClubType", "description", "district", "city", "locality", "address",
      "contactPerson", "phone", "email", "website", "socialLinksJson", "activities",
      "membershipInfo", "establishedYear", "mediaJson", "registrationStatus", "paymentStatus", "amountInr"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13,
      $14, $15, $16, $17, $18::jsonb, $19,
      $20, $21, $22::jsonb, 'APPROVED', 'PAID', 155
    ) RETURNING *`,
    id,
    userId,
    input.clubName.trim(),
    input.logo || null,
    matchedCat?.id || null,
    matchedCat?.name || typeName,
    matchedCat?.icon || 'award',
    typeName,
    input.description.trim(),
    canonicalDistrict,
    input.city?.trim() || canonicalDistrict,
    input.locality?.trim() || '',
    input.address?.trim() || '',
    input.contactPerson?.trim() || '',
    input.phone?.trim() || '',
    input.email?.trim() || '',
    input.website?.trim() || '',
    JSON.stringify(input.socialLinks || {}),
    input.activities?.trim() || '',
    input.membershipInfo?.trim() || '',
    input.establishedYear?.trim() || '',
    JSON.stringify(Array.isArray(input.media) ? input.media : [])
  );
  return mapClubRow(rows[0]);
}

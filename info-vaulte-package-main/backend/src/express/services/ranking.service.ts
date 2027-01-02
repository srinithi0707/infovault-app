import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { canonicalLaunchLocation, isAllDistrict, LAUNCH_LOCATIONS } from '../config/launchLocations';
import { ensurePricingTables } from './pricing.service';

export interface Top10RankedItem {
  rank: number;
  rankingId: string;
  targetType: string;
  targetId: string;
  pricingKey: string;
  categoryKey: string;
  district: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  engagementScore: number;
  viewsCount: number;
  likesCount: number;
  reviewsCount: number;
  avgRating: number;
  activatedAt: string;
  expiresAt: string | null;
  isActive: boolean;
  suspiciousFlag: boolean;
  suspiciousReason: string;
}

let rankingReady = false;
let rankingPromise: Promise<void> | null = null;

export async function ensureRankingTables(): Promise<void> {
  if (rankingReady) return;
  if (rankingPromise) return rankingPromise;

  rankingPromise = (async () => {
    await ensurePricingTables();
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppProfileRankings"
        ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMPTZ,
        ADD COLUMN IF NOT EXISTS "engagementScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "viewsCount" INTEGER NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "likesCount" INTEGER NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "reviewsCount" INTEGER NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "avgRating" DOUBLE PRECISION NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "suspiciousFlag" BOOLEAN NOT NULL DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS "suspiciousReason" TEXT NOT NULL DEFAULT '';
    `).catch(() => {});

    await prisma.$executeRawUnsafe(`
      UPDATE "AppProfileRankings"
      SET "expiresAt" = "activatedAt" + INTERVAL '365 days'
      WHERE "expiresAt" IS NULL;
    `).catch(() => {});

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppRankingViews" (
        "id" UUID PRIMARY KEY,
        "targetType" TEXT NOT NULL,
        "targetId" TEXT NOT NULL,
        "viewerKey" TEXT NOT NULL,
        "viewDate" TEXT NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "AppRankingViews_unique_daily" UNIQUE ("targetType", "targetId", "viewerKey", "viewDate")
      );
    `);

    rankingReady = true;
  })().finally(() => {
    rankingPromise = null;
  });

  return rankingPromise;
}

export async function expireStaleRankings(): Promise<void> {
  await ensureRankingTables();
  await prisma.$executeRawUnsafe(`
    UPDATE "AppProfileRankings"
    SET "isActive" = FALSE
    WHERE "isActive" = TRUE
      AND "expiresAt" IS NOT NULL
      AND "expiresAt" <= NOW();
  `).catch(() => {});
}

export async function recalculateTargetEngagement(targetId: string): Promise<void> {
  await ensureRankingTables();
  const id = String(targetId || '').trim();
  if (!id) return;

  const rankingRows = await prisma.$queryRawUnsafe<
    { id: string; rankingSequence: bigint | number; viewsCount: number; suspiciousFlag: boolean }[]
  >(
    `SELECT "id", "rankingSequence", "viewsCount", COALESCE("suspiciousFlag", FALSE) AS "suspiciousFlag"
     FROM "AppProfileRankings" WHERE "targetId" = $1 LIMIT 1`,
    id
  ).catch(() => []);

  if (!rankingRows[0]) return;

  const likeRows = await prisma.$queryRawUnsafe<{ cnt: number }[]>(
    `SELECT COUNT(*)::int AS "cnt" FROM "AppCardLike" WHERE "cardId" = $1`,
    id
  ).catch(() => [{ cnt: 0 }]);

  const reviewRows = await prisma.$queryRawUnsafe<{ cnt: number; avg: number }[]>(
    `SELECT COUNT(*)::int AS "cnt", COALESCE(AVG("rating"), 0)::float AS "avg"
     FROM "AppProfileReview" WHERE "targetId" = $1`,
    id
  ).catch(() => [{ cnt: 0, avg: 0 }]);

  const viewsCount = Number(rankingRows[0].viewsCount || 0);
  const likesCount = Number(likeRows[0]?.cnt || 0);
  const reviewsCount = Number(reviewRows[0]?.cnt || 0);
  const avgRating = Number(reviewRows[0]?.avg || 0);
  const seq = Number(rankingRows[0].rankingSequence || 1);
  const effectiveViews = rankingRows[0].suspiciousFlag ? 0 : Math.min(viewsCount, 500);

  const priorityBonus = Math.max(0, 100 - seq * 0.05);
  const engagementScore =
    priorityBonus +
    effectiveViews * 0.5 +
    likesCount * 2.0 +
    reviewsCount * 3.0 +
    avgRating * 10.0;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppProfileRankings"
     SET "likesCount" = $2,
         "reviewsCount" = $3,
         "avgRating" = $4,
         "engagementScore" = $5
     WHERE "targetId" = $1`,
    id,
    likesCount,
    reviewsCount,
    avgRating,
    engagementScore
  ).catch(() => {});
}

export async function recordGenuineView(
  targetType: string,
  targetId: string,
  viewerKey: string
): Promise<{ recorded: boolean }> {
  await ensureRankingTables();
  const id = String(targetId || '').trim();
  const vk = String(viewerKey || '').trim().slice(0, 120);
  if (!id || !vk) return { recorded: false };

  const today = new Date().toISOString().slice(0, 10);
  const inserted = await prisma.$executeRawUnsafe(
    `INSERT INTO "AppRankingViews" ("id", "targetType", "targetId", "viewerKey", "viewDate")
     VALUES ($1::uuid, $2, $3, $4, $5)
     ON CONFLICT ("targetType", "targetId", "viewerKey", "viewDate") DO NOTHING`,
    randomUUID(),
    targetType || 'business',
    id,
    vk,
    today
  ).catch(() => 0);

  if (Number(inserted) > 0) {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppProfileRankings" SET "viewsCount" = "viewsCount" + 1 WHERE "targetId" = $1`,
      id
    ).catch(() => {});

    // Check unusual spike (> 50 views in last 1 hour)
    const spike = await prisma.$queryRawUnsafe<{ cnt: number }[]>(
      `SELECT COUNT(*)::int AS "cnt"
       FROM "AppRankingViews"
       WHERE "targetId" = $1 AND "createdAt" >= NOW() - INTERVAL '1 hour'`,
      id
    ).catch(() => [{ cnt: 0 }]);

    if ((spike[0]?.cnt ?? 0) > 50) {
      await prisma.$executeRawUnsafe(
        `UPDATE "AppProfileRankings"
         SET "suspiciousFlag" = TRUE,
             "suspiciousReason" = 'Unusual view spike (>50 views/hour)'
         WHERE "targetId" = $1`,
        id
      ).catch(() => {});
    }

    await recalculateTargetEngagement(id);
    return { recorded: true };
  }

  return { recorded: false };
}

async function resolveTargetDisplayMap(
  targetIds: string[]
): Promise<Map<string, { title: string; subtitle: string; imageUrl: string | null }>> {
  const map = new Map<string, { title: string; subtitle: string; imageUrl: string | null }>();
  const uuids = targetIds.filter((id) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  );
  if (uuids.length === 0) return map;

  const [bizRows, portRows, clubRows, eduRows, accomRows, evRows, reRows] =
    await Promise.all([
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "businessName" AS "title", COALESCE("subCategory", "businessCategory", "category") AS "sub", "profileImage" AS "img"
         FROM "BusinessProfiles" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "fullName" AS "title", COALESCE("profession", "category") AS "sub", "profileImage" AS "img"
         FROM "PortfolioProfiles" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "clubName" AS "title", "clubTypeName" AS "sub", "logo" AS "img"
         FROM "AppClubs" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "institutionName" AS "title", "institutionSubcategory" AS "sub", "logo" AS "img"
         FROM "AppEducationInstitutions" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "propertyName" AS "title", "accommodationSubcategory" AS "sub", "coverImage" AS "img"
         FROM "AppAccommodations" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "providerName" AS "title", "eventSubcategory" AS "sub", "coverImage" AS "img"
         FROM "AppEventProviders" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
      prisma.$queryRawUnsafe<{ id: string; title: string; sub: string; img: string | null }[]>(
        `SELECT "id"::text AS "id", "companyName" AS "title", "subcategory" AS "sub", "coverImage" AS "img"
         FROM "AppRealEstateConstruction" WHERE "id"::text = ANY($1::text[])`,
        uuids
      ).catch(() => []),
    ]);

  for (const list of [bizRows, portRows, clubRows, eduRows, accomRows, evRows, reRows]) {
    for (const r of list) {
      map.set(r.id, {
        title: r.title,
        subtitle: r.sub,
        imageUrl: r.img,
      });
    }
  }
  return map;
}

export async function getTop10Rankings(params?: {
  category?: string;
  subcategory?: string;
  district?: string;
}): Promise<Top10RankedItem[]> {
  await expireStaleRankings();

  const catTrim = (params?.category || '').trim();
  const subTrim = (params?.subcategory || '').trim();
  const isAllCat = !catTrim || catTrim.toUpperCase() === 'ALL';

  const isCareerCategory =
    !isAllCat &&
    (catTrim.toLowerCase() === 'career_hub' ||
      [
        'it professionals',
        'influencers & digital marketing',
        'sports players',
        'photography & video editing',
        'e-sports players',
        'students & college',
        'youtubers',
        'instagram influencers',
        'couples',
        'friends',
        'teams',
        'professionals',
        'companies',
        'family',
        'fitness persons',
        'other business profiles',
      ].includes(catTrim.toLowerCase()));

  const isBusinessCategory =
    !isAllCat &&
    ['shops', 'services', 'transport', 'emergency'].includes(catTrim.toLowerCase());

  let districtFilter: string | null = null;
  if (!isAllDistrict(params?.district)) {
    districtFilter = canonicalLaunchLocation(params!.district!);
    if (!districtFilter) return [];
  }

  // 1. Collect candidate profiles from the actual database tables
  type CandidateRow = {
    targetId: string;
    targetType: string;
    categoryKey: string;
    district: string;
    title: string;
    subtitle: string;
    imageUrl: string | null;
    createdAt: Date;
  };
  const candidates = new Map<string, CandidateRow>();

  if (isBusinessCategory) {
    const bizConds = [`"publicationStatus" = 'PUBLISHED'`, `LOWER("category") = LOWER($1)`];
    const bizParams: unknown[] = [catTrim];
    if (subTrim && subTrim.toLowerCase() !== 'all') {
      bizParams.push(subTrim);
      bizConds.push(
        `(LOWER(COALESCE("subCategory", '')) = LOWER($${bizParams.length}) OR LOWER("businessCategory") = LOWER($${bizParams.length}))`
      );
    }
    if (districtFilter) {
      bizParams.push(districtFilter);
      bizConds.push(`LOWER("district") = LOWER($${bizParams.length})`);
    } else {
      bizConds.push(
        `LOWER("district") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`
      );
    }
    const bizRows = await prisma.$queryRawUnsafe<
      {
        id: string;
        title: string;
        subtitle: string;
        district: string;
        imageUrl: string | null;
        createdAt: Date;
      }[]
    >(
      `SELECT "id"::text AS "id",
              "businessName" AS "title",
              COALESCE("subCategory", "businessCategory", "category") AS "subtitle",
              "district",
              "profileImage" AS "imageUrl",
              "createdAt"
       FROM "BusinessProfiles"
       WHERE ${bizConds.join(' AND ')}
       ORDER BY "createdAt" ASC
       LIMIT 100`,
      ...bizParams
    ).catch(() => []);

    for (const r of bizRows) {
      candidates.set(r.id, {
        targetId: r.id,
        targetType: 'business_profile',
        categoryKey: subTrim && subTrim.toLowerCase() !== 'all' ? subTrim : catTrim,
        district: r.district,
        title: r.title,
        subtitle: r.subtitle,
        imageUrl: r.imageUrl,
        createdAt: r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt),
      });
    }
  } else if (isCareerCategory) {
    const portConds = [`"publicationStatus" = 'PUBLISHED'`];
    const portParams: unknown[] = [];
    if (catTrim.toLowerCase() !== 'career_hub') {
      portParams.push(catTrim);
      portConds.push(`LOWER("category") = LOWER($${portParams.length})`);
    }
    if (districtFilter) {
      portParams.push(districtFilter);
      portConds.push(`LOWER("district") = LOWER($${portParams.length})`);
    } else {
      portConds.push(
        `LOWER("district") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')})`
      );
    }
    const portRows = await prisma.$queryRawUnsafe<
      {
        id: string;
        title: string;
        subtitle: string;
        district: string;
        imageUrl: string | null;
        createdAt: Date;
      }[]
    >(
      `SELECT "id"::text AS "id",
              "fullName" AS "title",
              COALESCE("profession", "category") AS "subtitle",
              "district",
              "profileImage" AS "imageUrl",
              "createdAt"
       FROM "PortfolioProfiles"
       WHERE ${portConds.join(' AND ')}
       ORDER BY "createdAt" ASC
       LIMIT 100`,
      ...portParams
    ).catch(() => []);

    for (const r of portRows) {
      candidates.set(r.id, {
        targetId: r.id,
        targetType: 'portfolio_profile',
        categoryKey: catTrim,
        district: r.district,
        title: r.title,
        subtitle: r.subtitle,
        imageUrl: r.imageUrl,
        createdAt: r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt),
      });
    }
  }

  // 2. Fetch active paid rankings for this scope (and merge any paid entries)
  const rankWhere: string[] = [
    `"isActive" = TRUE`,
    `("expiresAt" IS NULL OR "expiresAt" > NOW())`,
  ];
  const rankValues: unknown[] = [];
  if (!isAllCat) {
    rankValues.push(catTrim);
    const idx = rankValues.length;
    if (isBusinessCategory) {
      rankWhere.push(
        `("targetType" <> 'portfolio_profile' AND (LOWER("categoryKey") = LOWER($${idx}) OR LOWER("pricingKey") = LOWER($${idx}) OR LOWER("targetType") = LOWER($${idx})))`
      );
    } else if (catTrim.toLowerCase() === 'career_hub') {
      rankWhere.push(
        `("targetType" = 'portfolio_profile' OR LOWER("categoryKey") = 'career_hub' OR LOWER("pricingKey") LIKE 'career_%')`
      );
    } else {
      rankWhere.push(
        `(("targetType" = 'portfolio_profile' AND EXISTS (SELECT 1 FROM "PortfolioProfiles" p WHERE p."id"::text = "AppProfileRankings"."targetId" AND LOWER(p."category") = LOWER($${idx}))) OR LOWER("categoryKey") = LOWER($${idx}) OR LOWER("pricingKey") = LOWER($${idx}))`
      );
    }
  }
  if (districtFilter) {
    rankValues.push(districtFilter);
    rankWhere.push(`LOWER("district") = LOWER($${rankValues.length})`);
  } else {
    rankWhere.push(
      `(LOWER("district") IN (${LAUNCH_LOCATIONS.map((l) => `'${l.toLowerCase()}'`).join(', ')}) OR "district" = '')`
    );
  }

  const paidRows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppProfileRankings"
     WHERE ${rankWhere.join(' AND ')}
     ORDER BY "rankingSequence" ASC, "activatedAt" ASC
     LIMIT 50`,
    ...rankValues
  ).catch(() => []);

  const paidByTarget = new Map<string, Record<string, unknown>>();
  for (const r of paidRows) {
    const tid = String(r.targetId);
    if (!paidByTarget.has(tid)) paidByTarget.set(tid, r);
  }

  // Ensure any paid-ranking targets not already in candidates are resolved from DB
  const missingPaidIds = [...paidByTarget.keys()].filter((id) => !candidates.has(id));
  if (missingPaidIds.length > 0) {
    const resolvedPaid = await resolveTargetDisplayMap(missingPaidIds);
    for (const [tid, meta] of resolvedPaid.entries()) {
      const pr = paidByTarget.get(tid)!;
      candidates.set(tid, {
        targetId: tid,
        targetType: String(pr.targetType || 'business_profile'),
        categoryKey: String(pr.categoryKey || pr.pricingKey || catTrim),
        district: String(pr.district || ''),
        title: meta.title,
        subtitle: meta.subtitle,
        imageUrl: meta.imageUrl,
        createdAt: pr.activatedAt instanceof Date ? pr.activatedAt : new Date(String(pr.activatedAt || Date.now())),
      });
    }
  }

  const allIds = [...candidates.keys()];
  if (allIds.length === 0) return [];

  // 3. Batch-fetch genuine likes, reviews, and views for all candidates
  const [likeCounts, reviewStats, viewCounts] = await Promise.all([
    prisma.$queryRawUnsafe<{ cardId: string; cnt: number }[]>(
      `SELECT "cardId", COUNT(*)::int AS "cnt"
       FROM "AppCardLike"
       WHERE "cardId" = ANY($1::text[])
       GROUP BY "cardId"`,
      allIds
    ).catch(() => []),
    prisma.$queryRawUnsafe<{ targetId: string; cnt: number; avg: number }[]>(
      `SELECT "targetId", COUNT(*)::int AS "cnt", COALESCE(AVG("rating"), 0)::float AS "avg"
       FROM "AppProfileReview"
       WHERE "targetId" = ANY($1::text[])
       GROUP BY "targetId"`,
      allIds
    ).catch(() => []),
    prisma.$queryRawUnsafe<{ targetId: string; cnt: number }[]>(
      `SELECT "targetId", COUNT(*)::int AS "cnt"
       FROM "AppRankingViews"
       WHERE "targetId" = ANY($1::text[])
       GROUP BY "targetId"`,
      allIds
    ).catch(() => []),
  ]);

  const likesMap = new Map(likeCounts.map((r) => [r.cardId, Number(r.cnt || 0)]));
  const reviewsMap = new Map(
    reviewStats.map((r) => [r.targetId, { cnt: Number(r.cnt || 0), avg: Number(r.avg || 0) }])
  );
  const viewsMap = new Map(viewCounts.map((r) => [r.targetId, Number(r.cnt || 0)]));

  // 4. Score and sort deterministically (no random shuffling)
  const scored = allIds.map((id) => {
    const c = candidates.get(id)!;
    const paid = paidByTarget.get(id);
    const isPaid = Boolean(paid);
    const suspiciousFlag = Boolean(paid?.suspiciousFlag);
    const seq = Number(paid?.rankingSequence || 1);
    const likesCount = likesMap.get(id) ?? 0;
    const rev = reviewsMap.get(id) ?? { cnt: 0, avg: 0 };
    const viewsCount = viewsMap.get(id) ?? Number(paid?.viewsCount || 0);
    const effectiveViews = suspiciousFlag ? 0 : Math.min(viewsCount, 500);
    const paidBonus = isPaid ? Math.max(500, 1000 - seq * 0.5) : 0;
    const engagementScore =
      paidBonus +
      likesCount * 10 +
      rev.cnt * 15 +
      rev.avg * 20 +
      effectiveViews * 0.5;

    return {
      c,
      paid,
      likesCount,
      reviewsCount: rev.cnt,
      avgRating: rev.avg,
      viewsCount,
      engagementScore,
      suspiciousFlag,
    };
  });

  scored.sort((a, b) => {
    if (b.engagementScore !== a.engagementScore) {
      return b.engagementScore - a.engagementScore;
    }
    if (b.likesCount !== a.likesCount) return b.likesCount - a.likesCount;
    if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
    if (b.reviewsCount !== a.reviewsCount) return b.reviewsCount - a.reviewsCount;
    const timeDiff = a.c.createdAt.getTime() - b.c.createdAt.getTime();
    if (timeDiff !== 0) return timeDiff;
    return a.c.targetId.localeCompare(b.c.targetId);
  });

  return scored.slice(0, 10).map((entry, idx) => ({
    rank: idx + 1,
    rankingId: entry.paid ? String(entry.paid.id) : `dyn-${entry.c.targetId}`,
    targetType: entry.c.targetType,
    targetId: entry.c.targetId,
    pricingKey: entry.paid ? String(entry.paid.pricingKey) : entry.c.categoryKey,
    categoryKey: entry.c.categoryKey,
    district: entry.c.district,
    title: entry.c.title,
    subtitle: entry.c.subtitle,
    imageUrl: entry.c.imageUrl,
    engagementScore: entry.engagementScore,
    viewsCount: entry.viewsCount,
    likesCount: entry.likesCount,
    reviewsCount: entry.reviewsCount,
    avgRating: entry.avgRating,
    activatedAt: entry.paid?.activatedAt
      ? entry.paid.activatedAt instanceof Date
        ? entry.paid.activatedAt.toISOString()
        : String(entry.paid.activatedAt)
      : entry.c.createdAt.toISOString(),
    expiresAt: entry.paid?.expiresAt
      ? entry.paid.expiresAt instanceof Date
        ? entry.paid.expiresAt.toISOString()
        : String(entry.paid.expiresAt)
      : null,
    isActive: true,
    suspiciousFlag: entry.suspiciousFlag,
    suspiciousReason: String(entry.paid?.suspiciousReason || ''),
  }));
}

export async function adminListRankings(filters?: {
  category?: string;
  district?: string;
}): Promise<Top10RankedItem[]> {
  await expireStaleRankings();
  const whereParts: string[] = ['1=1'];
  const values: unknown[] = [];

  if (filters?.category && filters.category.trim() && filters.category.toUpperCase() !== 'ALL') {
    values.push(filters.category.trim());
    whereParts.push(`(LOWER("categoryKey") = LOWER($${values.length}) OR LOWER("pricingKey") = LOWER($${values.length}))`);
  }
  if (filters?.district && !isAllDistrict(filters.district)) {
    const allowed = canonicalLaunchLocation(filters.district);
    if (allowed) {
      values.push(allowed);
      whereParts.push(`LOWER("district") = LOWER($${values.length})`);
    }
  }

  const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
    `SELECT * FROM "AppProfileRankings"
     WHERE ${whereParts.join(' AND ')}
     ORDER BY "isActive" DESC, "engagementScore" DESC, "rankingSequence" ASC
     LIMIT 200`,
    ...values
  );

  const displayMap = await resolveTargetDisplayMap(
    rows.map((r) => String(r.targetId))
  );

  return rows.map((r, idx) => {
    const targetId = String(r.targetId);
    const meta = displayMap.get(targetId);
    return {
      rank: idx + 1,
      rankingId: String(r.id),
      targetType: String(r.targetType),
      targetId,
      pricingKey: String(r.pricingKey),
      categoryKey: String(r.categoryKey || r.pricingKey),
      district: String(r.district || ''),
      title: meta?.title || targetId,
      subtitle: meta?.subtitle || String(r.categoryKey || ''),
      imageUrl: meta?.imageUrl || null,
      engagementScore: Number(r.engagementScore || 0),
      viewsCount: Number(r.viewsCount || 0),
      likesCount: Number(r.likesCount || 0),
      reviewsCount: Number(r.reviewsCount || 0),
      avgRating: Number(r.avgRating || 0),
      activatedAt: r.activatedAt instanceof Date ? r.activatedAt.toISOString() : String(r.activatedAt),
      expiresAt: r.expiresAt ? (r.expiresAt instanceof Date ? r.expiresAt.toISOString() : String(r.expiresAt)) : null,
      isActive: Boolean(r.isActive),
      suspiciousFlag: Boolean(r.suspiciousFlag),
      suspiciousReason: String(r.suspiciousReason || ''),
    };
  });
}

export async function getProfileRank(targetId: string): Promise<{
  rank: number | null;
  categoryKey?: string;
  district?: string;
  engagementScore?: number;
}> {
  await expireStaleRankings();
  const id = String(targetId || '').trim();
  if (!id) return { rank: null };

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) return { rank: null };

  let categoryKey = '';
  let subcategory = '';
  let district = '';

  const [bizRow, portRow, rankRow] = await Promise.all([
    prisma.$queryRawUnsafe<{ category: string; subCategory: string | null; businessCategory: string; district: string }[]>(
      `SELECT "category", "subCategory", "businessCategory", "district" FROM "BusinessProfiles" WHERE "id" = $1::uuid LIMIT 1`,
      id
    ).catch(() => []),
    prisma.$queryRawUnsafe<{ category: string; district: string }[]>(
      `SELECT "category", "district" FROM "PortfolioProfiles" WHERE "id" = $1::uuid LIMIT 1`,
      id
    ).catch(() => []),
    prisma.$queryRawUnsafe<{ categoryKey: string; district: string }[]>(
      `SELECT "categoryKey", "district" FROM "AppProfileRankings" WHERE "targetId" = $1 LIMIT 1`,
      id
    ).catch(() => []),
  ]);

  if (bizRow[0]) {
    categoryKey = bizRow[0].category;
    subcategory = bizRow[0].subCategory || bizRow[0].businessCategory || '';
    district = bizRow[0].district;
  } else if (portRow[0]) {
    categoryKey = portRow[0].category;
    district = portRow[0].district;
  } else if (rankRow[0]) {
    categoryKey = rankRow[0].categoryKey;
    district = rankRow[0].district;
  } else {
    return { rank: null };
  }

  const top10 = await getTop10Rankings({
    category: categoryKey,
    subcategory: subcategory || undefined,
    district,
  });
  const match = top10.find((item) => item.targetId === id);
  if (!match) return { rank: null };

  return {
    rank: match.rank,
    categoryKey: match.categoryKey,
    district: match.district,
    engagementScore: match.engagementScore,
  };
}

export async function adminToggleRankingEligibility(
  rankingId: string,
  isActive: boolean
) {
  await ensureRankingTables();
  await prisma.$executeRawUnsafe(
    `UPDATE "AppProfileRankings" SET "isActive" = $2 WHERE "id" = $1::uuid`,
    rankingId,
    isActive
  );
  return { id: rankingId, isActive };
}

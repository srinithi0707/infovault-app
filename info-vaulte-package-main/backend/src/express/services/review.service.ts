import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { clearHomeCache } from './home.service';
import { recalculateTargetEngagement } from './ranking.service';

export interface ProfileReviewRow {
  id: string;
  targetId: string;
  targetType: string;
  userId: string;
  authorName: string;
  authorAvatar: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

let reviewTableReady = false;
let reviewTablePromise: Promise<void> | null = null;

export async function ensureReviewTable(): Promise<void> {
  if (reviewTableReady) return;
  if (reviewTablePromise) return reviewTablePromise;

  reviewTablePromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppProfileReview" (
        "id" UUID PRIMARY KEY,
        "targetId" TEXT NOT NULL,
        "targetType" TEXT NOT NULL DEFAULT 'listing',
        "userId" UUID NOT NULL,
        "authorName" TEXT NOT NULL,
        "authorAvatar" TEXT,
        "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
        "comment" TEXT NOT NULL,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "AppProfileReview_user_target_unique" UNIQUE ("userId", "targetId")
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppProfileReview_targetId_idx" ON "AppProfileReview" ("targetId");
    `);

    reviewTableReady = true;
  })().finally(() => {
    reviewTablePromise = null;
  });

  return reviewTablePromise;
}

function computeSummary(rows: ProfileReviewRow[]): ReviewSummary {
  const total = rows.length;
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  for (const r of rows) {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    dist[star] += 1;
    sum += star;
  }
  return {
    averageRating: total > 0 ? Number((sum / total).toFixed(1)) : 0,
    totalReviews: total,
    distribution: dist,
  };
}

export async function getReviewSummariesForTargets(
  targetIds: string[]
): Promise<Map<string, { averageRating: number; reviewCount: number; lastReviewAt: string | null }>> {
  const cleanIds = Array.from(new Set(targetIds.map((id) => String(id || '').trim()).filter(Boolean)));
  const map = new Map<string, { averageRating: number; reviewCount: number; lastReviewAt: string | null }>();
  if (cleanIds.length === 0) return map;

  await ensureReviewTable();
  const rows = await prisma.$queryRawUnsafe<
    Array<{ targetId: string; averageRating: number; reviewCount: number; lastReviewAt: string | null }>
  >(
    `SELECT "targetId",
            ROUND(AVG("rating")::numeric, 1)::float AS "averageRating",
            COUNT(*)::int AS "reviewCount",
            MAX("updatedAt")::text AS "lastReviewAt"
     FROM "AppProfileReview"
     WHERE "targetId" = ANY($1::text[])
     GROUP BY "targetId"`,
    cleanIds
  );

  for (const row of rows) {
    map.set(row.targetId, {
      averageRating: Number(row.averageRating || 0),
      reviewCount: Number(row.reviewCount || 0),
      lastReviewAt: row.lastReviewAt || null,
    });
  }
  return map;
}

export async function listProfileReviews(targetIdRaw: string, requesterId?: string) {
  await ensureReviewTable();
  const targetId = String(targetIdRaw || '').trim();
  if (!targetId || targetId.length > 150) {
    throw new AppError(400, 'Invalid targetId.', 'INVALID_TARGET_ID');
  }

  const rows = await prisma.$queryRawUnsafe<ProfileReviewRow[]>(
    `SELECT "id"::text AS "id",
            "targetId",
            "targetType",
            "userId"::text AS "userId",
            "authorName",
            "authorAvatar",
            "rating"::int AS "rating",
            "comment",
            "createdAt"::text AS "createdAt",
            "updatedAt"::text AS "updatedAt"
     FROM "AppProfileReview"
     WHERE "targetId" = $1
     ORDER BY "createdAt" DESC`,
    targetId
  );

  const mapped = rows.map((r) => ({
    ...r,
    isOwner: Boolean(requesterId && r.userId === requesterId),
  }));

  return {
    reviews: mapped,
    summary: computeSummary(mapped),
  };
}

export async function createProfileReview(
  userId: string,
  authorName: string,
  targetIdRaw: string,
  targetTypeRaw: string,
  rating: number,
  commentRaw: string
) {
  await ensureReviewTable();
  const targetId = String(targetIdRaw || '').trim();
  const targetType = String(targetTypeRaw || 'listing').trim().slice(0, 60) || 'listing';
  const comment = String(commentRaw || '').trim();

  if (!targetId || targetId.length > 150) {
    throw new AppError(400, 'Invalid targetId.', 'INVALID_TARGET_ID');
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError(400, 'Rating must be between 1 and 5.', 'INVALID_RATING');
  }
  if (comment.length < 3 || comment.length > 1500) {
    throw new AppError(
      400,
      'Review description must be between 3 and 1500 characters.',
      'INVALID_COMMENT'
    );
  }

  const existing = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `SELECT "id"::text AS "id" FROM "AppProfileReview" WHERE "userId" = $1::uuid AND "targetId" = $2 LIMIT 1`,
    userId,
    targetId
  );
  if (existing.length > 0) {
    throw new AppError(
      409,
      'You have already submitted a review for this profile. You can edit or delete your existing review.',
      'DUPLICATE_REVIEW'
    );
  }

  const id = crypto.randomUUID();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppProfileReview" ("id", "targetId", "targetType", "userId", "authorName", "rating", "comment")
     VALUES ($1::uuid, $2, $3, $4::uuid, $5, $6, $7)`,
    id,
    targetId,
    targetType,
    userId,
    authorName || 'InfoVault User',
    rating,
    comment
  );

  clearHomeCache();
  void recalculateTargetEngagement(targetId).catch(() => {});
  return listProfileReviews(targetId, userId);
}

export async function updateProfileReview(
  userId: string,
  reviewId: string,
  rating: number,
  commentRaw: string
) {
  await ensureReviewTable();
  const comment = String(commentRaw || '').trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError(400, 'Rating must be between 1 and 5.', 'INVALID_RATING');
  }
  if (comment.length < 3 || comment.length > 1500) {
    throw new AppError(
      400,
      'Review description must be between 3 and 1500 characters.',
      'INVALID_COMMENT'
    );
  }

  const rows = await prisma.$queryRawUnsafe<{ targetId: string }[]>(
    `UPDATE "AppProfileReview"
     SET "rating" = $1, "comment" = $2, "updatedAt" = NOW()
     WHERE "id" = $3::uuid AND "userId" = $4::uuid
     RETURNING "targetId"`,
    rating,
    comment,
    reviewId,
    userId
  );

  if (!rows[0]) {
    throw new AppError(404, 'Review not found or access denied.', 'REVIEW_NOT_FOUND');
  }

  clearHomeCache();
  return listProfileReviews(rows[0].targetId, userId);
}

export async function deleteProfileReview(userId: string, reviewId: string) {
  await ensureReviewTable();
  const rows = await prisma.$queryRawUnsafe<{ targetId: string }[]>(
    `DELETE FROM "AppProfileReview"
     WHERE "id" = $1::uuid AND "userId" = $2::uuid
     RETURNING "targetId"`,
    reviewId,
    userId
  );

  if (!rows[0]) {
    throw new AppError(404, 'Review not found or access denied.', 'REVIEW_NOT_FOUND');
  }

  clearHomeCache();
  return listProfileReviews(rows[0].targetId, userId);
}

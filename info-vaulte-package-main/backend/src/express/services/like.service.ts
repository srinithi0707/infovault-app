import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recalculateTargetEngagement } from './ranking.service';

let likeTablePromise: Promise<void> | null = null;
let likeTableReady = false;

export async function ensureLikeTable(): Promise<void> {
  if (likeTableReady) return;
  if (likeTablePromise) return likeTablePromise;

  likeTablePromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppCardLike" (
        "id" UUID PRIMARY KEY,
        "userId" UUID NOT NULL,
        "cardId" TEXT NOT NULL,
        "cardType" TEXT NOT NULL DEFAULT 'listing',
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "AppCardLike_user_card_unique" UNIQUE ("userId", "cardId")
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppCardLike_cardId_idx" ON "AppCardLike" ("cardId");
    `);

    likeTableReady = true;
  })().finally(() => {
    likeTablePromise = null;
  });

  return likeTablePromise;
}

export async function registerCardLike(
  userId: string,
  cardIdRaw: string,
  cardTypeRaw = 'listing'
) {
  await ensureLikeTable();
  const cardId = String(cardIdRaw || '').trim();
  const cardType = String(cardTypeRaw || 'listing').trim().slice(0, 60) || 'listing';

  if (!cardId || cardId.length > 150) {
    throw new AppError(400, 'Invalid cardId.', 'INVALID_CARD_ID');
  }

  const inserted = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `INSERT INTO "AppCardLike" ("id", "userId", "cardId", "cardType")
     VALUES ($1::uuid, $2::uuid, $3, $4)
     ON CONFLICT ("userId", "cardId") DO NOTHING
     RETURNING "id"::text AS "id"`,
    crypto.randomUUID(),
    userId,
    cardId,
    cardType
  );

  const countRows = await prisma.$queryRawUnsafe<{ total: number }[]>(
    `SELECT COUNT(*)::int AS "total" FROM "AppCardLike" WHERE "cardId" = $1`,
    cardId
  );

  void recalculateTargetEngagement(cardId).catch(() => {});

  return {
    cardId,
    cardType,
    likeCount: countRows[0]?.total ?? 0,
    liked: true,
    alreadyLiked: inserted.length === 0,
  };
}

export async function toggleCardLike(
  userId: string,
  cardIdRaw: string,
  cardTypeRaw = 'listing'
) {
  await ensureLikeTable();
  const cardId = String(cardIdRaw || '').trim();
  const cardType = String(cardTypeRaw || 'listing').trim().slice(0, 60) || 'listing';

  if (!cardId || cardId.length > 150) {
    throw new AppError(400, 'Invalid cardId.', 'INVALID_CARD_ID');
  }

  const deleted = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `DELETE FROM "AppCardLike"
     WHERE "userId" = $1::uuid AND "cardId" = $2
     RETURNING "id"::text AS "id"`,
    userId,
    cardId
  );

  let liked = false;
  if (deleted.length === 0) {
    await prisma.$queryRawUnsafe<{ id: string }[]>(
      `INSERT INTO "AppCardLike" ("id", "userId", "cardId", "cardType")
       VALUES ($1::uuid, $2::uuid, $3, $4)
       ON CONFLICT ("userId", "cardId") DO NOTHING
       RETURNING "id"::text AS "id"`,
      crypto.randomUUID(),
      userId,
      cardId,
      cardType
    );
    liked = true;
  }

  const countRows = await prisma.$queryRawUnsafe<{ total: number }[]>(
    `SELECT COUNT(*)::int AS "total" FROM "AppCardLike" WHERE "cardId" = $1`,
    cardId
  );

  void recalculateTargetEngagement(cardId).catch(() => {});

  return {
    cardId,
    cardType,
    likeCount: countRows[0]?.total ?? 0,
    liked,
    alreadyLiked: false,
  };
}

export async function getCardLikeCounts(cardIdsRaw: string[], userId?: string) {
  await ensureLikeTable();
  const cardIds = Array.from(
    new Set(
      (cardIdsRaw || [])
        .map((id) => String(id || '').trim())
        .filter((id) => id.length > 0 && id.length <= 150)
    )
  ).slice(0, 120);

  const counts: Record<string, number> = {};
  const likedByMe: Record<string, boolean> = {};
  for (const id of cardIds) {
    counts[id] = 0;
    likedByMe[id] = false;
  }

  if (cardIds.length === 0) {
    return { counts, likedByMe };
  }

  const countRows = await prisma.$queryRawUnsafe<{ cardId: string; total: number }[]>(
    `SELECT "cardId", COUNT(*)::int AS "total"
     FROM "AppCardLike"
     WHERE "cardId" = ANY($1::text[])
     GROUP BY "cardId"`,
    cardIds
  );

  for (const row of countRows) {
    counts[row.cardId] = Number(row.total || 0);
  }

  if (userId) {
    const myRows = await prisma.$queryRawUnsafe<{ cardId: string }[]>(
      `SELECT "cardId"
       FROM "AppCardLike"
       WHERE "userId" = $1::uuid AND "cardId" = ANY($2::text[])`,
      userId,
      cardIds
    );
    for (const row of myRows) {
      likedByMe[row.cardId] = true;
    }
  }

  return { counts, likedByMe };
}

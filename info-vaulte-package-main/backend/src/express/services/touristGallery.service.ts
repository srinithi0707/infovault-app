import crypto from 'crypto';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';
import { computeExpectedSignature, ensurePricingTables } from './pricing.service';

let galleryTablesReady = false;
let galleryTablesPromise: Promise<void> | null = null;

export async function ensureTouristGalleryTables(): Promise<void> {
  if (galleryTablesReady) return;
  if (galleryTablesPromise) return galleryTablesPromise;

  galleryTablesPromise = (async () => {
    await ensurePricingTables();
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppTouristGalleryPhoto" (
        "id" UUID PRIMARY KEY,
        "placeId" TEXT NOT NULL,
        "placeName" TEXT NOT NULL,
        "locationName" TEXT NOT NULL,
        "uploaderId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
        "uploaderName" TEXT NOT NULL,
        "description" TEXT,
        "previewUrl" TEXT NOT NULL,
        "fullImageUrl" TEXT NOT NULL,
        "priceInr" INTEGER NOT NULL DEFAULT 10 CHECK ("priceInr" >= 1),
        "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
        "purchaseCount" INTEGER NOT NULL DEFAULT 0,
        "totalEarningsPaise" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppTouristGalleryPhoto_place_idx" ON "AppTouristGalleryPhoto"("placeId", "approvalStatus", "createdAt" DESC);
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppTouristGalleryPhoto_uploader_idx" ON "AppTouristGalleryPhoto"("uploaderId", "createdAt" DESC);
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppTouristPhotoPurchase" (
        "id" UUID PRIMARY KEY,
        "photoId" UUID NOT NULL REFERENCES "AppTouristGalleryPhoto"("id") ON DELETE CASCADE,
        "buyerId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
        "paymentTransactionId" UUID,
        "razorpayOrderId" TEXT UNIQUE NOT NULL,
        "razorpayPaymentId" TEXT,
        "amountInr" INTEGER NOT NULL,
        "amountPaise" INTEGER NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "unlocked" BOOLEAN NOT NULL DEFAULT FALSE,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppTouristPhotoPurchase_buyer_photo_idx" ON "AppTouristPhotoPurchase"("buyerId", "photoId", "unlocked");
    `);
    galleryTablesReady = true;
  })().finally(() => {
    galleryTablesPromise = null;
  });

  return galleryTablesPromise;
}

export async function uploadTouristGalleryPhoto(
  uploaderId: string,
  uploaderName: string,
  input: {
    placeId: string;
    placeName: string;
    locationName: string;
    description?: string | null;
    previewUrl: string;
    fullImageUrl: string;
  }
) {
  await ensureTouristGalleryTables();
  const id = crypto.randomUUID();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppTouristGalleryPhoto" (
      "id", "placeId", "placeName", "locationName", "uploaderId", "uploaderName",
      "description", "previewUrl", "fullImageUrl", "priceInr", "approvalStatus"
    ) VALUES (
      $1::uuid, $2, $3, $4, $5::uuid, $6,
      $7, $8, $9, 10, 'APPROVED'
    )`,
    id,
    input.placeId.trim(),
    input.placeName.trim(),
    input.locationName.trim(),
    uploaderId,
    uploaderName.trim(),
    input.description?.trim() || null,
    input.previewUrl.trim(),
    input.fullImageUrl.trim()
  );

  await recordAccountHistory(
    uploaderId,
    'TOURIST_PHOTO_UPLOADED',
    `Uploaded paid gallery photo for ${input.placeName} (${input.locationName})`
  ).catch(() => {});

  return {
    id,
    placeId: input.placeId.trim(),
    placeName: input.placeName.trim(),
    locationName: input.locationName.trim(),
    uploaderId,
    uploaderName: uploaderName.trim(),
    description: input.description?.trim() || null,
    previewUrl: input.previewUrl.trim(),
    fullImageUrl: input.fullImageUrl.trim(),
    priceInr: 10,
    approvalStatus: 'APPROVED',
    purchaseCount: 0,
    totalEarningsPaise: 0,
    isUnlocked: true,
  };
}

export async function listPlaceGalleryPhotos(placeId: string, viewerUserId?: string) {
  await ensureTouristGalleryTables();
  const photos = await prisma.$queryRawUnsafe<
    {
      id: string;
      placeId: string;
      placeName: string;
      locationName: string;
      uploaderId: string;
      uploaderName: string;
      description: string | null;
      previewUrl: string;
      fullImageUrl: string;
      priceInr: number;
      approvalStatus: string;
      purchaseCount: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "placeId", "placeName", "locationName", "uploaderId"::text, "uploaderName",
            "description", "previewUrl", "fullImageUrl", "priceInr", "approvalStatus", "purchaseCount", "createdAt"
     FROM "AppTouristGalleryPhoto"
     WHERE "placeId" = $1 AND "approvalStatus" = 'APPROVED'
     ORDER BY "createdAt" DESC`,
    placeId
  );

  const unlockedSet = new Set<string>();
  if (viewerUserId) {
    const purchases = await prisma.$queryRawUnsafe<{ photoId: string }[]>(
      `SELECT "photoId"::text FROM "AppTouristPhotoPurchase"
       WHERE "buyerId" = $1::uuid AND "unlocked" = TRUE AND "status" = 'SUCCESS'`,
      viewerUserId
    );
    for (const p of purchases) unlockedSet.add(p.photoId);
  }

  return photos.map((p) => {
    const isOwner = Boolean(viewerUserId && viewerUserId === p.uploaderId);
    const isUnlocked = isOwner || unlockedSet.has(p.id);
    return {
      id: p.id,
      placeId: p.placeId,
      placeName: p.placeName,
      locationName: p.locationName,
      uploaderId: p.uploaderId,
      uploaderName: p.uploaderName,
      description: p.description,
      previewUrl: p.previewUrl,
      // NEVER expose full-resolution URL before successful payment
      fullImageUrl: isUnlocked ? p.fullImageUrl : null,
      priceInr: p.priceInr,
      purchaseCount: p.purchaseCount,
      isUnlocked,
      isOwner,
      createdAt: p.createdAt,
    };
  });
}

export async function createTouristPhotoOrder(photoId: string, buyerId: string) {
  await ensureTouristGalleryTables();
  const rows = await prisma.$queryRawUnsafe<
    { id: string; placeName: string; priceInr: number; approvalStatus: string; fullImageUrl: string; uploaderId: string }[]
  >(
    `SELECT "id"::text, "placeName", "priceInr", "approvalStatus", "fullImageUrl", "uploaderId"::text
     FROM "AppTouristGalleryPhoto" WHERE "id" = $1::uuid LIMIT 1`,
    photoId
  );
  const photo = rows[0];
  if (!photo || photo.approvalStatus !== 'APPROVED') {
    throw new AppError(404, 'Photo not found or unavailable.', 'NOT_FOUND');
  }

  const already = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `SELECT "id"::text FROM "AppTouristPhotoPurchase"
     WHERE "photoId" = $1::uuid AND "buyerId" = $2::uuid AND "unlocked" = TRUE AND "status" = 'SUCCESS' LIMIT 1`,
    photoId,
    buyerId
  );
  if (already[0]) {
    throw new AppError(409, 'You have already purchased and unlocked this photo.', 'ALREADY_PURCHASED');
  }

  const amountInr = photo.priceInr || 10;
  const amountPaise = amountInr * 100;
  const keyId = ENV.RAZORPAY_KEY_ID || '';
  const keySecret = ENV.RAZORPAY_KEY_SECRET || '';
  const hasLive = Boolean(keyId && keySecret);
  const razorpayOrderId = `order_tp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const mode = hasLive ? (keyId.startsWith('rzp_live_') ? 'live' : 'test') : 'sandbox';

  if (!hasLive && ENV.NODE_ENV === 'production') {
    throw new AppError(503, 'Razorpay credentials are not configured yet.', 'PAYMENT_GATEWAY_DISABLED');
  }

  const txId = crypto.randomUUID();
  const purchaseId = crypto.randomUUID();
  const receiptNumber = `TPH-${Date.now().toString().slice(-8)}`;

  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppPaymentTransaction" (
      "id", "userId", "pricingKey", "categoryLabel", "targetType", "targetId",
      "amountInr", "amountPaise", "baseAmountPaise", "platformFeePaise", "taxPaise",
      "currency", "provider", "mode", "paymentMethod", "receiptNumber",
      "razorpayOrderId", "status", "verified", "metadataJson"
    ) VALUES (
      $1::uuid, $2::uuid, 'tourist_photo_10', $3, 'tourist_photo', $4,
      $5, $6, $6, 0, 0,
      'INR', 'razorpay', $7, 'razorpay', $8,
      $9, 'PENDING', FALSE, $10::jsonb
    )`,
    txId,
    buyerId,
    `Tourist Photo: ${photo.placeName}`,
    photoId,
    amountInr,
    amountPaise,
    mode,
    receiptNumber,
    razorpayOrderId,
    JSON.stringify({ photoId })
  );

  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppTouristPhotoPurchase" (
      "id", "photoId", "buyerId", "paymentTransactionId", "razorpayOrderId",
      "amountInr", "amountPaise", "status", "unlocked"
    ) VALUES (
      $1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, $6, $7, 'PENDING', FALSE
    )`,
    purchaseId,
    photoId,
    buyerId,
    txId,
    razorpayOrderId,
    amountInr,
    amountPaise
  );

  return {
    purchaseId,
    transactionId: txId,
    orderId: razorpayOrderId,
    amountInr,
    amountPaise,
    currency: 'INR',
    mode,
    razorpayKeyId: keyId || undefined,
  };
}

export async function verifyTouristPhotoPurchase(
  photoId: string,
  buyerId: string,
  input: { orderId: string; paymentId: string; signature?: string }
) {
  await ensureTouristGalleryTables();
  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      photoId: string;
      buyerId: string;
      paymentTransactionId: string | null;
      amountInr: number;
      amountPaise: number;
      status: string;
      unlocked: boolean;
    }[]
  >(
    `SELECT "id"::text, "photoId"::text, "buyerId"::text, "paymentTransactionId"::text,
            "amountInr", "amountPaise", "status", "unlocked"
     FROM "AppTouristPhotoPurchase"
     WHERE "razorpayOrderId" = $1 AND "photoId" = $2::uuid LIMIT 1`,
    input.orderId,
    photoId
  );

  const purchase = rows[0];
  if (!purchase) throw new AppError(404, 'Photo purchase order not found.', 'ORDER_NOT_FOUND');
  if (purchase.buyerId !== buyerId) throw new AppError(403, 'Unauthorized.', 'FORBIDDEN');

  const photoRows = await prisma.$queryRawUnsafe<{ fullImageUrl: string; placeName: string }[]>(
    `SELECT "fullImageUrl", "placeName" FROM "AppTouristGalleryPhoto" WHERE "id" = $1::uuid LIMIT 1`,
    photoId
  );
  if (!photoRows[0]) throw new AppError(404, 'Photo not found.', 'NOT_FOUND');

  if (purchase.unlocked && purchase.status === 'SUCCESS') {
    return {
      verified: true,
      unlocked: true,
      photoId,
      fullImageUrl: photoRows[0].fullImageUrl,
    };
  }

  const keySecret = ENV.RAZORPAY_KEY_SECRET || '';
  const hasLive = Boolean(ENV.RAZORPAY_KEY_ID && keySecret);
  if (hasLive) {
    const expected = computeExpectedSignature(input.orderId, input.paymentId, keySecret);
    const sig = input.signature || '';
    const valid =
      sig.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    if (!valid) {
      await prisma.$executeRawUnsafe(
        `UPDATE "AppTouristPhotoPurchase" SET "status" = 'FAILED', "unlocked" = FALSE, "updatedAt" = NOW() WHERE "id" = $1::uuid`,
        purchase.id
      );
      throw new AppError(400, 'Payment signature verification failed.', 'INVALID_SIGNATURE');
    }
  } else if (ENV.NODE_ENV === 'production') {
    throw new AppError(503, 'Razorpay credentials not configured.', 'PAYMENT_GATEWAY_DISABLED');
  }

  await prisma.$executeRawUnsafe(
    `UPDATE "AppTouristPhotoPurchase"
     SET "status" = 'SUCCESS', "unlocked" = TRUE, "razorpayPaymentId" = $2, "updatedAt" = NOW()
     WHERE "id" = $1::uuid`,
    purchase.id,
    input.paymentId
  );

  if (purchase.paymentTransactionId) {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppPaymentTransaction"
       SET "status" = 'SUCCESS', "verified" = TRUE, "razorpayPaymentId" = $2, "razorpaySignature" = $3, "updatedAt" = NOW()
       WHERE "id" = $1::uuid`,
      purchase.paymentTransactionId,
      input.paymentId,
      input.signature || 'verified_test_mode'
    );
  }

  await prisma.$executeRawUnsafe(
    `UPDATE "AppTouristGalleryPhoto"
     SET "purchaseCount" = "purchaseCount" + 1,
         "totalEarningsPaise" = "totalEarningsPaise" + $2,
         "updatedAt" = NOW()
     WHERE "id" = $1::uuid`,
    photoId,
    purchase.amountPaise
  );

  await recordAccountHistory(
    buyerId,
    'TOURIST_PHOTO_PURCHASED',
    `Unlocked full-resolution photo for ${photoRows[0].placeName} (₹${purchase.amountInr})`
  ).catch(() => {});

  return {
    verified: true,
    unlocked: true,
    photoId,
    fullImageUrl: photoRows[0].fullImageUrl,
  };
}

export async function failTouristPhotoPurchase(
  photoId: string,
  buyerId: string,
  input: { orderId: string; status?: 'FAILED' | 'CANCELLED' }
) {
  await ensureTouristGalleryTables();
  const nextStatus = input.status === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
  await prisma.$executeRawUnsafe(
    `UPDATE "AppTouristPhotoPurchase"
     SET "status" = $3, "unlocked" = FALSE, "updatedAt" = NOW()
     WHERE "razorpayOrderId" = $1 AND "photoId" = $2::uuid AND "buyerId" = $4::uuid AND "unlocked" = FALSE`,
    input.orderId,
    photoId,
    nextStatus,
    buyerId
  );
  return { updated: true, unlocked: false, status: nextStatus };
}

export async function listMyPhotoPurchases(buyerId: string) {
  await ensureTouristGalleryTables();
  return prisma.$queryRawUnsafe<
    {
      purchaseId: string;
      photoId: string;
      placeId: string;
      placeName: string;
      locationName: string;
      uploaderName: string;
      description: string | null;
      previewUrl: string;
      fullImageUrl: string;
      amountInr: number;
      razorpayPaymentId: string | null;
      purchasedAt: string;
    }[]
  >(
    `SELECT p."id"::text AS "purchaseId", g."id"::text AS "photoId", g."placeId", g."placeName", g."locationName",
            g."uploaderName", g."description", g."previewUrl", g."fullImageUrl",
            p."amountInr", p."razorpayPaymentId", p."updatedAt" AS "purchasedAt"
     FROM "AppTouristPhotoPurchase" p
     JOIN "AppTouristGalleryPhoto" g ON g."id" = p."photoId"
     WHERE p."buyerId" = $1::uuid AND p."unlocked" = TRUE AND p."status" = 'SUCCESS'
     ORDER BY p."updatedAt" DESC`,
    buyerId
  );
}

export async function listMyUploadedPhotos(uploaderId: string) {
  await ensureTouristGalleryTables();
  const photos = await prisma.$queryRawUnsafe<
    {
      id: string;
      placeId: string;
      placeName: string;
      locationName: string;
      description: string | null;
      previewUrl: string;
      fullImageUrl: string;
      priceInr: number;
      approvalStatus: string;
      purchaseCount: number;
      totalEarningsPaise: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "placeId", "placeName", "locationName", "description", "previewUrl", "fullImageUrl",
            "priceInr", "approvalStatus", "purchaseCount", "totalEarningsPaise", "createdAt"
     FROM "AppTouristGalleryPhoto"
     WHERE "uploaderId" = $1::uuid
     ORDER BY "createdAt" DESC`,
    uploaderId
  );
  const totalEarningsPaise = photos.reduce((s, p) => s + Number(p.totalEarningsPaise || 0), 0);
  return {
    photos,
    totalEarningsPaise,
    totalEarningsInr: Number((totalEarningsPaise / 100).toFixed(2)),
    payoutNote: 'Tracked creator earnings (bank payouts require separate payout configuration).',
  };
}

export async function adminListAllGalleryPhotos() {
  await ensureTouristGalleryTables();
  return prisma.$queryRawUnsafe<
    {
      id: string;
      placeId: string;
      placeName: string;
      locationName: string;
      uploaderName: string;
      description: string | null;
      previewUrl: string;
      priceInr: number;
      approvalStatus: string;
      purchaseCount: number;
      totalEarningsPaise: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "placeId", "placeName", "locationName", "uploaderName", "description",
            "previewUrl", "priceInr", "approvalStatus", "purchaseCount", "totalEarningsPaise", "createdAt"
     FROM "AppTouristGalleryPhoto"
     ORDER BY "createdAt" DESC
     LIMIT 100`
  );
}

export async function adminModerateGalleryPhoto(
  photoId: string,
  input: { approvalStatus?: 'APPROVED' | 'REJECTED'; priceInr?: number }
) {
  await ensureTouristGalleryTables();
  if (input.approvalStatus) {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppTouristGalleryPhoto" SET "approvalStatus" = $2, "updatedAt" = NOW() WHERE "id" = $1::uuid`,
      photoId,
      input.approvalStatus
    );
  }
  if (typeof input.priceInr === 'number' && input.priceInr >= 1) {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppTouristGalleryPhoto" SET "priceInr" = $2, "updatedAt" = NOW() WHERE "id" = $1::uuid`,
      photoId,
      Math.round(input.priceInr)
    );
  }
  return { updated: true };
}

export async function adminDeleteGalleryPhoto(photoId: string) {
  await ensureTouristGalleryTables();
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AppTouristGalleryPhoto" WHERE "id" = $1::uuid`,
    photoId
  );
  return { deleted: true };
}

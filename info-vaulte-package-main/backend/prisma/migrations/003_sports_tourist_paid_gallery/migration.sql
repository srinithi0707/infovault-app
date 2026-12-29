-- Tourist Location Customization + ₹10 Paid Photo Gallery & Purchases

CREATE TABLE IF NOT EXISTS "AppTouristLocation" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "coverImage" TEXT NOT NULL,
  "shortDescription" TEXT NOT NULL,
  "updatedByUserId" UUID,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

CREATE INDEX IF NOT EXISTS "AppTouristGalleryPhoto_place_idx" ON "AppTouristGalleryPhoto"("placeId", "approvalStatus", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "AppTouristGalleryPhoto_uploader_idx" ON "AppTouristGalleryPhoto"("uploaderId", "createdAt" DESC);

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

CREATE INDEX IF NOT EXISTS "AppTouristPhotoPurchase_buyer_photo_idx" ON "AppTouristPhotoPurchase"("buyerId", "photoId", "unlocked");

-- Migration: 001_shop_elite_membership

CREATE TABLE IF NOT EXISTS "Membership" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "maxMediaUploads" INTEGER,
  "isElite" BOOLEAN NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT 1,
  "duration" INTEGER NOT NULL DEFAULT 365,
  "features" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "Shop" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ownerId" TEXT NOT NULL,
  "shopName" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "logoUrl" TEXT NOT NULL,
  "phoneNumber" TEXT,
  "whatsappNumber" TEXT,
  "address" TEXT,
  "district" TEXT,
  "city" TEXT,
  "area" TEXT,
  "mapUrl" TEXT,
  "membershipId" TEXT,
  "membershipStatus" TEXT NOT NULL DEFAULT 'active',
  "moderationStatus" TEXT NOT NULL DEFAULT 'Approved',
  "isPublished" BOOLEAN NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("membershipId") REFERENCES "Membership" ("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "ShopSocialLink" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "shopId" TEXT NOT NULL,
  "platform" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "isVisible" BOOLEAN NOT NULL DEFAULT 1,
  FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "ShopMedia" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "shopId" TEXT NOT NULL,
  "mediaUrl" TEXT NOT NULL,
  "mediaType" TEXT NOT NULL,
  "caption" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE
);

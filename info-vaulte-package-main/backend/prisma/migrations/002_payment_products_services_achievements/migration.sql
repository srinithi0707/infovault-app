-- Safe additive migration for Payment Breakdown, Platform Fee, Products, Services, and Achievements

CREATE TABLE IF NOT EXISTS "AppPlatformConfig" (
  "key" TEXT PRIMARY KEY,
  "platformFeePaise" INTEGER NOT NULL DEFAULT 250,
  "platformFeeEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "taxRateBps" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO "AppPlatformConfig" ("key", "platformFeePaise", "platformFeeEnabled", "taxRateBps")
VALUES ('default', 250, FALSE, 0)
ON CONFLICT ("key") DO NOTHING;

CREATE TABLE IF NOT EXISTS "AppBusinessProducts" (
  "id" UUID PRIMARY KEY,
  "businessProfileId" UUID NOT NULL REFERENCES "BusinessProfiles"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "pricePaise" INTEGER NOT NULL CHECK ("pricePaise" >= 0),
  "imageUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "AppBusinessProducts_biz_sort_idx" ON "AppBusinessProducts"("businessProfileId", "sortOrder");
CREATE INDEX IF NOT EXISTS "AppBusinessProducts_user_idx" ON "AppBusinessProducts"("userId");

CREATE TABLE IF NOT EXISTS "AppBusinessServices" (
  "id" UUID PRIMARY KEY,
  "businessProfileId" UUID NOT NULL REFERENCES "BusinessProfiles"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "pricePaise" INTEGER NOT NULL CHECK ("pricePaise" >= 0),
  "isStartingPrice" BOOLEAN NOT NULL DEFAULT FALSE,
  "imageUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "AppBusinessServices_biz_sort_idx" ON "AppBusinessServices"("businessProfileId", "sortOrder");
CREATE INDEX IF NOT EXISTS "AppBusinessServices_user_idx" ON "AppBusinessServices"("userId");

CREATE TABLE IF NOT EXISTS "AppCareerAchievements" (
  "id" UUID PRIMARY KEY,
  "portfolioProfileId" UUID NOT NULL REFERENCES "PortfolioProfiles"("id") ON DELETE CASCADE,
  "userId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "imageUrl" TEXT,
  "achievedDate" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "AppCareerAchievements_port_sort_idx" ON "AppCareerAchievements"("portfolioProfileId", "sortOrder");
CREATE INDEX IF NOT EXISTS "AppCareerAchievements_user_idx" ON "AppCareerAchievements"("userId");

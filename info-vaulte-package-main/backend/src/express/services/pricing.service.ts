import crypto from 'crypto';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { getAdminCatalogCounts } from './catalogItems.service';
import { recordAccountHistory } from './history.service';
import { clearHomeCache } from './home.service';
import { fetchWithRetry } from '../utils/resilientFetch';

export type PricingMode = 'normal' | 'ranking_total' | 'ranking_upgrade';

export interface CategoryPriceSeed {
  key: string;
  label: string;
  groupName: 'business' | 'career_hub' | 'poster_package';
  priceInr: number;
  rankingTotalInr?: number | null;
  rankingUpgradeInr?: number | null;
  creditsGranted: number;
  description: string;
  sortOrder: number;
}

export const DEFAULT_CATEGORY_PRICES: CategoryPriceSeed[] = [
  {
    key: 'shops',
    label: 'Shop Profile Creation',
    groupName: 'business',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Shop business profile in InfoVault.',
    sortOrder: 1,
  },
  {
    key: 'services',
    label: 'Service Profile Creation',
    groupName: 'business',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Service business profile in InfoVault.',
    sortOrder: 2,
  },
  {
    key: 'clubs',
    label: 'Clubs Profile Creation',
    groupName: 'business',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Club profile in UPM App.',
    sortOrder: 3,
  },
  {
    key: 'events',
    label: 'Events & Functions Profile Creation',
    groupName: 'business',
    priceInr: 205,
    rankingTotalInr: 305,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish an Events & Functions profile.',
    sortOrder: 4,
  },
  {
    key: 'education',
    label: 'Education Profile Creation',
    groupName: 'business',
    priceInr: 195,
    rankingTotalInr: 255,
    rankingUpgradeInr: 60,
    creditsGranted: 0,
    description: 'Publish an Education & Institutions profile.',
    sortOrder: 5,
  },
  {
    key: 'real_estate',
    label: 'Real Estate & Construction Profile Creation',
    groupName: 'business',
    priceInr: 205,
    rankingTotalInr: 305,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Real Estate & Construction profile.',
    sortOrder: 6,
  },
  {
    key: 'rooms',
    label: 'Rooms & Hotels Profile Creation',
    groupName: 'business',
    priceInr: 295,
    rankingTotalInr: 555,
    rankingUpgradeInr: 260,
    creditsGranted: 0,
    description: 'Publish a Rooms, Hotels & Accommodation profile.',
    sortOrder: 7,
  },
  {
    key: 'two_wheeler_transport',
    label: 'Two-Wheeler Transport Profile Creation',
    groupName: 'business',
    priceInr: 195,
    rankingTotalInr: 255,
    rankingUpgradeInr: 60,
    creditsGranted: 0,
    description: 'Publish a Two-Wheeler Transport profile.',
    sortOrder: 8,
  },
  {
    key: 'tourist_bus',
    label: 'Transport & Travels Profile Creation',
    groupName: 'business',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Transport & Travels Services profile.',
    sortOrder: 9,
  },
  {
    key: 'gym',
    label: 'Love Gym Company / Fitness Profile',
    groupName: 'business',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Love Gym Company / Fitness Centre profile in InfoVault.',
    sortOrder: 10,
  },
  {
    key: 'career_normal',
    label: 'Professional / Normal Portfolio Profile',
    groupName: 'career_hub',
    priceInr: 555,
    rankingTotalInr: 810,
    rankingUpgradeInr: 255,
    creditsGranted: 0,
    description: 'Publish a Professional / Normal Portfolio profile.',
    sortOrder: 10,
  },
  {
    key: 'career_it',
    label: 'IT Professionals Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish an IT Professional profile in Career Hub.',
    sortOrder: 11,
  },
  {
    key: 'career_student',
    label: 'School Students Profile Creation',
    groupName: 'career_hub',
    priceInr: 35,
    rankingTotalInr: 255,
    rankingUpgradeInr: 220,
    creditsGranted: 0,
    description: 'Publish a School Student profile in Career Hub.',
    sortOrder: 12,
  },
  {
    key: 'career_college',
    label: 'College Students Profile Creation',
    groupName: 'career_hub',
    priceInr: 35,
    rankingTotalInr: 255,
    rankingUpgradeInr: 220,
    creditsGranted: 0,
    description: 'Publish a College Student profile in Career Hub.',
    sortOrder: 13,
  },
  {
    key: 'career_esports_player',
    label: 'Esports Players Profile Creation',
    groupName: 'career_hub',
    priceInr: 35,
    rankingTotalInr: 255,
    rankingUpgradeInr: 220,
    creditsGranted: 0,
    description: 'Publish an individual eSports Player profile.',
    sortOrder: 14,
  },
  {
    key: 'career_esports_team',
    label: 'Esports Teams Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish 1 eSports Team Profile covering up to 5 linked players.',
    sortOrder: 15,
  },
  {
    key: 'career_influencer',
    label: 'Influencers / YouTubers Profile Creation',
    groupName: 'career_hub',
    priceInr: 295,
    rankingTotalInr: 305,
    rankingUpgradeInr: 10,
    creditsGranted: 0,
    description: 'Publish an Influencers / YouTubers profile.',
    sortOrder: 16,
  },
  {
    key: 'career_photography',
    label: 'Photography Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Photography profile in Career Hub.',
    sortOrder: 12,
  },
  {
    key: 'career_video_editing',
    label: 'Video Editing Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Video Editing profile in Career Hub.',
    sortOrder: 12,
  },
  {
    key: 'career_sports_player',
    label: 'Sports – Individual Player Profile',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish an individual Sports Player profile in Career Hub.',
    sortOrder: 13,
  },
  {
    key: 'career_sports_team',
    label: 'Sports – Team Profile',
    groupName: 'career_hub',
    priceInr: 105,
    rankingTotalInr: 255,
    rankingUpgradeInr: 150,
    creditsGranted: 0,
    description: 'Publish a Sports Team profile in Career Hub.',
    sortOrder: 17,
  },
  {
    key: 'career_sports',
    label: 'Sports Player Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish an individual Sports Player profile in Career Hub.',
    sortOrder: 15,
  },
  {
    key: 'career_other',
    label: 'Career Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Career Hub profile.',
    sortOrder: 16,
  },
  {
    key: 'career_portfolio',
    label: 'Portfolio Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Professional / Portfolio profile.',
    sortOrder: 16,
  },
  {
    key: 'career_couples',
    label: 'Love / Couples Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Love / Couples profile in Career Hub.',
    sortOrder: 16,
  },
  {
    key: 'career_friends',
    label: 'Friends Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Friends group profile (up to 5 members) in Career Hub.',
    sortOrder: 16,
  },
  {
    key: 'career_teams',
    label: 'Teams Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Teams profile (up to 15 members) in Career Hub.',
    sortOrder: 16,
  },
  {
    key: 'career_companies',
    label: 'Companies Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Company profile in Career Hub.',
    sortOrder: 16,
  },
  {
    key: 'career_family',
    label: 'Family Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Family profile with Family Story in Career Hub.',
    sortOrder: 18,
  },
  {
    key: 'career_fitness',
    label: 'Fitness Persons Profile Creation',
    groupName: 'career_hub',
    priceInr: 155,
    rankingTotalInr: 255,
    rankingUpgradeInr: 100,
    creditsGranted: 0,
    description: 'Publish a Fitness Persons profile in Career Hub.',
    sortOrder: 19,
  },
  {
    key: 'career_lawyer',
    label: 'Lawyer Profile Creation',
    groupName: 'career_hub',
    priceInr: 55,
    rankingTotalInr: 255,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish a Lawyer profile in Career Hub.',
    sortOrder: 16,
  },
  {
    key: 'poster_package_single',
    label: 'Single Poster Package',
    groupName: 'poster_package',
    priceInr: 10,
    rankingTotalInr: null,
    rankingUpgradeInr: null,
    creditsGranted: 1,
    description: '1 image poster upload credit.',
    sortOrder: 20,
  },
  {
    key: 'poster_package_10',
    label: '10 Posters Package',
    groupName: 'poster_package',
    priceInr: 55,
    rankingTotalInr: null,
    rankingUpgradeInr: null,
    creditsGranted: 10,
    description: '10 image poster upload credits (1 credit deducted per published poster).',
    sortOrder: 21,
  },
  {
    key: 'emergency_general',
    label: 'Emergency Profile – General',
    groupName: 'business',
    priceInr: 105,
    rankingTotalInr: 225,
    rankingUpgradeInr: 120,
    creditsGranted: 0,
    description: 'Publish an Emergency service profile (Police, Fire, Blood Bank, Emergency Service).',
    sortOrder: 22,
  },
  {
    key: 'emergency_hospital',
    label: 'Hospitals Profile',
    groupName: 'business',
    priceInr: 105,
    rankingTotalInr: 225,
    rankingUpgradeInr: 120,
    creditsGranted: 0,
    description: 'Publish a Hospital profile.',
    sortOrder: 23,
  },
  {
    key: 'emergency_ambulance',
    label: 'Ambulance Profile',
    groupName: 'business',
    priceInr: 155,
    rankingTotalInr: 355,
    rankingUpgradeInr: 200,
    creditsGranted: 0,
    description: 'Publish an Ambulance emergency service profile.',
    sortOrder: 24,
  },
  {
    key: 'tourist_photo_10',
    label: 'Tourist Photo Download (Full Resolution)',
    groupName: 'poster_package',
    priceInr: 10,
    rankingTotalInr: null,
    rankingUpgradeInr: null,
    creditsGranted: 0,
    description: 'Unlock 1 full-resolution tourist photograph.',
    sortOrder: 20,
  },
];

let tablesReadyPromise: Promise<void> | null = null;
let tablesReady = false;

export async function ensurePricingTables(): Promise<void> {
  if (tablesReady) return;
  if (tablesReadyPromise) return tablesReadyPromise;

  tablesReadyPromise = (async () => {
    const colCheck = await prisma
      .$queryRawUnsafe<{ cnt: number }[]>(
        `SELECT COUNT(*)::int AS "cnt"
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND (
             (table_name = 'AppUserProfileEntitlements' AND column_name = 'hasLifetimeAccess')
             OR (table_name = 'AppCategoryPricing' AND column_name = 'rankingTotalInr')
             OR (table_name = 'AppPaymentTransaction' AND column_name = 'pricingMode')
             OR (table_name = 'AppProfileRankings' AND column_name = 'rankingSequence')
           )`
      )
      .catch(() => [{ cnt: 0 }]);

    if ((colCheck[0]?.cnt ?? 0) >= 4) {
      const priceCnt = await prisma
        .$queryRawUnsafe<{ cnt: number }[]>(
          `SELECT COUNT(*)::int AS "cnt"
           FROM "AppCategoryPricing"
           WHERE ("key" = 'clubs' AND "priceInr" = 155 AND "rankingTotalInr" = 255)
              OR ("key" = 'real_estate' AND "priceInr" = 205 AND "rankingTotalInr" = 305)
              OR ("key" = 'events' AND "priceInr" = 205 AND "rankingTotalInr" = 305)
              OR ("key" = 'tourist_bus' AND "priceInr" = 155 AND "rankingTotalInr" = 255)
              OR ("key" = 'career_sports_team' AND "priceInr" = 105 AND "rankingTotalInr" = 255)
              OR ("key" = 'emergency_ambulance' AND "priceInr" = 155 AND "rankingTotalInr" = 355)
              OR ("key" = 'emergency_hospital' AND "priceInr" = 105 AND "rankingTotalInr" = 225)
              OR ("key" = 'career_normal' AND "priceInr" = 555 AND "rankingTotalInr" = 810)`
        )
        .catch(() => [{ cnt: 0 }]);
      const totalCnt = await prisma
        .$queryRawUnsafe<{ cnt: number }[]>(`SELECT COUNT(*)::int AS "cnt" FROM "AppCategoryPricing"`)
        .catch(() => [{ cnt: 0 }]);
      if ((priceCnt[0]?.cnt ?? 0) >= 8 && (totalCnt[0]?.cnt ?? 0) >= DEFAULT_CATEGORY_PRICES.length) {
        tablesReady = true;
        return;
      }
    }

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppCategoryPricing" (
        "key" TEXT PRIMARY KEY,
        "label" TEXT NOT NULL,
        "groupName" TEXT NOT NULL,
        "priceInr" INTEGER NOT NULL,
        "creditsGranted" INTEGER NOT NULL DEFAULT 0,
        "description" TEXT,
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppUserPosterCredits" (
        "userId" UUID PRIMARY KEY,
        "remainingCredits" INTEGER NOT NULL DEFAULT 0,
        "totalPurchasedCredits" INTEGER NOT NULL DEFAULT 0,
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppPlatformConfig" (
        "key" TEXT PRIMARY KEY,
        "platformFeePaise" INTEGER NOT NULL DEFAULT 250,
        "platformFeeEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
        "taxRateBps" INTEGER NOT NULL DEFAULT 0,
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      INSERT INTO "AppPlatformConfig" ("key", "platformFeePaise", "platformFeeEnabled", "taxRateBps", "updatedAt")
      VALUES ('default', 250, FALSE, 0, NOW())
      ON CONFLICT ("key") DO NOTHING;
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppPaymentTransaction" (
        "id" UUID PRIMARY KEY,
        "userId" UUID NOT NULL,
        "pricingKey" TEXT NOT NULL,
        "categoryLabel" TEXT NOT NULL,
        "targetType" TEXT NOT NULL,
        "targetId" TEXT,
        "amountInr" INTEGER NOT NULL,
        "amountPaise" INTEGER NOT NULL,
        "baseAmountPaise" INTEGER NOT NULL DEFAULT 0,
        "platformFeePaise" INTEGER NOT NULL DEFAULT 0,
        "taxPaise" INTEGER NOT NULL DEFAULT 0,
        "currency" TEXT NOT NULL DEFAULT 'INR',
        "provider" TEXT NOT NULL DEFAULT 'razorpay',
        "mode" TEXT NOT NULL DEFAULT 'disabled',
        "paymentMethod" TEXT,
        "receiptNumber" TEXT,
        "idempotencyKey" TEXT,
        "webhookEventId" TEXT,
        "razorpayOrderId" TEXT UNIQUE NOT NULL,
        "razorpayPaymentId" TEXT,
        "razorpaySignature" TEXT,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "verified" BOOLEAN NOT NULL DEFAULT FALSE,
        "failureReason" TEXT,
        "metadataJson" JSONB,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const txColCheck = await prisma
      .$queryRawUnsafe<{ cnt: number }[]>(
        `SELECT COUNT(*)::int AS "cnt"
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = 'AppPaymentTransaction'
           AND column_name = 'razorpayTaxPaise'`
      )
      .catch(() => [{ cnt: 0 }]);

    if ((txColCheck[0]?.cnt ?? 0) === 0) {
      for (const alterSql of [
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "baseAmountPaise" INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "platformFeePaise" INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "taxPaise" INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "mode" TEXT NOT NULL DEFAULT 'disabled'`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "paymentMethod" TEXT`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "receiptNumber" TEXT`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "webhookEventId" TEXT`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "razorpayFeePaise" INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "razorpayTaxPaise" INTEGER NOT NULL DEFAULT 0`,
        `ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "pricingMode" TEXT NOT NULL DEFAULT 'normal'`,
        `ALTER TABLE "AppCategoryPricing" ADD COLUMN IF NOT EXISTS "rankingTotalInr" INTEGER`,
        `ALTER TABLE "AppCategoryPricing" ADD COLUMN IF NOT EXISTS "rankingUpgradeInr" INTEGER`,
      ]) {
        await prisma.$executeRawUnsafe(alterSql).catch(() => {});
      }
      await prisma.$executeRawUnsafe(
        `CREATE UNIQUE INDEX IF NOT EXISTS "AppPaymentTransaction_idempotency_idx" ON "AppPaymentTransaction"("userId", "idempotencyKey") WHERE "idempotencyKey" IS NOT NULL`
      ).catch(() => {});
      await prisma.$executeRawUnsafe(
        `CREATE UNIQUE INDEX IF NOT EXISTS "AppPaymentTransaction_webhook_idx" ON "AppPaymentTransaction"("webhookEventId") WHERE "webhookEventId" IS NOT NULL`
      ).catch(() => {});
    }

    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppCategoryPricing" ADD COLUMN IF NOT EXISTS "rankingTotalInr" INTEGER;
    `).catch(() => {});
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppCategoryPricing" ADD COLUMN IF NOT EXISTS "rankingUpgradeInr" INTEGER;
    `).catch(() => {});
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppPaymentTransaction" ADD COLUMN IF NOT EXISTS "pricingMode" TEXT NOT NULL DEFAULT 'normal';
    `).catch(() => {});

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppProfileRankings" (
        "id" UUID PRIMARY KEY,
        "targetType" TEXT NOT NULL,
        "targetId" TEXT NOT NULL,
        "pricingKey" TEXT NOT NULL,
        "categoryKey" TEXT NOT NULL DEFAULT '',
        "district" TEXT NOT NULL DEFAULT '',
        "userId" UUID NOT NULL,
        "rankingSequence" BIGINT NOT NULL,
        "paymentTransactionId" UUID,
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "activatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT "AppProfileRankings_target_unique" UNIQUE ("targetType", "targetId")
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppProfileRankings_active_seq_idx"
      ON "AppProfileRankings" ("targetType", "isActive", "rankingSequence");
    `).catch(() => {});

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppUserProfileEntitlements" (
        "userId" UUID PRIMARY KEY REFERENCES "Users"("id") ON DELETE CASCADE,
        "hasLifetimeAccess" BOOLEAN NOT NULL DEFAULT FALSE,
        "unlockedByTransactionId" UUID,
        "unlockedPricingKey" TEXT,
        "unlockedAt" TIMESTAMPTZ,
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    if (DEFAULT_CATEGORY_PRICES.length > 0) {
      const params: unknown[] = [];
      const valuesSql = DEFAULT_CATEGORY_PRICES.map((item, idx) => {
        const base = idx * 9;
        params.push(
          item.key,
          item.label,
          item.groupName,
          item.priceInr,
          item.rankingTotalInr ?? null,
          item.rankingUpgradeInr ?? null,
          item.creditsGranted,
          item.description,
          item.sortOrder
        );
        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, TRUE, $${base + 9})`;
      }).join(', ');

      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppCategoryPricing" ("key", "label", "groupName", "priceInr", "rankingTotalInr", "rankingUpgradeInr", "creditsGranted", "description", "isActive", "sortOrder")
         VALUES ${valuesSql}
         ON CONFLICT ("key") DO UPDATE SET
           "label" = EXCLUDED."label",
           "priceInr" = EXCLUDED."priceInr",
           "rankingTotalInr" = EXCLUDED."rankingTotalInr",
           "rankingUpgradeInr" = EXCLUDED."rankingUpgradeInr",
           "description" = EXCLUDED."description",
           "sortOrder" = EXCLUDED."sortOrder",
           "updatedAt" = NOW()`,
        ...params
      );
    }

    tablesReady = true;
  })().finally(() => {
    tablesReadyPromise = null;
  });

  return tablesReadyPromise;
}

export interface CategoryPriceRow {
  key: string;
  label: string;
  groupName: string;
  priceInr: number;
  rankingTotalInr: number | null;
  rankingUpgradeInr: number | null;
  creditsGranted: number;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string;
}

export async function listCategoryPrices(includeDisabled = false): Promise<CategoryPriceRow[]> {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<CategoryPriceRow[]>(
    includeDisabled
      ? `SELECT "key", "label", "groupName", "priceInr", "rankingTotalInr", "rankingUpgradeInr", "creditsGranted", "description", "isActive", "sortOrder", "updatedAt" FROM "AppCategoryPricing" ORDER BY "sortOrder" ASC, "label" ASC`
      : `SELECT "key", "label", "groupName", "priceInr", "rankingTotalInr", "rankingUpgradeInr", "creditsGranted", "description", "isActive", "sortOrder", "updatedAt" FROM "AppCategoryPricing" WHERE "isActive" = TRUE ORDER BY "sortOrder" ASC, "label" ASC`
  );
  return rows;
}

export async function getCategoryPriceByKey(key: string): Promise<CategoryPriceRow> {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<CategoryPriceRow[]>(
    `SELECT "key", "label", "groupName", "priceInr", "rankingTotalInr", "rankingUpgradeInr", "creditsGranted", "description", "isActive", "sortOrder", "updatedAt" FROM "AppCategoryPricing" WHERE "key" = $1 LIMIT 1`,
    key
  );
  if (!rows[0]) {
    throw new AppError(404, `Pricing key "${key}" not found.`, 'PRICING_NOT_FOUND');
  }
  return rows[0];
}

export async function adminUpdateCategoryPrice(
  adminId: string,
  key: string,
  input: {
    priceInr?: number;
    rankingTotalInr?: number | null;
    isActive?: boolean;
    label?: string;
  }
) {
  await ensurePricingTables();
  const existing = await getCategoryPriceByKey(key);
  const nextPrice =
    typeof input.priceInr === 'number' && Number.isFinite(input.priceInr)
      ? Math.max(0, Math.round(input.priceInr))
      : existing.priceInr;
  const nextRankingTotal =
    input.rankingTotalInr !== undefined
      ? input.rankingTotalInr === null
        ? null
        : Math.max(0, Math.round(input.rankingTotalInr))
      : existing.rankingTotalInr ?? null;
  const nextRankingUpgrade =
    nextRankingTotal !== null ? Math.max(0, nextRankingTotal - nextPrice) : null;
  const nextActive =
    typeof input.isActive === 'boolean' ? input.isActive : existing.isActive;
  const nextLabel =
    typeof input.label === 'string' && input.label.trim().length >= 2
      ? input.label.trim()
      : existing.label;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppCategoryPricing"
     SET "priceInr" = $2,
         "rankingTotalInr" = $3,
         "rankingUpgradeInr" = $4,
         "isActive" = $5,
         "label" = $6,
         "updatedAt" = NOW()
     WHERE "key" = $1`,
    key,
    nextPrice,
    nextRankingTotal,
    nextRankingUpgrade,
    nextActive,
    nextLabel
  );

  await prisma.auditLog
    .create({
      data: {
        adminId,
        action: 'PRICING_UPDATED',
        entityType: 'AppCategoryPricing',
        entityId: key,
        details: `Updated "${nextLabel}" (${key}): ₹${nextPrice}, active=${nextActive}`,
      },
    })
    .catch(() => {});

  return getCategoryPriceByKey(key);
}

export async function getUserProfileEntitlement(userId: string) {
  await ensurePricingTables();
  const existing = await prisma.$queryRawUnsafe<
    {
      hasLifetimeAccess: boolean;
      unlockedPricingKey: string | null;
      unlockedAt: string | null;
    }[]
  >(
    `SELECT "hasLifetimeAccess", "unlockedPricingKey", "unlockedAt"
     FROM "AppUserProfileEntitlements"
     WHERE "userId" = $1::uuid
     LIMIT 1`,
    userId
  );
  if (existing[0]?.hasLifetimeAccess) {
    return {
      hasLifetimeProfileAccess: true,
      unlockedPricingKey: existing[0].unlockedPricingKey,
      unlockedAt: existing[0].unlockedAt,
    };
  }

  const paidTx = await prisma.$queryRawUnsafe<
    { id: string; pricingKey: string; updatedAt: string }[]
  >(
    `SELECT "id"::text, "pricingKey", "updatedAt"
     FROM "AppPaymentTransaction"
     WHERE "userId" = $1::uuid
       AND "status" = 'SUCCESS'
       AND "verified" = TRUE
       AND "pricingKey" NOT IN ('poster_package_10', 'tourist_photo_10')
     ORDER BY "updatedAt" DESC
     LIMIT 1`,
    userId
  );

  if (paidTx[0]) {
    await prisma.$executeRawUnsafe(
      `INSERT INTO "AppUserProfileEntitlements" ("userId", "hasLifetimeAccess", "unlockedByTransactionId", "unlockedPricingKey", "unlockedAt")
       VALUES ($1::uuid, TRUE, $2::uuid, $3, $4::timestamptz)
       ON CONFLICT ("userId") DO UPDATE
       SET "hasLifetimeAccess" = TRUE,
           "unlockedByTransactionId" = COALESCE("AppUserProfileEntitlements"."unlockedByTransactionId", EXCLUDED."unlockedByTransactionId"),
           "unlockedPricingKey" = COALESCE("AppUserProfileEntitlements"."unlockedPricingKey", EXCLUDED."unlockedPricingKey"),
           "unlockedAt" = COALESCE("AppUserProfileEntitlements"."unlockedAt", EXCLUDED."unlockedAt"),
           "updatedAt" = NOW()`,
      userId,
      paidTx[0].id,
      paidTx[0].pricingKey,
      paidTx[0].updatedAt
    );
    return {
      hasLifetimeProfileAccess: true,
      unlockedPricingKey: paidTx[0].pricingKey,
      unlockedAt: paidTx[0].updatedAt,
    };
  }

  return {
    hasLifetimeProfileAccess: false,
    unlockedPricingKey: null,
    unlockedAt: null,
  };
}

export async function getUserPosterCredits(userId: string) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<
    { userId: string; remainingCredits: number; totalPurchasedCredits: number; updatedAt: string }[]
  >(
    `SELECT "userId", "remainingCredits", "totalPurchasedCredits", "updatedAt" FROM "AppUserPosterCredits" WHERE "userId" = $1::uuid LIMIT 1`,
    userId
  );

  const history = await prisma.$queryRawUnsafe<
    {
      id: string;
      pricingKey: string;
      categoryLabel: string;
      amountInr: number;
      status: string;
      razorpayOrderId: string;
      razorpayPaymentId: string | null;
      createdAt: string;
    }[]
  >(
    `SELECT "id", "pricingKey", "categoryLabel", "amountInr", "status", "razorpayOrderId", "razorpayPaymentId", "createdAt"
     FROM "AppPaymentTransaction"
     WHERE "userId" = $1::uuid AND "pricingKey" = 'poster_package_10'
     ORDER BY "createdAt" DESC
     LIMIT 30`,
    userId
  );

  return {
    remainingCredits: rows[0]?.remainingCredits ?? 0,
    totalPurchasedCredits: rows[0]?.totalPurchasedCredits ?? 0,
    purchaseHistory: history,
  };
}

export async function consumePosterCredit(userId: string): Promise<number> {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<{ remainingCredits: number }[]>(
    `UPDATE "AppUserPosterCredits"
     SET "remainingCredits" = "remainingCredits" - 1, "updatedAt" = NOW()
     WHERE "userId" = $1::uuid AND "remainingCredits" > 0
     RETURNING "remainingCredits"`,
    userId
  );
  if (!rows[0]) {
    throw new AppError(
      402,
      'You have 0 poster upload credits remaining. Purchase the 10 Posters Package (₹50) to continue.',
      'POSTER_CREDITS_REQUIRED'
    );
  }
  return rows[0].remainingCredits;
}

export async function refundPosterCredit(userId: string): Promise<void> {
  await ensurePricingTables();
  await prisma.$executeRawUnsafe(
    `UPDATE "AppUserPosterCredits"
     SET "remainingCredits" = "remainingCredits" + 1, "updatedAt" = NOW()
     WHERE "userId" = $1::uuid`,
    userId
  );
}

function getRazorpayCredentials() {
  const keyId = ENV.RAZORPAY_KEY_ID || '';
  const keySecret = ENV.RAZORPAY_KEY_SECRET || '';
  const webhookSecret = ENV.RAZORPAY_WEBHOOK_SECRET || '';
  const hasLiveRazorpay = Boolean(keyId && keySecret);
  const gatewayMode: 'disabled' | 'test' | 'live' = !hasLiveRazorpay
    ? 'disabled'
    : keyId.startsWith('rzp_live_')
      ? 'live'
      : 'test';
  return { keyId, keySecret, webhookSecret, hasLiveRazorpay, gatewayMode };
}

export interface PlatformFeeConfig {
  key: string;
  platformFeePaise: number;
  platformFeeEnabled: boolean;
  taxRateBps: number;
  updatedAt: string;
}

export async function getPlatformFeeConfig(): Promise<PlatformFeeConfig> {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<PlatformFeeConfig[]>(
    `SELECT "key", "platformFeePaise", "platformFeeEnabled", "taxRateBps", "updatedAt"
     FROM "AppPlatformConfig" WHERE "key" = 'default' LIMIT 1`
  );
  return (
    rows[0] || {
      key: 'default',
      platformFeePaise: 250,
      platformFeeEnabled: false,
      taxRateBps: 0,
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function adminUpdatePlatformFeeConfig(
  adminId: string,
  input: {
    platformFeePaise?: number;
    platformFeeEnabled?: boolean;
    taxRateBps?: number;
  }
) {
  await ensurePricingTables();
  const current = await getPlatformFeeConfig();
  const nextFee =
    typeof input.platformFeePaise === 'number' && Number.isFinite(input.platformFeePaise)
      ? Math.max(0, Math.min(50000, Math.round(input.platformFeePaise)))
      : current.platformFeePaise;
  const nextEnabled =
    typeof input.platformFeeEnabled === 'boolean'
      ? input.platformFeeEnabled
      : current.platformFeeEnabled;
  const nextTax =
    typeof input.taxRateBps === 'number' && Number.isFinite(input.taxRateBps)
      ? Math.max(0, Math.min(5000, Math.round(input.taxRateBps)))
      : current.taxRateBps;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppPlatformConfig"
     SET "platformFeePaise" = $1, "platformFeeEnabled" = $2, "taxRateBps" = $3, "updatedAt" = NOW()
     WHERE "key" = 'default'`,
    nextFee,
    nextEnabled,
    nextTax
  );

  await prisma.auditLog
    .create({
      data: {
        adminId,
        action: 'PLATFORM_FEE_UPDATED',
        entityType: 'AppPlatformConfig',
        entityId: 'default',
        details: `Updated platform fee: ${nextFee} paise, enabled=${nextEnabled}, taxBps=${nextTax}`,
      },
    })
    .catch(() => {});

  return getPlatformFeeConfig();
}

export function resolvePricingAmountInr(
  priceRow: CategoryPriceRow,
  pricingMode: PricingMode = 'normal'
): {
  effectiveMode: PricingMode;
  amountInr: number;
  normalPriceInr: number;
  rankingTotalInr: number | null;
  rankingUpgradeInr: number | null;
} {
  const normalPriceInr = Math.max(0, Number(priceRow.priceInr || 0));
  const rankingTotalInr =
    priceRow.rankingTotalInr !== null && priceRow.rankingTotalInr !== undefined
      ? Math.max(0, Number(priceRow.rankingTotalInr))
      : null;
  const rankingUpgradeInr =
    rankingTotalInr !== null
      ? Math.max(
          0,
          priceRow.rankingUpgradeInr !== null && priceRow.rankingUpgradeInr !== undefined
            ? Number(priceRow.rankingUpgradeInr)
            : rankingTotalInr - normalPriceInr
        )
      : null;

  if (pricingMode === 'ranking_total') {
    if (rankingTotalInr === null) {
      throw new AppError(
        400,
        `Paid ranking is not enabled for "${priceRow.label}".`,
        'RANKING_NOT_SUPPORTED'
      );
    }
    return {
      effectiveMode: 'ranking_total',
      amountInr: rankingTotalInr,
      normalPriceInr,
      rankingTotalInr,
      rankingUpgradeInr,
    };
  }

  if (pricingMode === 'ranking_upgrade') {
    if (rankingUpgradeInr === null || rankingTotalInr === null) {
      throw new AppError(
        400,
        `Paid ranking upgrade is not enabled for "${priceRow.label}".`,
        'RANKING_NOT_SUPPORTED'
      );
    }
    return {
      effectiveMode: 'ranking_upgrade',
      amountInr: rankingUpgradeInr,
      normalPriceInr,
      rankingTotalInr,
      rankingUpgradeInr,
    };
  }

  return {
    effectiveMode: 'normal',
    amountInr: normalPriceInr,
    normalPriceInr,
    rankingTotalInr,
    rankingUpgradeInr,
  };
}

export async function getPaymentBreakdown(
  pricingKey: string,
  pricingMode: PricingMode = 'normal'
) {
  await ensurePricingTables();
  const [priceRow, feeCfg] = await Promise.all([
    getCategoryPriceByKey(pricingKey),
    getPlatformFeeConfig(),
  ]);
  const { hasLiveRazorpay, gatewayMode } = getRazorpayCredentials();
  const resolved = resolvePricingAmountInr(priceRow, pricingMode);

  const baseAmountPaise = Math.max(0, Math.round(resolved.amountInr * 100));
  const platformFeePaise = feeCfg.platformFeeEnabled ? feeCfg.platformFeePaise : 0;
  const taxPaise =
    platformFeePaise > 0 && feeCfg.taxRateBps > 0
      ? Math.round((platformFeePaise * feeCfg.taxRateBps) / 10000)
      : 0;
  const totalAmountPaise = baseAmountPaise + platformFeePaise + taxPaise;

  return {
    pricingKey: priceRow.key,
    pricingMode: resolved.effectiveMode,
    categoryLabel: priceRow.label,
    isActive: priceRow.isActive,
    normalPriceInr: resolved.normalPriceInr,
    rankingTotalInr: resolved.rankingTotalInr,
    rankingUpgradeInr: resolved.rankingUpgradeInr,
    baseAmountPaise,
    platformFeePaise,
    proposedPlatformFeePaise: feeCfg.platformFeePaise,
    platformFeeEnabled: feeCfg.platformFeeEnabled,
    taxPaise,
    totalAmountPaise,
    totalAmountInr: Number((totalAmountPaise / 100).toFixed(2)),
    currency: 'INR',
    gatewayConfigured: hasLiveRazorpay,
    gatewayMode,
  };
}

export async function createPaymentOrder(
  userId: string,
  input: {
    pricingKey: string;
    pricingMode?: PricingMode;
    targetType:
      | 'business_profile'
      | 'portfolio_profile'
      | 'esports_team'
      | 'poster_package'
      | 'emergency_provider';
    targetId?: string;
    idempotencyKey?: string;
    paymentMethod?: string;
    metadata?: Record<string, unknown>;
  }
) {
  await ensurePricingTables();

  if (input.idempotencyKey && input.idempotencyKey.trim()) {
    const existing = await prisma.$queryRawUnsafe<
      {
        id: string;
        razorpayOrderId: string;
        pricingKey: string;
        categoryLabel: string;
        amountInr: number;
        amountPaise: number;
        baseAmountPaise: number;
        platformFeePaise: number;
        taxPaise: number;
        mode: string;
      }[]
    >(
      `SELECT "id"::text, "razorpayOrderId", "pricingKey", "categoryLabel", "amountInr", "amountPaise",
              "baseAmountPaise", "platformFeePaise", "taxPaise", "mode"
       FROM "AppPaymentTransaction"
       WHERE "userId" = $1::uuid AND "idempotencyKey" = $2 LIMIT 1`,
      userId,
      input.idempotencyKey.trim()
    );
    if (existing[0]) {
      const { keyId } = getRazorpayCredentials();
      return {
        transactionId: existing[0].id,
        orderId: existing[0].razorpayOrderId,
        pricingKey: existing[0].pricingKey,
        categoryLabel: existing[0].categoryLabel,
        amountInr: existing[0].amountInr,
        amountPaise: existing[0].amountPaise,
        baseAmountPaise: existing[0].baseAmountPaise,
        platformFeePaise: existing[0].platformFeePaise,
        taxPaise: existing[0].taxPaise,
        currency: 'INR',
        mode: existing[0].mode,
        razorpayKeyId: keyId || undefined,
      };
    }
  }

  const priceRow = await getCategoryPriceByKey(input.pricingKey);
  if (!priceRow.isActive) {
    throw new AppError(
      400,
      `Category "${priceRow.label}" is currently disabled for new purchases.`,
      'CATEGORY_DISABLED'
    );
  }

  const pricingMode: PricingMode = input.pricingMode || 'normal';
  if ((pricingMode === 'ranking_total' || pricingMode === 'ranking_upgrade') && input.targetId) {
    const alreadyRanked = await prisma.$queryRawUnsafe<{ id: string }[]>(
      `SELECT "id"::text FROM "AppProfileRankings" WHERE "targetType" = $1 AND "targetId" = $2 AND "isActive" = TRUE LIMIT 1`,
      input.targetType,
      input.targetId
    );
    if (alreadyRanked[0]) {
      throw new AppError(
        409,
        'Paid ranking is already active for this profile.',
        'ALREADY_RANKED'
      );
    }
  }

  const breakdown = await getPaymentBreakdown(input.pricingKey, pricingMode);
  const amountPaise = breakdown.totalAmountPaise;
  const amountInr = Math.round(amountPaise / 100);
  const { keyId, keySecret, hasLiveRazorpay, gatewayMode } = getRazorpayCredentials();

  if (!hasLiveRazorpay && ENV.NODE_ENV === 'production') {
    throw new AppError(
      503,
      'Razorpay payment gateway is not configured yet. Live payment processing is disabled.',
      'PAYMENT_GATEWAY_DISABLED'
    );
  }

  let razorpayOrderId = `order_iv_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  let mode: 'test' | 'live' | 'sandbox' = hasLiveRazorpay ? gatewayMode === 'live' ? 'live' : 'test' : 'sandbox';

  if (hasLiveRazorpay) {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    try {
      const resp = await fetchWithRetry(
        'https://api.razorpay.com/v1/orders',
        () => ({
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: `iv_${Date.now()}`,
            notes: {
              userId,
              pricingKey: input.pricingKey,
              targetType: input.targetType,
              targetId: input.targetId || '',
            },
          }),
        }),
        { retries: 3, timeoutMs: 20000 }
      );

      if (resp.ok) {
        const rzpOrder = (await resp.json()) as { id?: string };
        if (rzpOrder.id) {
          razorpayOrderId = rzpOrder.id;
        }
      } else {
        const errBody = await resp.text().catch(() => '');
        console.error('[Razorpay] Order creation failed:', resp.status, errBody);
        if (ENV.NODE_ENV === 'production') {
          throw new AppError(
            502,
            'Unable to create Razorpay payment order.',
            'RAZORPAY_ORDER_FAILED'
          );
        }
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      if (ENV.NODE_ENV === 'production') {
        throw new AppError(502, 'Unable to reach Razorpay payment gateway.', 'RAZORPAY_UNREACHABLE');
      }
    }
  }

  const txId = crypto.randomUUID();
  const receiptNumber = `INV-${Date.now().toString().slice(-8)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppPaymentTransaction" (
      "id", "userId", "pricingKey", "pricingMode", "categoryLabel", "targetType", "targetId",
      "amountInr", "amountPaise", "baseAmountPaise", "platformFeePaise", "taxPaise",
      "currency", "provider", "mode", "paymentMethod", "receiptNumber", "idempotencyKey",
      "razorpayOrderId", "status", "verified", "metadataJson"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12,
      'INR', 'razorpay', $13, $14, $15, $16,
      $17, 'PENDING', FALSE, $18::jsonb
    )`,
    txId,
    userId,
    priceRow.key,
    pricingMode,
    priceRow.label,
    input.targetType,
    input.targetId || null,
    amountInr,
    amountPaise,
    breakdown.baseAmountPaise,
    breakdown.platformFeePaise,
    breakdown.taxPaise,
    mode,
    input.paymentMethod?.trim() || 'razorpay',
    receiptNumber,
    input.idempotencyKey?.trim() || null,
    razorpayOrderId,
    JSON.stringify({ ...(input.metadata || {}), pricingMode })
  );

  return {
    transactionId: txId,
    orderId: razorpayOrderId,
    receiptNumber,
    pricingKey: priceRow.key,
    categoryLabel: priceRow.label,
    amountInr,
    amountPaise,
    baseAmountPaise: breakdown.baseAmountPaise,
    platformFeePaise: breakdown.platformFeePaise,
    taxPaise: breakdown.taxPaise,
    currency: 'INR',
    mode,
    razorpayKeyId: keyId || undefined,
  };
}

export function computeExpectedSignature(orderId: string, paymentId: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
}

export async function activateProfileRankingIfEligible(input: {
  userId: string;
  transactionId: string;
  pricingKey: string;
  pricingMode?: string | null;
  targetType: string;
  targetId?: string | null;
}) {
  if (
    !input.targetId ||
    (input.pricingMode !== 'ranking_total' && input.pricingMode !== 'ranking_upgrade')
  ) {
    return null;
  }

  await ensurePricingTables();
  const existing = await prisma.$queryRawUnsafe<{ id: string; rankingSequence: number }[]>(
    `SELECT "id"::text, "rankingSequence"::int AS "rankingSequence"
     FROM "AppProfileRankings"
     WHERE "targetType" = $1 AND "targetId" = $2 AND "isActive" = TRUE
     LIMIT 1`,
    input.targetType,
    input.targetId
  );
  if (existing[0]) {
    return existing[0];
  }

  let categoryKey = input.pricingKey;
  let district = '';
  if (input.targetType === 'business_profile') {
    const b = await prisma.businessProfile
      .findUnique({ where: { id: input.targetId }, select: { category: true, district: true } })
      .catch(() => null);
    if (b) {
      categoryKey = b.category;
      district = b.district;
    }
  } else if (input.targetType === 'portfolio_profile') {
    const p = await prisma.appPortfolioProfile
      .findUnique({ where: { id: input.targetId }, select: { category: true, district: true } })
      .catch(() => null);
    if (p) {
      categoryKey = p.category;
      district = p.district;
    }
  } else if (input.targetType === 'emergency_provider') {
    const e = await prisma.emergencyService
      .findUnique({
        where: { id: input.targetId },
        select: { category: { select: { name: true } }, district: { select: { name: true } }, town: { select: { name: true } } },
      })
      .catch(() => null);
    if (e) {
      categoryKey = e.category?.name || input.pricingKey;
      district = e.town?.name || e.district?.name || '';
    }
  }

  const seqRows = await prisma.$queryRawUnsafe<{ nextSeq: number }[]>(
    `SELECT (COALESCE(MAX("rankingSequence"), 0) + 1)::int AS "nextSeq" FROM "AppProfileRankings"`
  );
  const nextSeq = seqRows[0]?.nextSeq ?? 1;
  const rankId = crypto.randomUUID();

  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppProfileRankings" (
      "id", "targetType", "targetId", "pricingKey", "categoryKey", "district",
      "userId", "rankingSequence", "paymentTransactionId", "isActive", "activatedAt"
    ) VALUES (
      $1::uuid, $2, $3, $4, $5, $6,
      $7::uuid, $8, $9::uuid, TRUE, NOW()
    )
    ON CONFLICT ("targetType", "targetId") DO UPDATE
    SET "isActive" = TRUE,
        "paymentTransactionId" = COALESCE("AppProfileRankings"."paymentTransactionId", EXCLUDED."paymentTransactionId")`,
    rankId,
    input.targetType,
    input.targetId,
    input.pricingKey,
    categoryKey,
    district,
    input.userId,
    nextSeq,
    input.transactionId
  );

  clearHomeCache();
  return { id: rankId, rankingSequence: nextSeq };
}

export async function getRankingStatusForTargets(
  targetType: string,
  targetIds: string[],
  scope?: { district?: string }
): Promise<Map<string, { isRanked: boolean; rankingSequence: number }>> {
  const cleanIds = Array.from(new Set(targetIds.map((id) => String(id || '').trim()).filter(Boolean)));
  const map = new Map<string, { isRanked: boolean; rankingSequence: number }>();
  if (cleanIds.length === 0) return map;

  await ensurePricingTables();
  const districtFilter = scope?.district?.trim();
  const rows = districtFilter
    ? await prisma.$queryRawUnsafe<
        Array<{ targetId: string; rankingSequence: number }>
      >(
        `SELECT "targetId", "rankingSequence"::int AS "rankingSequence"
         FROM "AppProfileRankings"
         WHERE "targetType" = $1
           AND "isActive" = TRUE
           AND "targetId" = ANY($2::text[])
           AND LOWER("district") = LOWER($3)`,
        targetType,
        cleanIds,
        districtFilter
      )
    : await prisma.$queryRawUnsafe<
        Array<{ targetId: string; rankingSequence: number }>
      >(
        `SELECT "targetId", "rankingSequence"::int AS "rankingSequence"
         FROM "AppProfileRankings"
         WHERE "targetType" = $1 AND "isActive" = TRUE AND "targetId" = ANY($2::text[])`,
        targetType,
        cleanIds
      );

  for (const row of rows) {
    map.set(row.targetId, {
      isRanked: true,
      rankingSequence: Number(row.rankingSequence),
    });
  }
  return map;
}

export async function getUserRankings(userId: string) {
  await ensurePricingTables();
  return prisma.$queryRawUnsafe<
    Array<{
      id: string;
      targetType: string;
      targetId: string;
      pricingKey: string;
      categoryKey: string;
      district: string;
      rankingSequence: number;
      isActive: boolean;
      activatedAt: string;
    }>
  >(
    `SELECT "id"::text, "targetType", "targetId", "pricingKey", "categoryKey", "district",
            "rankingSequence"::int AS "rankingSequence", "isActive", "activatedAt"
     FROM "AppProfileRankings"
     WHERE "userId" = $1::uuid AND "isActive" = TRUE
     ORDER BY "rankingSequence" ASC`,
    userId
  );
}

export async function verifyPaymentOrder(
  userId: string,
  input: { orderId: string; paymentId: string; signature?: string; paymentMethod?: string }
) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      userId: string;
      pricingKey: string;
      pricingMode: string;
      categoryLabel: string;
      targetType: string;
      targetId: string | null;
      amountInr: number;
      status: string;
      verified: boolean;
    }[]
  >(
    `SELECT "id", "userId"::text AS "userId", "pricingKey", COALESCE("pricingMode", 'normal') AS "pricingMode",
            "categoryLabel", "targetType", "targetId", "amountInr", "status", "verified"
     FROM "AppPaymentTransaction"
     WHERE "razorpayOrderId" = $1 LIMIT 1`,
    input.orderId
  );

  const tx = rows[0];
  if (!tx) {
    throw new AppError(404, 'Payment order not found.', 'ORDER_NOT_FOUND');
  }
  if (tx.userId !== userId) {
    throw new AppError(403, 'Unauthorized payment verification.', 'FORBIDDEN');
  }
  if (tx.verified && tx.status === 'SUCCESS') {
    return { verified: true, transaction: tx };
  }

  const { keySecret, hasLiveRazorpay } = getRazorpayCredentials();
  if (hasLiveRazorpay) {
    const expected = computeExpectedSignature(input.orderId, input.paymentId, keySecret);
    const sig = input.signature || '';
    const validSig =
      sig.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
    if (!validSig) {
      await prisma.$executeRawUnsafe(
        `UPDATE "AppPaymentTransaction" SET "status" = 'FAILED', "failureReason" = 'Invalid Razorpay signature', "updatedAt" = NOW() WHERE "id" = $1::uuid`,
        tx.id
      );
      throw new AppError(400, 'Payment signature verification failed.', 'INVALID_SIGNATURE');
    }
  } else if (ENV.NODE_ENV === 'production') {
    throw new AppError(503, 'Razorpay credentials are not configured.', 'PAYMENT_GATEWAY_DISABLED');
  }

  await prisma.$executeRawUnsafe(
    `UPDATE "AppPaymentTransaction"
     SET "razorpayPaymentId" = $2, "razorpaySignature" = $3, "paymentMethod" = COALESCE($4, "paymentMethod"),
         "status" = 'SUCCESS', "verified" = TRUE, "failureReason" = NULL, "updatedAt" = NOW()
     WHERE "id" = $1::uuid`,
    tx.id,
    input.paymentId,
    input.signature || 'verified_test_mode',
    input.paymentMethod?.trim() || null
  );

  if (tx.pricingKey === 'poster_package_10') {
    const priceRow = await getCategoryPriceByKey('poster_package_10');
    const credits = priceRow.creditsGranted || 10;
    await prisma.$executeRawUnsafe(
      `INSERT INTO "AppUserPosterCredits" ("userId", "remainingCredits", "totalPurchasedCredits")
       VALUES ($1::uuid, $2, $2)
       ON CONFLICT ("userId") DO UPDATE
       SET "remainingCredits" = "AppUserPosterCredits"."remainingCredits" + $2,
           "totalPurchasedCredits" = "AppUserPosterCredits"."totalPurchasedCredits" + $2,
           "updatedAt" = NOW()`,
      userId,
      credits
    );
  } else {
    if (tx.pricingKey !== 'tourist_photo_10') {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppUserProfileEntitlements" ("userId", "hasLifetimeAccess", "unlockedByTransactionId", "unlockedPricingKey", "unlockedAt")
         VALUES ($1::uuid, TRUE, $2::uuid, $3, NOW())
         ON CONFLICT ("userId") DO UPDATE
         SET "hasLifetimeAccess" = TRUE,
             "unlockedByTransactionId" = COALESCE("AppUserProfileEntitlements"."unlockedByTransactionId", EXCLUDED."unlockedByTransactionId"),
             "unlockedPricingKey" = COALESCE("AppUserProfileEntitlements"."unlockedPricingKey", EXCLUDED."unlockedPricingKey"),
             "unlockedAt" = COALESCE("AppUserProfileEntitlements"."unlockedAt", EXCLUDED."unlockedAt"),
             "updatedAt" = NOW()`,
        userId,
        tx.id,
        tx.pricingKey
      );
    }
    if (tx.targetId) {
    if (tx.targetType === 'business_profile') {
      await prisma.businessProfile
        .updateMany({
          where: { id: tx.targetId, userId },
          data: { publicationStatus: 'PUBLISHED', publishedAt: new Date() },
        })
        .catch(() => {});
    } else if (tx.targetType === 'portfolio_profile') {
      await prisma.appPortfolioProfile
        .updateMany({
          where: { id: tx.targetId, userId },
          data: { publicationStatus: 'PUBLISHED', publishedAt: new Date() },
        })
        .catch(() => {});
    } else if (tx.targetType === 'esports_team') {
      await prisma.$executeRawUnsafe(
        `UPDATE "AppEsportsTeam"
         SET "publicationStatus" = 'PUBLISHED', "paymentStatus" = 'PAID', "paymentTransactionId" = $2, "updatedAt" = NOW()
         WHERE "id" = $1::uuid AND "userId" = $3::uuid`,
        tx.targetId,
        tx.id,
        userId
      );
    } else if (tx.targetType === 'emergency_provider') {
      await prisma.emergencyService
        .updateMany({
          where: { id: tx.targetId, ownerId: userId },
          data: {
            verificationStatus: 'APPROVED',
            isVerified: true,
            status: 'ACTIVE',
          },
        })
        .catch(() => {});
    }
    clearHomeCache();
    }
    await activateProfileRankingIfEligible({
      userId,
      transactionId: tx.id,
      pricingKey: tx.pricingKey,
      pricingMode: tx.pricingMode,
      targetType: tx.targetType,
      targetId: tx.targetId,
    });
  }

  await recordAccountHistory(
    userId,
    'PAYMENT_VERIFIED',
    `Paid ₹${tx.amountInr} for ${tx.categoryLabel} (${input.paymentId})`
  ).catch(() => {});

  return {
    verified: true,
    transaction: {
      ...tx,
      status: 'SUCCESS',
      verified: true,
      razorpayPaymentId: input.paymentId,
    },
  };
}

export async function failPaymentOrder(
  userId: string,
  input: { orderId: string; status?: 'FAILED' | 'CANCELLED'; reason?: string }
) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<{ id: string; userId: string; verified: boolean }[]>(
    `SELECT "id", "userId"::text AS "userId", "verified" FROM "AppPaymentTransaction" WHERE "razorpayOrderId" = $1 LIMIT 1`,
    input.orderId
  );
  const tx = rows[0];
  if (!tx) throw new AppError(404, 'Payment order not found.', 'ORDER_NOT_FOUND');
  if (tx.userId !== userId) throw new AppError(403, 'Unauthorized.', 'FORBIDDEN');
  if (tx.verified) return { updated: false, message: 'Transaction already verified.' };

  const nextStatus = input.status === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
  await prisma.$executeRawUnsafe(
    `UPDATE "AppPaymentTransaction" SET "status" = $2, "failureReason" = $3, "updatedAt" = NOW() WHERE "id" = $1::uuid`,
    tx.id,
    nextStatus,
    input.reason || 'Payment cancelled or failed by user'
  );
  return { updated: true, status: nextStatus };
}

export async function getUserPaymentHistory(
  userId: string,
  filters?: { status?: string; fromDate?: string; toDate?: string }
) {
  await ensurePricingTables();
  const clauses: string[] = [`"userId" = $1::uuid`];
  const params: unknown[] = [userId];

  if (filters?.status && filters.status !== 'ALL') {
    params.push(filters.status.toUpperCase());
    clauses.push(`"status" = $${params.length}`);
  }
  if (filters?.fromDate) {
    params.push(filters.fromDate);
    clauses.push(`"createdAt" >= $${params.length}::timestamptz`);
  }
  if (filters?.toDate) {
    params.push(filters.toDate);
    clauses.push(`"createdAt" <= $${params.length}::timestamptz`);
  }

  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      pricingKey: string;
      categoryLabel: string;
      targetType: string;
      targetId: string | null;
      amountInr: number;
      amountPaise: number;
      baseAmountPaise: number;
      platformFeePaise: number;
      taxPaise: number;
      currency: string;
      paymentMethod: string | null;
      receiptNumber: string | null;
      mode: string;
      status: string;
      verified: boolean;
      razorpayOrderId: string;
      razorpayPaymentId: string | null;
      failureReason: string | null;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "pricingKey", "categoryLabel", "targetType", "targetId",
            "amountInr", "amountPaise", "baseAmountPaise", "platformFeePaise", "taxPaise",
            "currency", "paymentMethod", "receiptNumber", "mode", "status", "verified",
            "razorpayOrderId", "razorpayPaymentId", "failureReason", "createdAt"
     FROM "AppPaymentTransaction"
     WHERE ${clauses.join(' AND ')}
     ORDER BY "createdAt" DESC
     LIMIT 100`,
    ...params
  );

  return rows;
}

export async function getUserPaymentById(userId: string, txId: string) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      userId: string;
      pricingKey: string;
      categoryLabel: string;
      targetType: string;
      targetId: string | null;
      amountInr: number;
      amountPaise: number;
      baseAmountPaise: number;
      platformFeePaise: number;
      taxPaise: number;
      currency: string;
      paymentMethod: string | null;
      receiptNumber: string | null;
      mode: string;
      status: string;
      verified: boolean;
      razorpayOrderId: string;
      razorpayPaymentId: string | null;
      failureReason: string | null;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "userId"::text, "pricingKey", "categoryLabel", "targetType", "targetId",
            "amountInr", "amountPaise", "baseAmountPaise", "platformFeePaise", "taxPaise",
            "currency", "paymentMethod", "receiptNumber", "mode", "status", "verified",
            "razorpayOrderId", "razorpayPaymentId", "failureReason", "createdAt"
     FROM "AppPaymentTransaction"
     WHERE "id" = $1::uuid AND "userId" = $2::uuid LIMIT 1`,
    txId,
    userId
  );
  if (!rows[0]) throw new AppError(404, 'Transaction not found.', 'NOT_FOUND');
  return rows[0];
}

export async function getCheckoutOrderForRender(orderId: string) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<
    {
      razorpayOrderId: string;
      categoryLabel: string;
      amountPaise: number;
      currency: string;
      status: string;
      mode: string;
      fullName: string | null;
      phoneNumber: string | null;
    }[]
  >(
    `SELECT t."razorpayOrderId", t."categoryLabel", t."amountPaise", t."currency", t."status", t."mode",
            u."fullName", u."phoneNumber"
     FROM "AppPaymentTransaction" t
     LEFT JOIN "AppUsers" u ON u."id" = t."userId"
     WHERE t."razorpayOrderId" = $1
     LIMIT 1`,
    orderId
  );
  const row = rows[0];
  if (!row) {
    throw new AppError(404, 'Payment order not found.', 'ORDER_NOT_FOUND');
  }
  const { keyId } = getRazorpayCredentials();
  return {
    orderId: row.razorpayOrderId,
    categoryLabel: row.categoryLabel,
    amountPaise: row.amountPaise,
    currency: row.currency || 'INR',
    status: row.status,
    mode: row.mode,
    razorpayKeyId: keyId || '',
    customerName: row.fullName || 'UPM App User',
    customerPhone: row.phoneNumber || '',
  };
}

export async function getOrderStatusForUser(userId: string, orderId: string) {
  await ensurePricingTables();
  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      status: string;
      verified: boolean;
      amountInr: number;
      amountPaise: number;
      razorpayOrderId: string;
      razorpayPaymentId: string | null;
      receiptNumber: string | null;
      failureReason: string | null;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "status", "verified", "amountInr", "amountPaise", "razorpayOrderId",
            "razorpayPaymentId", "receiptNumber", "failureReason", "createdAt"
     FROM "AppPaymentTransaction"
     WHERE "razorpayOrderId" = $1 AND "userId" = $2::uuid LIMIT 1`,
    orderId,
    userId
  );
  if (!rows[0]) throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  return rows[0];
}

export async function handleRazorpayWebhook(
  payload: Record<string, unknown>,
  signature?: string
) {
  await ensurePricingTables();
  const { webhookSecret } = getRazorpayCredentials();
  if (!webhookSecret) {
    throw new AppError(503, 'Webhook secret is not configured.', 'WEBHOOK_NOT_CONFIGURED');
  }
  const rawString = JSON.stringify(payload);
  const expected = crypto.createHmac('sha256', webhookSecret).update(rawString).digest('hex');
  const sig = signature || '';
  const valid =
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!valid) {
    throw new AppError(400, 'Invalid webhook signature.', 'INVALID_WEBHOOK_SIGNATURE');
  }

  const eventName = String(payload.event || '');
  const eventId = String((payload as { event_id?: string }).event_id || `${eventName}_${Date.now()}`);

  const dup = await prisma.$queryRawUnsafe<{ id: string }[]>(
    `SELECT "id"::text FROM "AppPaymentTransaction" WHERE "webhookEventId" = $1 LIMIT 1`,
    eventId
  );
  if (dup[0]) return { processed: true, duplicate: true };

  const entity = (payload as { payload?: { payment?: { entity?: Record<string, unknown> } } }).payload?.payment?.entity;
  const orderId = typeof entity?.order_id === 'string' ? entity.order_id : '';
  const paymentId = typeof entity?.id === 'string' ? entity.id : '';
  const method = typeof entity?.method === 'string' ? entity.method : null;

  if (!orderId) return { processed: false };

  if (eventName === 'payment.captured') {
    const rzpFee = typeof entity?.fee === 'number' ? Math.max(0, Math.round(entity.fee)) : 0;
    const rzpTax = typeof entity?.tax === 'number' ? Math.max(0, Math.round(entity.tax)) : 0;
    await prisma.$executeRawUnsafe(
      `UPDATE "AppPaymentTransaction"
       SET "status" = 'SUCCESS', "verified" = TRUE, "razorpayPaymentId" = COALESCE($2, "razorpayPaymentId"),
           "paymentMethod" = COALESCE($3, "paymentMethod"), "webhookEventId" = $4,
           "razorpayFeePaise" = $5, "razorpayTaxPaise" = $6, "updatedAt" = NOW()
       WHERE "razorpayOrderId" = $1`,
      orderId,
      paymentId || null,
      method,
      eventId,
      rzpFee,
      rzpTax
    );
    const txRows = await prisma.$queryRawUnsafe<{
      id: string;
      userId: string;
      pricingKey: string;
      pricingMode: string;
      targetType: string;
      targetId: string | null;
    }[]>(
      `SELECT "id"::text, "userId"::text AS "userId", "pricingKey", COALESCE("pricingMode", 'normal') AS "pricingMode",
              "targetType", "targetId"
       FROM "AppPaymentTransaction" WHERE "razorpayOrderId" = $1 LIMIT 1`,
      orderId
    );
    if (txRows[0]) {
      if (txRows[0].pricingKey !== 'poster_package_10' && txRows[0].pricingKey !== 'tourist_photo_10') {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "AppUserProfileEntitlements" ("userId", "hasLifetimeAccess", "unlockedByTransactionId", "unlockedPricingKey", "unlockedAt")
           VALUES ($1::uuid, TRUE, $2::uuid, $3, NOW())
           ON CONFLICT ("userId") DO UPDATE
           SET "hasLifetimeAccess" = TRUE,
               "unlockedByTransactionId" = COALESCE("AppUserProfileEntitlements"."unlockedByTransactionId", EXCLUDED."unlockedByTransactionId"),
               "unlockedPricingKey" = COALESCE("AppUserProfileEntitlements"."unlockedPricingKey", EXCLUDED."unlockedPricingKey"),
               "unlockedAt" = COALESCE("AppUserProfileEntitlements"."unlockedAt", EXCLUDED."unlockedAt"),
               "updatedAt" = NOW()`,
          txRows[0].userId,
          txRows[0].id,
          txRows[0].pricingKey
        );
      }
      await activateProfileRankingIfEligible({
        userId: txRows[0].userId,
        transactionId: txRows[0].id,
        pricingKey: txRows[0].pricingKey,
        pricingMode: txRows[0].pricingMode,
        targetType: txRows[0].targetType,
        targetId: txRows[0].targetId,
      });
    }
  } else if (eventName === 'payment.failed') {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppPaymentTransaction"
       SET "status" = 'FAILED', "webhookEventId" = $2, "failureReason" = 'Payment failed via Razorpay webhook', "updatedAt" = NOW()
       WHERE "razorpayOrderId" = $1 AND "verified" = FALSE`,
      orderId,
      eventId
    );
  } else if (eventName === 'refund.processed') {
    await prisma.$executeRawUnsafe(
      `UPDATE "AppPaymentTransaction"
       SET "status" = 'REFUNDED', "webhookEventId" = $2, "updatedAt" = NOW()
       WHERE "razorpayOrderId" = $1`,
      orderId,
      eventId
    );
  }

  return { processed: true, event: eventName };
}

export async function getAdminPricingOverview() {
  await ensurePricingTables();
  const [prices, transactions, creditsSummary, platformConfig, catalogCounts, rankings] = await Promise.all([
    listCategoryPrices(true),
    prisma.$queryRawUnsafe<
      {
        id: string;
        userId: string;
        pricingKey: string;
        pricingMode: string;
        categoryLabel: string;
        targetType: string;
        targetId: string | null;
        amountInr: number;
        amountPaise: number;
        baseAmountPaise: number;
        platformFeePaise: number;
        taxPaise: number;
        paymentMethod: string | null;
        receiptNumber: string | null;
        mode: string;
        status: string;
        verified: boolean;
        razorpayOrderId: string;
        razorpayPaymentId: string | null;
        failureReason: string | null;
        createdAt: string;
      }[]
    >(
      `SELECT "id"::text, "userId"::text AS "userId", "pricingKey", COALESCE("pricingMode", 'normal') AS "pricingMode",
              "categoryLabel", "targetType", "targetId",
              "amountInr", "amountPaise", "baseAmountPaise", "platformFeePaise", "taxPaise",
              "razorpayFeePaise", "razorpayTaxPaise", "paymentMethod",
              "receiptNumber", "mode", "status", "verified", "razorpayOrderId", "razorpayPaymentId", "failureReason", "createdAt"
       FROM "AppPaymentTransaction"
       ORDER BY "createdAt" DESC
       LIMIT 100`
    ),
    prisma.$queryRawUnsafe<
      { userId: string; remainingCredits: number; totalPurchasedCredits: number; updatedAt: string }[]
    >(
      `SELECT "userId"::text AS "userId", "remainingCredits", "totalPurchasedCredits", "updatedAt"
       FROM "AppUserPosterCredits"
       ORDER BY "updatedAt" DESC
       LIMIT 100`
    ),
    getPlatformFeeConfig(),
    getAdminCatalogCounts(),
    prisma.$queryRawUnsafe<
      {
        id: string;
        targetType: string;
        targetId: string;
        pricingKey: string;
        categoryKey: string;
        district: string;
        userId: string;
        rankingSequence: number;
        paymentTransactionId: string | null;
        isActive: boolean;
        activatedAt: string;
      }[]
    >(
      `SELECT "id"::text, "targetType", "targetId", "pricingKey", "categoryKey", "district",
              "userId"::text AS "userId", "rankingSequence"::int AS "rankingSequence",
              "paymentTransactionId"::text AS "paymentTransactionId", "isActive", "activatedAt"
       FROM "AppProfileRankings"
       ORDER BY "rankingSequence" ASC
       LIMIT 200`
    ),
  ]);

  const successful = transactions.filter((t) => t.status === 'SUCCESS');
  const failed = transactions.filter((t) => t.status === 'FAILED' || t.status === 'CANCELLED');
  const pending = transactions.filter((t) => t.status === 'PENDING');
  const teamPurchases = transactions.filter((t) => t.pricingKey === 'career_esports_team');
  const totalRevenueInr = successful.reduce((sum, t) => sum + Number(t.amountInr || 0), 0);
  const totalCustomerCollectionsPaise = successful.reduce(
    (sum, t) => sum + Number(t.amountPaise || Number(t.amountInr || 0) * 100),
    0
  );
  const totalCustomerCollectionsInr = Number((totalCustomerCollectionsPaise / 100).toFixed(2));
  const totalPlatformFeePaise = successful.reduce(
    (sum, t) => sum + Number(t.platformFeePaise || 0),
    0
  );
  const totalPlatformFeeInr = Number((totalPlatformFeePaise / 100).toFixed(2));
  const totalRazorpayFeePaise = successful.reduce(
    (sum, t) => sum + Number((t as { razorpayFeePaise?: number }).razorpayFeePaise || 0),
    0
  );
  const totalRazorpayTaxPaise = successful.reduce(
    (sum, t) => sum + Number((t as { razorpayTaxPaise?: number }).razorpayTaxPaise || 0),
    0
  );
  const netSettlementPaise =
    totalCustomerCollectionsPaise - totalRazorpayFeePaise - totalRazorpayTaxPaise;
  const netSettlementInr = Number((netSettlementPaise / 100).toFixed(2));

  const suspiciousAlerts = transactions.filter(
    (t) =>
      (t.failureReason || '').toLowerCase().includes('signature') ||
      (t.status === 'FAILED' &&
        transactions.filter((x) => x.userId === t.userId && x.status === 'FAILED').length >= 3)
  );

  return {
    prices,
    platformConfig,
    catalogCounts,
    stats: {
      totalRevenueInr,
      totalCustomerCollectionsPaise,
      totalCustomerCollectionsInr,
      totalPlatformFeePaise,
      totalPlatformFeeInr,
      totalRazorpayFeePaise,
      totalRazorpayFeeInr: Number((totalRazorpayFeePaise / 100).toFixed(2)),
      totalRazorpayTaxPaise,
      totalRazorpayTaxInr: Number((totalRazorpayTaxPaise / 100).toFixed(2)),
      netSettlementPaise,
      netSettlementInr,
      successfulCount: successful.length,
      failedCount: failed.length,
      pendingCount: pending.length,
      teamPurchasesCount: teamPurchases.length,
      suspiciousCount: suspiciousAlerts.length,
      totalCreditsIssued: creditsSummary.reduce(
        (s, c) => s + Number(c.totalPurchasedCredits || 0),
        0
      ),
    },
    transactions,
    rankings,
    creditsSummary,
    teamPurchases,
    suspiciousAlerts,
  };
}

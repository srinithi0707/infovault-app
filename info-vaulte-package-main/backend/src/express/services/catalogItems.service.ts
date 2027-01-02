import { randomUUID } from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export const MAX_CATALOG_ITEMS = 5;

let catalogTablesReady = false;
let catalogTablesPromise: Promise<void> | null = null;

export async function ensureCatalogTables(): Promise<void> {
  if (catalogTablesReady) return;
  if (catalogTablesPromise) return catalogTablesPromise;

  catalogTablesPromise = (async () => {
    const colCheck = await prisma
      .$queryRawUnsafe<{ cnt: number }[]>(
        `SELECT COUNT(*)::int AS "cnt"
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND (
             (table_name = 'AppBusinessProducts' AND column_name = 'description')
             OR (table_name = 'AppBusinessServices' AND column_name = 'id')
             OR (table_name = 'AppCareerAchievements' AND column_name = 'id')
           )`
      )
      .catch(() => [{ cnt: 0 }]);

    if ((colCheck[0]?.cnt ?? 0) >= 3) {
      catalogTablesReady = true;
      return;
    }

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppBusinessProducts" (
        "id" UUID PRIMARY KEY,
        "businessProfileId" UUID NOT NULL REFERENCES "BusinessProfiles"("id") ON DELETE CASCADE,
        "userId" UUID NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
        "name" TEXT NOT NULL,
        "pricePaise" INTEGER NOT NULL CHECK ("pricePaise" >= 0),
        "description" TEXT,
        "imageUrl" TEXT,
        "sortOrder" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppBusinessProducts_biz_sort_idx" ON "AppBusinessProducts"("businessProfileId", "sortOrder");
    `);
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "AppBusinessProducts" ADD COLUMN IF NOT EXISTS "description" TEXT;
    `);
    await prisma.$executeRawUnsafe(`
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
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppBusinessServices_biz_sort_idx" ON "AppBusinessServices"("businessProfileId", "sortOrder");
    `);
    await prisma.$executeRawUnsafe(`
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
    `);
    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "AppCareerAchievements_port_sort_idx" ON "AppCareerAchievements"("portfolioProfileId", "sortOrder");
    `);
    catalogTablesReady = true;
  })().finally(() => {
    catalogTablesPromise = null;
  });

  return catalogTablesPromise;
}

function isUuid(v: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

function isTaxiOrTransportBusiness(
  category?: string | null,
  subCategory?: string | null,
  businessCategory?: string | null
): boolean {
  const cat = String(category || '').trim().toLowerCase();
  const combined = [category, subCategory, businessCategory]
    .map((p) => String(p || '').trim().toLowerCase())
    .join(' ');
  return (
    cat === 'services' ||
    cat === 'service' ||
    cat === 'events' ||
    cat === 'tourist' ||
    cat === 'education' ||
    cat === 'clubs' ||
    cat === 'real_estate' ||
    combined.includes('transport') ||
    combined.includes('taxi') ||
    combined.includes('travels') ||
    combined.includes('tourist_bus')
  );
}

async function assertBusinessOwner(businessId: string, userId: string) {
  if (!isUuid(businessId)) throw new AppError(400, 'Invalid business profile ID.', 'INVALID_ID');
  const biz = await prisma.businessProfile.findUnique({
    where: { id: businessId },
    select: { id: true, userId: true, category: true, subCategory: true, businessCategory: true },
  });
  if (!biz) throw new AppError(404, 'Business profile not found.', 'NOT_FOUND');
  if (biz.userId !== userId) throw new AppError(403, 'Not authorized to modify this business.', 'FORBIDDEN');
  return biz;
}

async function assertPortfolioOwner(portfolioId: string, userId: string) {
  if (!isUuid(portfolioId)) throw new AppError(400, 'Invalid portfolio profile ID.', 'INVALID_ID');
  const port = await prisma.appPortfolioProfile.findUnique({
    where: { id: portfolioId },
    select: { id: true, userId: true },
  });
  if (!port) throw new AppError(404, 'Portfolio profile not found.', 'NOT_FOUND');
  if (port.userId !== userId) throw new AppError(403, 'Not authorized to modify this profile.', 'FORBIDDEN');
}

// ---------- BUSINESS PRODUCTS (MAX 5) ----------

export async function listBusinessProducts(businessId: string) {
  await ensureCatalogTables();
  if (!isUuid(businessId)) return [];
  return prisma.$queryRawUnsafe<
    {
      id: string;
      businessProfileId: string;
      name: string;
      pricePaise: number;
      description: string | null;
      imageUrl: string | null;
      sortOrder: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "businessProfileId"::text, "name", "pricePaise", "description", "imageUrl", "sortOrder", "createdAt"
     FROM "AppBusinessProducts"
     WHERE "businessProfileId" = $1::uuid
     ORDER BY "sortOrder" ASC, "createdAt" ASC`,
    businessId
  );
}

export async function createBusinessProduct(
  businessId: string,
  userId: string,
  input: { name: string; priceInr: number; description?: string | null; imageUrl?: string | null }
) {
  await ensureCatalogTables();
  const biz = await assertBusinessOwner(businessId, userId);
  if (isTaxiOrTransportBusiness(biz.category, biz.subCategory, biz.businessCategory)) {
    throw new AppError(
      400,
      'Products are not supported for Taxi and Transport categories.',
      'PRODUCT_NOT_ALLOWED_FOR_CATEGORY'
    );
  }

  const existing = await listBusinessProducts(businessId);
  if (existing.length >= MAX_CATALOG_ITEMS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CATALOG_ITEMS} products allowed per business profile.`,
      'PRODUCT_LIMIT_REACHED'
    );
  }

  const id = randomUUID();
  const pricePaise = Math.max(0, Math.round(Number(input.priceInr) * 100));
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppBusinessProducts" ("id", "businessProfileId", "userId", "name", "pricePaise", "description", "imageUrl", "sortOrder")
     VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8)`,
    id,
    businessId,
    userId,
    input.name.trim(),
    pricePaise,
    input.description?.trim() || null,
    input.imageUrl?.trim() || null,
    existing.length
  );

  const rows = await listBusinessProducts(businessId);
  return rows.find((r) => r.id === id) || rows[rows.length - 1];
}

export async function updateBusinessProduct(
  businessId: string,
  productId: string,
  userId: string,
  input: { name?: string; priceInr?: number; description?: string | null; imageUrl?: string | null }
) {
  await ensureCatalogTables();
  const biz = await assertBusinessOwner(businessId, userId);
  if (isTaxiOrTransportBusiness(biz.category, biz.subCategory, biz.businessCategory)) {
    throw new AppError(
      400,
      'Products are not supported for Taxi and Transport categories.',
      'PRODUCT_NOT_ALLOWED_FOR_CATEGORY'
    );
  }
  if (!isUuid(productId)) throw new AppError(400, 'Invalid product ID.', 'INVALID_ID');

  const current = await prisma.$queryRawUnsafe<{ id: string; name: string; pricePaise: number; description: string | null; imageUrl: string | null }[]>(
    `SELECT "id"::text, "name", "pricePaise", "description", "imageUrl" FROM "AppBusinessProducts"
     WHERE "id" = $1::uuid AND "businessProfileId" = $2::uuid AND "userId" = $3::uuid LIMIT 1`,
    productId,
    businessId,
    userId
  );
  if (!current[0]) throw new AppError(404, 'Product not found.', 'NOT_FOUND');

  const nextName = input.name !== undefined ? input.name.trim() : current[0].name;
  const nextPrice =
    input.priceInr !== undefined
      ? Math.max(0, Math.round(Number(input.priceInr) * 100))
      : current[0].pricePaise;
  const nextDesc =
    input.description !== undefined
      ? input.description?.trim() || null
      : current[0].description;
  const nextImg = input.imageUrl !== undefined ? input.imageUrl?.trim() || null : current[0].imageUrl;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppBusinessProducts" SET "name" = $2, "pricePaise" = $3, "description" = $4, "imageUrl" = $5, "updatedAt" = NOW()
     WHERE "id" = $1::uuid AND "userId" = $6::uuid`,
    productId,
    nextName,
    nextPrice,
    nextDesc,
    nextImg,
    userId
  );
  const rows = await listBusinessProducts(businessId);
  return rows.find((r) => r.id === productId);
}

export async function deleteBusinessProduct(
  businessId: string,
  productId: string,
  userId: string
) {
  await ensureCatalogTables();
  const biz = await assertBusinessOwner(businessId, userId);
  if (isTaxiOrTransportBusiness(biz.category, biz.subCategory, biz.businessCategory)) {
    throw new AppError(
      400,
      'Products are not supported for Taxi and Transport categories.',
      'PRODUCT_NOT_ALLOWED_FOR_CATEGORY'
    );
  }
  if (!isUuid(productId)) throw new AppError(400, 'Invalid product ID.', 'INVALID_ID');
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AppBusinessProducts" WHERE "id" = $1::uuid AND "businessProfileId" = $2::uuid AND "userId" = $3::uuid`,
    productId,
    businessId,
    userId
  );
  return { deleted: true };
}

// ---------- BUSINESS SERVICES OFFERED (MAX 5) ----------

export async function listBusinessServices(businessId: string) {
  await ensureCatalogTables();
  if (!isUuid(businessId)) return [];
  return prisma.$queryRawUnsafe<
    {
      id: string;
      businessProfileId: string;
      name: string;
      pricePaise: number;
      isStartingPrice: boolean;
      imageUrl: string | null;
      sortOrder: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "businessProfileId"::text, "name", "pricePaise", "isStartingPrice", "imageUrl", "sortOrder", "createdAt"
     FROM "AppBusinessServices"
     WHERE "businessProfileId" = $1::uuid
     ORDER BY "sortOrder" ASC, "createdAt" ASC`,
    businessId
  );
}

export async function createBusinessServiceItem(
  businessId: string,
  userId: string,
  input: {
    name: string;
    priceInr: number;
    isStartingPrice?: boolean;
    imageUrl?: string | null;
  }
) {
  await ensureCatalogTables();
  await assertBusinessOwner(businessId, userId);

  const existing = await listBusinessServices(businessId);
  if (existing.length >= MAX_CATALOG_ITEMS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CATALOG_ITEMS} services allowed per service profile.`,
      'SERVICE_LIMIT_REACHED'
    );
  }

  const id = randomUUID();
  const pricePaise = Math.max(0, Math.round(Number(input.priceInr) * 100));
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppBusinessServices" ("id", "businessProfileId", "userId", "name", "pricePaise", "isStartingPrice", "imageUrl", "sortOrder")
     VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8)`,
    id,
    businessId,
    userId,
    input.name.trim(),
    pricePaise,
    Boolean(input.isStartingPrice),
    input.imageUrl?.trim() || null,
    existing.length
  );
  const rows = await listBusinessServices(businessId);
  return rows.find((r) => r.id === id) || rows[rows.length - 1];
}

export async function updateBusinessServiceItem(
  businessId: string,
  serviceId: string,
  userId: string,
  input: {
    name?: string;
    priceInr?: number;
    isStartingPrice?: boolean;
    imageUrl?: string | null;
  }
) {
  await ensureCatalogTables();
  await assertBusinessOwner(businessId, userId);
  if (!isUuid(serviceId)) throw new AppError(400, 'Invalid service ID.', 'INVALID_ID');

  const current = await prisma.$queryRawUnsafe<
    { id: string; name: string; pricePaise: number; isStartingPrice: boolean; imageUrl: string | null }[]
  >(
    `SELECT "id"::text, "name", "pricePaise", "isStartingPrice", "imageUrl" FROM "AppBusinessServices"
     WHERE "id" = $1::uuid AND "businessProfileId" = $2::uuid AND "userId" = $3::uuid LIMIT 1`,
    serviceId,
    businessId,
    userId
  );
  if (!current[0]) throw new AppError(404, 'Service item not found.', 'NOT_FOUND');

  const nextName = input.name !== undefined ? input.name.trim() : current[0].name;
  const nextPrice =
    input.priceInr !== undefined
      ? Math.max(0, Math.round(Number(input.priceInr) * 100))
      : current[0].pricePaise;
  const nextStarting =
    input.isStartingPrice !== undefined ? Boolean(input.isStartingPrice) : current[0].isStartingPrice;
  const nextImg = input.imageUrl !== undefined ? input.imageUrl?.trim() || null : current[0].imageUrl;

  await prisma.$executeRawUnsafe(
    `UPDATE "AppBusinessServices" SET "name" = $2, "pricePaise" = $3, "isStartingPrice" = $4, "imageUrl" = $5, "updatedAt" = NOW()
     WHERE "id" = $1::uuid AND "userId" = $6::uuid`,
    serviceId,
    nextName,
    nextPrice,
    nextStarting,
    nextImg,
    userId
  );
  const rows = await listBusinessServices(businessId);
  return rows.find((r) => r.id === serviceId);
}

export async function deleteBusinessServiceItem(
  businessId: string,
  serviceId: string,
  userId: string
) {
  await ensureCatalogTables();
  await assertBusinessOwner(businessId, userId);
  if (!isUuid(serviceId)) throw new AppError(400, 'Invalid service ID.', 'INVALID_ID');
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AppBusinessServices" WHERE "id" = $1::uuid AND "businessProfileId" = $2::uuid AND "userId" = $3::uuid`,
    serviceId,
    businessId,
    userId
  );
  return { deleted: true };
}

// ---------- CAREER ACHIEVEMENTS (MAX 5 + LEGACY PROJECTS MIGRATION) ----------

export async function listCareerAchievements(portfolioId: string) {
  await ensureCatalogTables();
  if (!isUuid(portfolioId)) return [];

  const rows = await prisma.$queryRawUnsafe<
    {
      id: string;
      portfolioProfileId: string;
      title: string;
      description: string | null;
      imageUrl: string | null;
      achievedDate: string | null;
      sortOrder: number;
      createdAt: string;
    }[]
  >(
    `SELECT "id"::text, "portfolioProfileId"::text, "title", "description", "imageUrl", "achievedDate", "sortOrder", "createdAt"
     FROM "AppCareerAchievements"
     WHERE "portfolioProfileId" = $1::uuid
     ORDER BY "sortOrder" ASC, "createdAt" ASC`,
    portfolioId
  );

  if (rows.length > 0) return rows;

  // Preserve & map legacy portfolioDetails.projects -> Achievements automatically if table has none yet
  const port = await prisma.appPortfolioProfile.findUnique({
    where: { id: portfolioId },
    select: { userId: true, portfolioDetails: true },
  });
  const details = (port?.portfolioDetails || {}) as {
    projects?: { name?: string; title?: string; description?: string; imageUrl?: string; date?: string }[];
    achievementsList?: { title?: string; description?: string; imageUrl?: string; achievedDate?: string }[];
  };
  const legacy = Array.isArray(details.achievementsList) && details.achievementsList.length > 0
    ? details.achievementsList
    : Array.isArray(details.projects)
      ? details.projects
      : [];

  if (!port || legacy.length === 0) return [];

  const migrated: typeof rows = [];
  for (let i = 0; i < Math.min(legacy.length, MAX_CATALOG_ITEMS); i++) {
    const item = legacy[i];
    const title = String((item as { title?: string; name?: string }).title || (item as { name?: string }).name || '').trim();
    if (!title) continue;
    const id = randomUUID();
    const desc = item.description ? String(item.description).trim() : null;
    const img = item.imageUrl ? String(item.imageUrl).trim() : null;
    const dt = (item as { achievedDate?: string; date?: string }).achievedDate || (item as { date?: string }).date || null;
    await prisma.$executeRawUnsafe(
      `INSERT INTO "AppCareerAchievements" ("id", "portfolioProfileId", "userId", "title", "description", "imageUrl", "achievedDate", "sortOrder")
       VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8)
       ON CONFLICT ("id") DO NOTHING`,
      id,
      portfolioId,
      port.userId,
      title,
      desc,
      img,
      dt,
      i
    );
    migrated.push({
      id,
      portfolioProfileId: portfolioId,
      title,
      description: desc,
      imageUrl: img,
      achievedDate: dt,
      sortOrder: i,
      createdAt: new Date().toISOString(),
    });
  }
  return migrated;
}

export async function createCareerAchievement(
  portfolioId: string,
  userId: string,
  input: {
    title: string;
    description?: string | null;
    imageUrl?: string | null;
    achievedDate?: string | null;
  }
) {
  await ensureCatalogTables();
  await assertPortfolioOwner(portfolioId, userId);

  const existing = await listCareerAchievements(portfolioId);
  if (existing.length >= MAX_CATALOG_ITEMS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CATALOG_ITEMS} achievements allowed per career profile.`,
      'ACHIEVEMENT_LIMIT_REACHED'
    );
  }

  const id = randomUUID();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppCareerAchievements" ("id", "portfolioProfileId", "userId", "title", "description", "imageUrl", "achievedDate", "sortOrder")
     VALUES ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8)`,
    id,
    portfolioId,
    userId,
    input.title.trim(),
    input.description?.trim() || null,
    input.imageUrl?.trim() || null,
    input.achievedDate?.trim() || null,
    existing.length
  );
  const rows = await listCareerAchievements(portfolioId);
  return rows.find((r) => r.id === id) || rows[rows.length - 1];
}

export async function updateCareerAchievement(
  portfolioId: string,
  achievementId: string,
  userId: string,
  input: {
    title?: string;
    description?: string | null;
    imageUrl?: string | null;
    achievedDate?: string | null;
  }
) {
  await ensureCatalogTables();
  await assertPortfolioOwner(portfolioId, userId);
  if (!isUuid(achievementId)) throw new AppError(400, 'Invalid achievement ID.', 'INVALID_ID');

  const current = await prisma.$queryRawUnsafe<
    { id: string; title: string; description: string | null; imageUrl: string | null; achievedDate: string | null }[]
  >(
    `SELECT "id"::text, "title", "description", "imageUrl", "achievedDate" FROM "AppCareerAchievements"
     WHERE "id" = $1::uuid AND "portfolioProfileId" = $2::uuid AND "userId" = $3::uuid LIMIT 1`,
    achievementId,
    portfolioId,
    userId
  );
  if (!current[0]) throw new AppError(404, 'Achievement not found.', 'NOT_FOUND');

  await prisma.$executeRawUnsafe(
    `UPDATE "AppCareerAchievements"
     SET "title" = $2, "description" = $3, "imageUrl" = $4, "achievedDate" = $5, "updatedAt" = NOW()
     WHERE "id" = $1::uuid AND "userId" = $6::uuid`,
    achievementId,
    input.title !== undefined ? input.title.trim() : current[0].title,
    input.description !== undefined ? input.description?.trim() || null : current[0].description,
    input.imageUrl !== undefined ? input.imageUrl?.trim() || null : current[0].imageUrl,
    input.achievedDate !== undefined ? input.achievedDate?.trim() || null : current[0].achievedDate,
    userId
  );
  const rows = await listCareerAchievements(portfolioId);
  return rows.find((r) => r.id === achievementId);
}

export async function deleteCareerAchievement(
  portfolioId: string,
  achievementId: string,
  userId: string
) {
  await ensureCatalogTables();
  await assertPortfolioOwner(portfolioId, userId);
  if (!isUuid(achievementId)) throw new AppError(400, 'Invalid achievement ID.', 'INVALID_ID');
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AppCareerAchievements" WHERE "id" = $1::uuid AND "portfolioProfileId" = $2::uuid AND "userId" = $3::uuid`,
    achievementId,
    portfolioId,
    userId
  );
  return { deleted: true };
}

export async function getAdminCatalogCounts() {
  await ensureCatalogTables();
  const [prodRows, svcRows, achRows] = await Promise.all([
    prisma.$queryRawUnsafe<{ cnt: bigint | number }[]>(`SELECT COUNT(*)::int AS "cnt" FROM "AppBusinessProducts"`),
    prisma.$queryRawUnsafe<{ cnt: bigint | number }[]>(`SELECT COUNT(*)::int AS "cnt" FROM "AppBusinessServices"`),
    prisma.$queryRawUnsafe<{ cnt: bigint | number }[]>(`SELECT COUNT(*)::int AS "cnt" FROM "AppCareerAchievements"`),
  ]);
  return {
    productsCount: Number(prodRows[0]?.cnt ?? 0),
    servicesCount: Number(svcRows[0]?.cnt ?? 0),
    achievementsCount: Number(achRows[0]?.cnt ?? 0),
  };
}

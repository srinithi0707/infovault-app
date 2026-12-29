-- StoreMate Nearby GPS ServiceProvider & Category Migration

CREATE TABLE IF NOT EXISTS "NearbyCategory" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "parentCategoryId" TEXT,
  "isEmergency" INTEGER NOT NULL DEFAULT 0,
  "isActive" INTEGER NOT NULL DEFAULT 1,
  "sortOrder" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "ServiceProvider" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "accountId" TEXT NOT NULL,
  "businessName" TEXT NOT NULL,
  "categoryId" TEXT NOT NULL,
  "subCategoryId" TEXT,
  "description" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "image" TEXT,
  "address" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "locality" TEXT,
  "latitude" REAL,
  "longitude" REAL,
  "isActive" INTEGER NOT NULL DEFAULT 1,
  "availabilityStatus" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("categoryId") REFERENCES "NearbyCategory"("id")
);

CREATE INDEX IF NOT EXISTS "idx_srv_provider_cat_dist" ON "ServiceProvider"("categoryId", "district");
CREATE INDEX IF NOT EXISTS "idx_srv_provider_coords" ON "ServiceProvider"("latitude", "longitude");

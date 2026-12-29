-- StoreMate Account, BusinessProfile, PortfolioProfile, AccountHistory & Sessions Migration

CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'INACTIVE');

CREATE TABLE "Users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "fullName" TEXT NOT NULL,
  "phoneNumber" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
  "accountStatus" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Users_phoneNumber_key" UNIQUE ("phoneNumber"),
  CONSTRAINT "Users_username_key" UNIQUE ("username")
);
CREATE INDEX "Users_accountStatus_idx" ON "Users"("accountStatus");

CREATE TABLE "BusinessProfiles" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "businessName" TEXT NOT NULL,
  "businessCategory" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "subCategory" TEXT,
  "description" TEXT NOT NULL,
  "contactNumber" TEXT NOT NULL,
  "whatsappNumber" TEXT,
  "email" TEXT,
  "address" TEXT,
  "district" TEXT NOT NULL,
  "locality" TEXT,
  "profileImage" TEXT,
  "socialLinks" JSONB,
  "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
  "publishedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BusinessProfiles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "BusinessProfiles_userId_key" UNIQUE ("userId"),
  CONSTRAINT "BusinessProfiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "BusinessProfiles_publicationStatus_category_idx" ON "BusinessProfiles"("publicationStatus", "category");
CREATE INDEX "BusinessProfiles_publicationStatus_district_idx" ON "BusinessProfiles"("publicationStatus", "district");

CREATE TABLE "PortfolioProfiles" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "fullName" TEXT NOT NULL,
  "profession" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "subCategory" TEXT,
  "description" TEXT NOT NULL,
  "contactNumber" TEXT NOT NULL,
  "whatsappNumber" TEXT,
  "email" TEXT,
  "location" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "locality" TEXT,
  "profileImage" TEXT,
  "portfolioDetails" JSONB,
  "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
  "publishedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PortfolioProfiles_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PortfolioProfiles_userId_key" UNIQUE ("userId"),
  CONSTRAINT "PortfolioProfiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "PortfolioProfiles_publicationStatus_category_idx" ON "PortfolioProfiles"("publicationStatus", "category");
CREATE INDEX "PortfolioProfiles_publicationStatus_district_idx" ON "PortfolioProfiles"("publicationStatus", "district");

CREATE TABLE "AccountHistory" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "activityType" TEXT NOT NULL,
  "activityDescription" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccountHistory_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AccountHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "AccountHistory_userId_createdAt_idx" ON "AccountHistory"("userId", "createdAt");

CREATE TABLE "Sessions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "refreshTokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Sessions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Sessions_userId_idx" ON "Sessions"("userId");
CREATE INDEX "Sessions_expiresAt_idx" ON "Sessions"("expiresAt");

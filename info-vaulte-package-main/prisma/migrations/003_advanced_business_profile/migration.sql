-- StoreMate Advanced Business Profile Detail System Migration

ALTER TABLE "Shop" ADD COLUMN "coverImagesJson" TEXT;
ALTER TABLE "Shop" ADD COLUMN "brandName" TEXT;
ALTER TABLE "Shop" ADD COLUMN "aboutIntro" TEXT;
ALTER TABLE "Shop" ADD COLUMN "brandStory" TEXT;
ALTER TABLE "Shop" ADD COLUMN "servicesSummary" TEXT;
ALTER TABLE "Shop" ADD COLUMN "specialties" TEXT;
ALTER TABLE "Shop" ADD COLUMN "experience" TEXT;
ALTER TABLE "Shop" ADD COLUMN "achievements" TEXT;

CREATE TABLE IF NOT EXISTS "BusinessPost" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "businessId" TEXT NOT NULL,
  "authorId" TEXT NOT NULL,
  "postType" TEXT NOT NULL DEFAULT 'update',
  "caption" TEXT NOT NULL,
  "mediaUrl" TEXT,
  "mediaType" TEXT,
  "likesCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("businessId") REFERENCES "Shop"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "idx_bpost_business" ON "BusinessPost"("businessId", "createdAt");

CREATE TABLE IF NOT EXISTS "BusinessPostLike" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "postId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE ("postId", "userId"),
  FOREIGN KEY ("postId") REFERENCES "BusinessPost"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "BusinessPostComment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "postId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "userName" TEXT NOT NULL,
  "commentText" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("postId") REFERENCES "BusinessPost"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "BusinessProject" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "businessId" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "shortDescription" TEXT NOT NULL,
  "fullDescription" TEXT,
  "coverImageUrl" TEXT NOT NULL,
  "status" TEXT,
  "completionDate" TEXT,
  "servicesUsedJson" TEXT,
  "videoUrl" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("businessId") REFERENCES "Shop"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "BusinessProjectImage" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "caption" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY ("projectId") REFERENCES "BusinessProject"("id") ON DELETE CASCADE
);

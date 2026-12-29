-- StoreMate Complete Category-Based Profile & Data Management System Migration

ALTER TABLE "Shop" ADD COLUMN "shopCategory" TEXT;

CREATE TABLE IF NOT EXISTS "Category" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "slug" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "isActive" INTEGER NOT NULL DEFAULT 1,
  "sortOrder" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "District" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "code" TEXT NOT NULL UNIQUE,
  "isActive" INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS "CategoryProfile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ownerId" TEXT NOT NULL,
  "categoryKey" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "district" TEXT,
  "membershipId" TEXT,
  "approvalStatus" TEXT NOT NULL DEFAULT 'DRAFT',
  "isPublished" INTEGER NOT NULL DEFAULT 0,
  "rejectionReason" TEXT,
  "submittedAt" TEXT,
  "approvedAt" TEXT,
  "approvedBy" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS "idx_category_profile_owner" ON "CategoryProfile"("ownerId");
CREATE INDEX IF NOT EXISTS "idx_category_profile_cat_status" ON "CategoryProfile"("categoryKey", "approvalStatus");
CREATE INDEX IF NOT EXISTS "idx_category_profile_district" ON "CategoryProfile"("district");

CREATE TABLE IF NOT EXISTS "ServiceProfile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL UNIQUE,
  "businessName" TEXT NOT NULL,
  "serviceCategory" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "imageUrl" TEXT,
  "servicesOffered" TEXT NOT NULL,
  "pricing" TEXT,
  "workingHours" TEXT,
  "phoneNumber" TEXT,
  "whatsappNumber" TEXT,
  "socialLinksJson" TEXT,
  "district" TEXT,
  "city" TEXT,
  "area" TEXT,
  "fullAddress" TEXT,
  "mapUrl" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("profileId") REFERENCES "CategoryProfile"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "TransportProfile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL UNIQUE,
  "businessName" TEXT NOT NULL,
  "transportType" TEXT NOT NULL,
  "vehicleType" TEXT,
  "startingLocation" TEXT NOT NULL,
  "destination" TEXT NOT NULL,
  "intermediateStopsJson" TEXT,
  "routeDescription" TEXT,
  "departureTime" TEXT,
  "arrivalTime" TEXT,
  "operatingDaysJson" TEXT,
  "ticketPrice" TEXT,
  "bookingContact" TEXT,
  "whatsappNumber" TEXT,
  "location" TEXT,
  "district" TEXT,
  "vehicleImagesJson" TEXT,
  "routeInfo" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("profileId") REFERENCES "CategoryProfile"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "GovernmentDepartment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL UNIQUE,
  "departmentName" TEXT NOT NULL,
  "officeName" TEXT NOT NULL,
  "departmentCategory" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "city" TEXT,
  "officeAddress" TEXT,
  "officeDescription" TEXT,
  "officialPhone" TEXT,
  "officialEmail" TEXT,
  "officeTimings" TEXT,
  "officialWebsite" TEXT,
  "mapUrl" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("profileId") REFERENCES "CategoryProfile"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "GovernmentApplication" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "departmentId" TEXT,
  "ownerId" TEXT NOT NULL,
  "applicationName" TEXT NOT NULL,
  "departmentName" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "eligibilityCriteria" TEXT,
  "requiredDocuments" TEXT,
  "applicationFee" TEXT,
  "startDate" TEXT,
  "lastDate" TEXT,
  "officialLink" TEXT NOT NULL,
  "instructions" TEXT,
  "applicationPdfUrl" TEXT,
  "supportingDocsJson" TEXT,
  "contactDetails" TEXT,
  "district" TEXT,
  "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
  "officialSourceUrl" TEXT NOT NULL,
  "lastUpdatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS "GovernmentAnnouncement" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "departmentName" TEXT NOT NULL,
  "district" TEXT,
  "summary" TEXT NOT NULL,
  "officialSourceUrl" TEXT NOT NULL,
  "documentUrl" TEXT,
  "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
  "lastUpdatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS "TrainSchedule" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "ownerId" TEXT NOT NULL,
  "trainName" TEXT NOT NULL,
  "trainNumber" TEXT NOT NULL,
  "trainType" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "startingStation" TEXT NOT NULL,
  "destinationStation" TEXT NOT NULL,
  "departureTime" TEXT NOT NULL,
  "arrivalTime" TEXT NOT NULL,
  "operatingDaysJson" TEXT NOT NULL,
  "platformNumber" TEXT,
  "schedulePdfUrl" TEXT,
  "officialSourceUrl" TEXT,
  "contributorName" TEXT,
  "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
  "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING_APPROVAL',
  "lastUpdatedAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS "TrainStation" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "trainScheduleId" TEXT NOT NULL,
  "stationName" TEXT NOT NULL,
  "arrivalTime" TEXT,
  "departureTime" TEXT,
  "stopOrder" INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY ("trainScheduleId") REFERENCES "TrainSchedule"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "Contributor" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL UNIQUE,
  "fullName" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'CONTRIBUTOR',
  "assignedCategoriesJson" TEXT NOT NULL,
  "assignedDistrictsJson" TEXT NOT NULL,
  "isActive" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS "DistrictAssignment" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "districtId" TEXT,
  "district" TEXT NOT NULL,
  "categoryKey" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'CONTRIBUTOR',
  "assignedBy" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS "ProfileMedia" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "mediaUrl" TEXT NOT NULL,
  "mediaType" TEXT NOT NULL,
  "caption" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("profileId") REFERENCES "CategoryProfile"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "ProfileDocument" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "documentUrl" TEXT NOT NULL,
  "documentType" TEXT NOT NULL DEFAULT 'pdf',
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY ("profileId") REFERENCES "CategoryProfile"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "ContentApproval" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "previousStatus" TEXT,
  "newStatus" TEXT NOT NULL,
  "previousValuesJson" TEXT,
  "currentValuesJson" TEXT,
  "actorId" TEXT NOT NULL,
  "actorRole" TEXT NOT NULL,
  "notes" TEXT,
  "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
);

import { randomBytes } from 'node:crypto';
import { handleClubRoutes } from './clubRoutes.mjs';
import { handleMembershipSystemRoutes } from './membershipSystemRoutes.mjs';
import { handleProfileSystemRoutes } from './profileSystemRoutes.mjs';
import { handleDynamicCategoryRoutes } from './dynamicCategoryRoutes.mjs';

const TAMIL_NADU_DISTRICTS = [
  'Coimbatore', 'Tiruppur', 'Chennai', 'Ariyalur', 'Chengalpattu',
  'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi',
  'Kancheepuram', 'Kanniyakumari', 'Karur', 'Krishnagiri', 'Madurai',
  'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur',
  'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga',
  'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli',
  'Tirunelveli', 'Tirupathur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
  'Vellore', 'Viluppuram', 'Virudhunagar',
];

const CATEGORIES = [
  ['shops', 'Shops', 'Local retail stores, showrooms & businesses', 1],
  ['services', 'Services', 'Skilled technicians, agencies & local services', 2],
  ['transport', 'Transport & Travels', 'Buses, taxis, autos, rentals & logistics', 3],
  ['government', 'Government', 'Government offices, applications & public notices', 4],
  ['trains', 'Local Train Information', 'District-level local & passenger train schedules', 5],
  ['clubs', 'Clubs', 'Community clubs, sports & associations', 6],
  ['career', 'Career Hub', 'Job seekers, skilled workers & recruiters', 7],
];

function genId(prefix) {
  return `${prefix}-${randomBytes(6).toString('hex')}`;
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function initCategorySchemaAndSeeds(db) {
  try {
    db.exec('ALTER TABLE "Shop" ADD COLUMN "shopCategory" TEXT');
  } catch {
    // Column already exists
  }

  db.exec(`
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

    CREATE TABLE IF NOT EXISTS "TransportCommunityUpdate" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "authorName" TEXT NOT NULL,
      "transportType" TEXT NOT NULL,
      "serviceNameOrNumber" TEXT NOT NULL,
      "startingLocation" TEXT NOT NULL,
      "destination" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "eventDateTime" TEXT NOT NULL,
      "imageUrl" TEXT,
      "expiresAt" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "reportCount" INTEGER NOT NULL DEFAULT 0,
      "submittedAt" TEXT NOT NULL DEFAULT (datetime('now')),
      "lastUpdatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );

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
      "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS "DirectorySubcategory" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "mainCategoryId" TEXT NOT NULL,
      "groupTitle" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "icon" TEXT NOT NULL DEFAULT 'store',
      "isActive" INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS "TouristPlace" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "district" TEXT NOT NULL,
      "imageUrl" TEXT NOT NULL,
      "shortDescription" TEXT NOT NULL,
      "address" TEXT NOT NULL,
      "latitude" REAL NOT NULL,
      "longitude" REAL NOT NULL,
      "timings" TEXT,
      "entryFee" TEXT,
      "nearbyAttractionsJson" TEXT,
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
      "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const insertCat = db.prepare(
    'INSERT OR IGNORE INTO "Category" ("id", "slug", "name", "description", "isActive", "sortOrder") VALUES (?, ?, ?, ?, 1, ?)'
  );
  for (const [slug, name, description, order] of CATEGORIES) {
    insertCat.run(`cat-${slug}`, slug, name, description, order);
  }

  const insertDist = db.prepare(
    'INSERT OR IGNORE INTO "District" ("id", "name", "code", "isActive") VALUES (?, ?, ?, 1)'
  );
  for (const d of TAMIL_NADU_DISTRICTS) {
    const code = d.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
    insertDist.run(`dist-${d.toLowerCase().replace(/\s+/g, '-')}`, d, code);
  }

  // Upsert category-based Membership pricing
  const membershipSeeds = [
    [
      'shops-basic',
      'Shops Normal Membership',
      'shops',
      300,
      5,
      0,
      365,
      ['Business profile card in Popular Shops', 'Social media & contact links', 'Up to 5 portfolio photos/videos'],
    ],
    [
      'services-basic',
      'Services Normal Membership',
      'services',
      300,
      5,
      0,
      365,
      ['Dedicated Service Profile page', 'Services offered, hours & optional pricing', 'Up to 5 portfolio photos/videos'],
    ],
    [
      'transport-basic',
      'Transport & Travels Membership',
      'transport',
      600,
      5,
      0,
      365,
      ['Transport route & schedule listing', 'Departure, arrival & intermediate stops', 'Booking Call & WhatsApp integration'],
    ],
    [
      'government-info',
      'Government Department Membership',
      'government',
      800,
      10,
      0,
      365,
      ['Government office profile directory', 'Publish official applications & PDFs', 'Announcements & official portal links'],
    ],
    [
      'clubs-standard',
      'Clubs & Associations Membership',
      'clubs',
      2500,
      10,
      0,
      365,
      ['Official Club & Association profile', 'Community events & member contacts', 'District-wide discovery'],
    ],
    [
      'career-basic',
      'Career Hub Profile Creation',
      'career',
      200,
      3,
      0,
      365,
      ['Create & edit Career Hub profile', 'Resume & skill showcase', 'Appear in Employee directory'],
    ],
    [
      'career-elite',
      'Career Hub Elite / More Access',
      'career',
      800,
      null,
      1,
      365,
      ['Unlimited profile & resume access', 'Elite badge & priority ranking', 'Featured Professionals placement'],
    ],
    [
      'elite-exclusive',
      'StoreMate Elite Membership',
      'elite',
      2000,
      null,
      1,
      365,
      ['Premium Elite Badge across listings', 'Unlimited portfolio photo & video uploads', 'Priority search placement'],
    ],
  ];

  const insertMem = db.prepare(
    'INSERT OR IGNORE INTO "Membership" ("id", "name", "category", "price", "maxMediaUploads", "isElite", "isActive", "duration", "features") VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)'
  );
  for (const [id, name, cat, price, maxMedia, isElite, duration, features] of membershipSeeds) {
    insertMem.run(id, name, cat, price, maxMedia, isElite, duration, JSON.stringify(features));
  }
}

function recordAudit(db, {
  entityType,
  entityId,
  action,
  previousStatus = null,
  newStatus,
  previousValues = null,
  currentValues = null,
  actorId,
  actorRole,
  notes = null,
}) {
  db.prepare(
    `INSERT INTO "ContentApproval"
     ("id", "entityType", "entityId", "action", "previousStatus", "newStatus", "previousValuesJson", "currentValuesJson", "actorId", "actorRole", "notes", "createdAt")
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    genId('aud'),
    entityType,
    entityId,
    action,
    previousStatus,
    newStatus,
    previousValues ? JSON.stringify(previousValues) : null,
    currentValues ? JSON.stringify(currentValues) : null,
    actorId,
    actorRole,
    notes,
    new Date().toISOString()
  );
}

function getActor(req, db, verifyToken) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (!decoded) return null;
  const actorId = decoded.id || decoded.sub;
  if (!actorId) return null;

  if (decoded.role === 'super_admin') {
    return {
      id: actorId,
      role: 'SUPER_ADMIN',
      isAdmin: true,
      categories: ['*'],
      districts: ['*'],
      name: decoded.username || 'Super Admin',
    };
  }
  if (decoded.role === 'admin') {
    return {
      id: actorId,
      role: 'ADMIN',
      isAdmin: true,
      categories: ['*'],
      districts: ['*'],
      name: decoded.username || 'Admin',
    };
  }

  const contrib = db
    .prepare('SELECT * FROM "Contributor" WHERE "userId" = ? AND "isActive" = 1')
    .get(actorId);
  if (contrib) {
    return {
      id: actorId,
      role: contrib.role || 'CONTRIBUTOR',
      isAdmin: false,
      categories: safeJsonParse(contrib.assignedCategoriesJson, []),
      districts: safeJsonParse(contrib.assignedDistrictsJson, []),
      name: contrib.fullName,
    };
  }

  return {
    id: actorId,
    role: 'NORMAL_USER',
    isAdmin: false,
    categories: [],
    districts: [],
    name: decoded.email || actorId,
  };
}

function hasScopePermission(actor, categoryKey, district) {
  if (!actor) return false;
  if (actor.role === 'SUPER_ADMIN' || actor.role === 'ADMIN') return true;
  if (actor.role === 'CATEGORY_MANAGER') {
    return actor.categories.includes('*') || actor.categories.includes(categoryKey);
  }
  if (actor.role === 'DISTRICT_MANAGER') {
    return !district || actor.districts.includes('*') || actor.districts.includes(district);
  }
  if (actor.role === 'CONTRIBUTOR') {
    const catOk = actor.categories.includes('*') || actor.categories.includes(categoryKey);
    const distOk = !district || actor.districts.includes('*') || actor.districts.includes(district);
    return catOk && distOk;
  }
  return false;
}

function isManagerRole(actor) {
  return (
    actor &&
    ['SUPER_ADMIN', 'ADMIN', 'CATEGORY_MANAGER', 'DISTRICT_MANAGER'].includes(
      actor.role
    )
  );
}

function getUserMembershipForCategory(db, userId, categoryKey) {
  const activeSubs = db
    .prepare(
      `SELECT * FROM customer_subscriptions
       WHERE user_id = ? AND status = 'active' AND LOWER(payment_status) IN ('success', 'paid')
       ORDER BY created_at DESC`
    )
    .all(userId);

  const hasElite = activeSubs.some(
    (s) => s.category_key === 'elite' || s.plan_id.includes('elite')
  );
  if (hasElite) {
    const eliteMem = db
      .prepare('SELECT * FROM "Membership" WHERE id = ?')
      .get('elite-exclusive');
    return {
      hasActive: true,
      isElite: true,
      membershipId: eliteMem?.id || 'elite-exclusive',
      maxMediaUploads: eliteMem?.maxMediaUploads ?? null,
      subscription: activeSubs.find((s) => s.category_key === 'elite') || activeSubs[0],
    };
  }

  const catSub = activeSubs.find((s) => s.category_key === categoryKey);
  if (catSub) {
    const mem = db
      .prepare('SELECT * FROM "Membership" WHERE id = ? OR category = ? LIMIT 1')
      .get(catSub.plan_id, categoryKey);
    return {
      hasActive: true,
      isElite: Boolean(mem?.isElite),
      membershipId: mem?.id || catSub.plan_id,
      maxMediaUploads: mem?.maxMediaUploads ?? 5,
      subscription: catSub,
    };
  }

  return {
    hasActive: false,
    isElite: false,
    membershipId: null,
    maxMediaUploads: 5,
    subscription: null,
  };
}

export async function handleCategoryRoutes(req, res, url, ctx) {
  const { db, sendJson, readBody, verifyToken, requireAdmin } = ctx;
  const path = url.pathname;

  if (await handleClubRoutes({ req, res, path, url, ...ctx })) {
    return true;
  }

  if (await handleMembershipSystemRoutes({ req, res, path, url, ...ctx })) {
    return true;
  }

  if (await handleProfileSystemRoutes({ req, res, path, url, ...ctx })) {
    return true;
  }

  if (await handleDynamicCategoryRoutes({ req, res, path, url, ...ctx })) {
    return true;
  }

  // 1. Public reference endpoints
  if (req.method === 'GET' && path === '/api/memberships') {
    const rows = db
      .prepare('SELECT * FROM "Membership" WHERE "isActive" = 1 ORDER BY "price" ASC')
      .all();
    sendJson(res, 200, {
      memberships: rows.map((m) => ({
        ...m,
        isElite: Boolean(m.isElite),
        isActive: Boolean(m.isActive),
        features: safeJsonParse(m.features, []),
      })),
    });
    return true;
  }

  if (req.method === 'GET' && path === '/api/categories') {
    const categories = db
      .prepare('SELECT * FROM "Category" WHERE "isActive" = 1 ORDER BY "sortOrder" ASC')
      .all();
    sendJson(res, 200, { categories });
    return true;
  }

  if (req.method === 'GET' && path === '/api/districts') {
    const districts = db
      .prepare('SELECT * FROM "District" WHERE "isActive" = 1 ORDER BY "name" ASC')
      .all();
    sendJson(res, 200, { districts });
    return true;
  }

  // 2. Public Services list & detail
  if (req.method === 'GET' && path === '/api/services') {
    const district = (url.searchParams.get('district') || '').trim();
    const serviceCategory = (url.searchParams.get('serviceCategory') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const eliteOnly = url.searchParams.get('eliteOnly') === 'true';
    const rows = db
      .prepare(
        `SELECT cp.*, sp.*, m.isElite as membershipIsElite
         FROM "CategoryProfile" cp
         JOIN "ServiceProfile" sp ON sp.profileId = cp.id
         LEFT JOIN "Membership" m ON m.id = cp.membershipId
         WHERE cp.categoryKey = 'services' AND cp.approvalStatus = 'APPROVED' AND cp.isPublished = 1
         ORDER BY COALESCE(m.isElite, 0) DESC, cp.updatedAt DESC`
      )
      .all();
    const filtered = rows.filter((r) => {
      if (eliteOnly && !r.membershipIsElite) return false;
      if (district && district !== 'ALL' && r.district !== district) return false;
      if (serviceCategory && r.serviceCategory !== serviceCategory) return false;
      if (search) {
        return (
          (r.businessName || '').toLowerCase().includes(search) ||
          (r.serviceCategory || '').toLowerCase().includes(search) ||
          (r.servicesOffered || '').toLowerCase().includes(search) ||
          (r.city || '').toLowerCase().includes(search)
        );
      }
      return true;
    });
    sendJson(res, 200, {
      services: filtered.map((r) => ({
        ...r,
        isElite: Boolean(r.membershipIsElite),
        socialLinks: safeJsonParse(r.socialLinksJson, []),
      })),
    });
    return true;
  }

  if (req.method === 'GET' && path.match(/^\/api\/services\/[^/]+$/)) {
    const profileId = decodeURIComponent(path.split('/')[3]);
    const row = db
      .prepare(
        `SELECT cp.*, sp.*, m.isElite as membershipIsElite, m.maxMediaUploads
         FROM "CategoryProfile" cp
         JOIN "ServiceProfile" sp ON sp.profileId = cp.id
         LEFT JOIN "Membership" m ON m.id = cp.membershipId
         WHERE cp.id = ?`
      )
      .get(profileId);
    if (!row) {
      sendJson(res, 404, { error: 'Service profile not found' });
      return true;
    }
    const actor = getActor(req, db, verifyToken);
    if (
      (row.approvalStatus !== 'APPROVED' || !row.isPublished) &&
      (!actor || (actor.id !== row.ownerId && !isManagerRole(actor)))
    ) {
      sendJson(res, 404, { error: 'Service profile not found' });
      return true;
    }
    const media = db
      .prepare('SELECT * FROM "ProfileMedia" WHERE "profileId" = ? ORDER BY "sortOrder" ASC, "createdAt" DESC')
      .all(profileId);
    sendJson(res, 200, {
      service: {
        ...row,
        isElite: Boolean(row.membershipIsElite),
        socialLinks: safeJsonParse(row.socialLinksJson, []),
        media,
      },
    });
    return true;
  }

  // 3. Public Transport list & detail
  if (req.method === 'GET' && path === '/api/transport') {
    const district = (url.searchParams.get('district') || '').trim();
    const transportType = (url.searchParams.get('transportType') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const eliteOnly = url.searchParams.get('eliteOnly') === 'true';
    const rows = db
      .prepare(
        `SELECT cp.*, tp.*, m.isElite as membershipIsElite
         FROM "CategoryProfile" cp
         JOIN "TransportProfile" tp ON tp.profileId = cp.id
         LEFT JOIN "Membership" m ON m.id = cp.membershipId
         WHERE cp.categoryKey = 'transport' AND cp.approvalStatus = 'APPROVED' AND cp.isPublished = 1
         ORDER BY COALESCE(m.isElite, 0) DESC, cp.updatedAt DESC`
      )
      .all();
    const filtered = rows.filter((r) => {
      if (eliteOnly && !r.membershipIsElite) return false;
      if (district && district !== 'ALL' && r.district !== district) return false;
      if (transportType && r.transportType !== transportType) return false;
      if (search) {
        return (
          (r.businessName || '').toLowerCase().includes(search) ||
          (r.startingLocation || '').toLowerCase().includes(search) ||
          (r.destination || '').toLowerCase().includes(search) ||
          (r.transportType || '').toLowerCase().includes(search)
        );
      }
      return true;
    });
    sendJson(res, 200, {
      transports: filtered.map((r) => ({
        ...r,
        isElite: Boolean(r.membershipIsElite),
        intermediateStops: safeJsonParse(r.intermediateStopsJson, []),
        operatingDays: safeJsonParse(r.operatingDaysJson, []),
        vehicleImages: safeJsonParse(r.vehicleImagesJson, []),
      })),
    });
    return true;
  }

  if (req.method === 'GET' && path.match(/^\/api\/transport\/[^/]+$/)) {
    const profileId = decodeURIComponent(path.split('/')[3]);
    const row = db
      .prepare(
        `SELECT cp.*, tp.*, m.isElite as membershipIsElite
         FROM "CategoryProfile" cp
         JOIN "TransportProfile" tp ON tp.profileId = cp.id
         LEFT JOIN "Membership" m ON m.id = cp.membershipId
         WHERE cp.id = ?`
      )
      .get(profileId);
    if (!row) {
      sendJson(res, 404, { error: 'Transport profile not found' });
      return true;
    }
    const actor = getActor(req, db, verifyToken);
    if (
      (row.approvalStatus !== 'APPROVED' || !row.isPublished) &&
      (!actor || (actor.id !== row.ownerId && !isManagerRole(actor)))
    ) {
      sendJson(res, 404, { error: 'Transport profile not found' });
      return true;
    }
    const media = db
      .prepare('SELECT * FROM "ProfileMedia" WHERE "profileId" = ? ORDER BY "sortOrder" ASC')
      .all(profileId);
    sendJson(res, 200, {
      transport: {
        ...row,
        isElite: Boolean(row.membershipIsElite),
        intermediateStops: safeJsonParse(row.intermediateStopsJson, []),
        operatingDays: safeJsonParse(row.operatingDaysJson, []),
        vehicleImages: safeJsonParse(row.vehicleImagesJson, []),
        media,
      },
    });
    return true;
  }

  // 4. Government Departments, Applications & Announcements
  if (req.method === 'GET' && path === '/api/government/departments') {
    const district = (url.searchParams.get('district') || '').trim();
    const category = (url.searchParams.get('category') || '').trim();
    const rows = db
      .prepare(
        `SELECT cp.*, gd.*
         FROM "CategoryProfile" cp
         JOIN "GovernmentDepartment" gd ON gd.profileId = cp.id
         WHERE cp.categoryKey = 'government' AND cp.approvalStatus = 'APPROVED' AND cp.isPublished = 1
         ORDER BY cp.updatedAt DESC`
      )
      .all()
      .filter((r) => {
        if (district && district !== 'ALL' && r.district !== district) return false;
        if (category && r.departmentCategory !== category) return false;
        return true;
      });
    sendJson(res, 200, { departments: rows });
    return true;
  }

  if (req.method === 'GET' && path === '/api/government/applications') {
    const district = (url.searchParams.get('district') || '').trim();
    const department = (url.searchParams.get('department') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const rows = db
      .prepare(
        `SELECT * FROM "GovernmentApplication"
         WHERE "approvalStatus" = 'APPROVED'
         ORDER BY "lastUpdatedAt" DESC`
      )
      .all()
      .filter((r) => {
        if (district && district !== 'ALL' && r.district && r.district !== district) return false;
        if (department && !(r.departmentName || '').toLowerCase().includes(department)) return false;
        if (search) {
          return (
            (r.applicationName || '').toLowerCase().includes(search) ||
            (r.departmentName || '').toLowerCase().includes(search) ||
            (r.description || '').toLowerCase().includes(search)
          );
        }
        return true;
      });
    sendJson(res, 200, {
      applications: rows.map((r) => ({
        ...r,
        supportingDocs: safeJsonParse(r.supportingDocsJson, []),
      })),
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/government/applications') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const body = await readBody(req);
    const district = body.district || null;
    if (!actor.isAdmin && !hasScopePermission(actor, 'government', district)) {
      const mem = getUserMembershipForCategory(db, actor.id, 'government');
      if (!mem.hasActive) {
        sendJson(res, 403, {
          error: 'Government membership or authorized contributor permission required',
        });
        return true;
      }
    }
    if (!body.applicationName || !body.departmentName || !body.officialLink || !body.officialSourceUrl) {
      sendJson(res, 400, {
        error: 'applicationName, departmentName, officialLink, and officialSourceUrl are required',
      });
      return true;
    }
    const id = genId('govapp');
    const now = new Date().toISOString();
    const initialStatus = actor.isAdmin ? 'APPROVED' : 'PENDING_APPROVAL';
    db.prepare(
      `INSERT INTO "GovernmentApplication"
       ("id", "departmentId", "ownerId", "applicationName", "departmentName", "description", "eligibilityCriteria", "requiredDocuments", "applicationFee", "startDate", "lastDate", "officialLink", "instructions", "applicationPdfUrl", "supportingDocsJson", "contactDetails", "district", "approvalStatus", "officialSourceUrl", "lastUpdatedAt", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      body.departmentId || null,
      actor.id,
      String(body.applicationName).trim(),
      String(body.departmentName).trim(),
      String(body.description || '').trim(),
      body.eligibilityCriteria || null,
      body.requiredDocuments || null,
      body.applicationFee || null,
      body.startDate || null,
      body.lastDate || null,
      String(body.officialLink).trim(),
      body.instructions || null,
      body.applicationPdfUrl || null,
      JSON.stringify(body.supportingDocs || []),
      body.contactDetails || null,
      district,
      initialStatus,
      String(body.officialSourceUrl).trim(),
      now,
      now,
      now
    );
    recordAudit(db, {
      entityType: 'government_application',
      entityId: id,
      action: 'CREATE',
      newStatus: initialStatus,
      currentValues: { applicationName: body.applicationName, district },
      actorId: actor.id,
      actorRole: actor.role,
    });
    sendJson(res, 201, { id, approvalStatus: initialStatus });
    return true;
  }

  if (req.method === 'GET' && path === '/api/government/announcements') {
    const district = (url.searchParams.get('district') || '').trim();
    const rows = db
      .prepare(
        `SELECT * FROM "GovernmentAnnouncement"
         WHERE "approvalStatus" = 'APPROVED'
         ORDER BY "lastUpdatedAt" DESC`
      )
      .all()
      .filter((r) => !district || district === 'ALL' || !r.district || r.district === district);
    sendJson(res, 200, { announcements: rows });
    return true;
  }

  if (req.method === 'POST' && path === '/api/government/announcements') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const body = await readBody(req);
    if (!actor.isAdmin && !hasScopePermission(actor, 'government', body.district || null)) {
      const mem = getUserMembershipForCategory(db, actor.id, 'government');
      if (!mem.hasActive) {
        sendJson(res, 403, { error: 'Government permission required' });
        return true;
      }
    }
    if (!body.title || !body.departmentName || !body.officialSourceUrl) {
      sendJson(res, 400, { error: 'title, departmentName, and officialSourceUrl are required' });
      return true;
    }
    const id = genId('govann');
    const now = new Date().toISOString();
    const status = actor.isAdmin ? 'APPROVED' : 'PENDING_APPROVAL';
    db.prepare(
      `INSERT INTO "GovernmentAnnouncement"
       ("id", "ownerId", "title", "departmentName", "district", "summary", "officialSourceUrl", "documentUrl", "approvalStatus", "lastUpdatedAt", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      actor.id,
      String(body.title).trim(),
      String(body.departmentName).trim(),
      body.district || null,
      String(body.summary || '').trim(),
      String(body.officialSourceUrl).trim(),
      body.documentUrl || null,
      status,
      now,
      now
    );
    recordAudit(db, {
      entityType: 'government_announcement',
      entityId: id,
      action: 'CREATE',
      newStatus: status,
      currentValues: { title: body.title },
      actorId: actor.id,
      actorRole: actor.role,
    });
    sendJson(res, 201, { id, approvalStatus: status });
    return true;
  }

  // 5. Local Train Information System
  if (req.method === 'GET' && path === '/api/trains') {
    const district = (url.searchParams.get('district') || '').trim();
    const station = (url.searchParams.get('station') || '').trim().toLowerCase();
    const destination = (url.searchParams.get('destination') || '').trim().toLowerCase();
    const day = (url.searchParams.get('day') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const includeUnverified = url.searchParams.get('includeUnverified') === 'true';

    const rows = db
      .prepare('SELECT * FROM "TrainSchedule" ORDER BY "lastUpdatedAt" DESC')
      .all();

    const results = [];
    for (const r of rows) {
      if (!includeUnverified && r.approvalStatus !== 'APPROVED') continue;
      if (district && district !== 'ALL' && r.district !== district) continue;
      const stations = db
        .prepare('SELECT * FROM "TrainStation" WHERE "trainScheduleId" = ? ORDER BY "stopOrder" ASC')
        .all(r.id);
      const days = safeJsonParse(r.operatingDaysJson, []);
      if (day && !days.some((d) => String(d).toLowerCase() === day)) continue;
      if (destination && !(r.destinationStation || '').toLowerCase().includes(destination)) continue;
      if (station) {
        const stationMatch =
          (r.startingStation || '').toLowerCase().includes(station) ||
          (r.destinationStation || '').toLowerCase().includes(station) ||
          stations.some((s) => (s.stationName || '').toLowerCase().includes(station));
        if (!stationMatch) continue;
      }
      if (search) {
        const searchMatch =
          (r.trainName || '').toLowerCase().includes(search) ||
          (r.trainNumber || '').toLowerCase().includes(search) ||
          (r.startingStation || '').toLowerCase().includes(search) ||
          (r.destinationStation || '').toLowerCase().includes(search) ||
          stations.some((s) => (s.stationName || '').toLowerCase().includes(search));
        if (!searchMatch) continue;
      }
      results.push({
        ...r,
        operatingDays: days,
        stations,
      });
    }
    sendJson(res, 200, { trains: results });
    return true;
  }

  if (req.method === 'POST' && path === '/api/trains') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const body = await readBody(req);
    if (!body.district || !body.trainName || !body.trainNumber || !body.startingStation || !body.destinationStation) {
      sendJson(res, 400, {
        error: 'trainName, trainNumber, district, startingStation, and destinationStation are required',
      });
      return true;
    }
    if (!actor.isAdmin && !hasScopePermission(actor, 'trains', body.district)) {
      sendJson(res, 403, {
        error: `You are not authorized to add train schedules for ${body.district} district`,
      });
      return true;
    }
    const id = genId('trn');
    const now = new Date().toISOString();
    const approvalStatus = actor.isAdmin ? 'APPROVED' : 'PENDING_APPROVAL';
    const verificationStatus = actor.isAdmin ? 'VERIFIED' : 'PENDING_VERIFICATION';
    db.prepare(
      `INSERT INTO "TrainSchedule"
       ("id", "ownerId", "trainName", "trainNumber", "trainType", "district", "startingStation", "destinationStation", "departureTime", "arrivalTime", "operatingDaysJson", "platformNumber", "schedulePdfUrl", "officialSourceUrl", "contributorName", "verificationStatus", "approvalStatus", "lastUpdatedAt", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      actor.id,
      String(body.trainName).trim(),
      String(body.trainNumber).trim(),
      String(body.trainType || 'Local / Passenger').trim(),
      String(body.district).trim(),
      String(body.startingStation).trim(),
      String(body.destinationStation).trim(),
      String(body.departureTime || '').trim(),
      String(body.arrivalTime || '').trim(),
      JSON.stringify(Array.isArray(body.operatingDays) ? body.operatingDays : ['Daily']),
      body.platformNumber || null,
      body.schedulePdfUrl || null,
      body.officialSourceUrl || null,
      actor.name,
      verificationStatus,
      approvalStatus,
      now,
      now,
      now
    );

    if (Array.isArray(body.stations)) {
      const insSt = db.prepare(
        'INSERT INTO "TrainStation" ("id", "trainScheduleId", "stationName", "arrivalTime", "departureTime", "stopOrder") VALUES (?, ?, ?, ?, ?, ?)'
      );
      body.stations.forEach((st, idx) => {
        if (st && st.stationName) {
          insSt.run(
            genId('st'),
            id,
            String(st.stationName).trim(),
            st.arrivalTime || null,
            st.departureTime || null,
            idx + 1
          );
        }
      });
    }

    recordAudit(db, {
      entityType: 'train_schedule',
      entityId: id,
      action: 'CREATE',
      newStatus: approvalStatus,
      currentValues: {
        trainNumber: body.trainNumber,
        district: body.district,
        departureTime: body.departureTime,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    sendJson(res, 201, { id, approvalStatus, verificationStatus });
    return true;
  }

  if (req.method === 'PUT' && path.match(/^\/api\/trains\/[^/]+$/)) {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const id = decodeURIComponent(path.split('/')[3]);
    const existing = db.prepare('SELECT * FROM "TrainSchedule" WHERE id = ?').get(id);
    if (!existing) {
      sendJson(res, 404, { error: 'Train schedule not found' });
      return true;
    }
    const body = await readBody(req);
    const targetDistrict = body.district || existing.district;
    if (
      !actor.isAdmin &&
      existing.ownerId !== actor.id &&
      !hasScopePermission(actor, 'trains', targetDistrict)
    ) {
      sendJson(res, 403, { error: 'Not authorized to update this train schedule' });
      return true;
    }
    if (!actor.isAdmin && !hasScopePermission(actor, 'trains', targetDistrict)) {
      sendJson(res, 403, { error: `District permission denied for ${targetDistrict}` });
      return true;
    }
    const now = new Date().toISOString();
    const newApproval = actor.isAdmin ? existing.approvalStatus : 'PENDING_APPROVAL';
    const newVerif = actor.isAdmin ? existing.verificationStatus : 'PENDING_VERIFICATION';
    db.prepare(
      `UPDATE "TrainSchedule" SET
       trainName = ?, trainNumber = ?, trainType = ?, district = ?,
       startingStation = ?, destinationStation = ?, departureTime = ?, arrivalTime = ?,
       operatingDaysJson = ?, platformNumber = ?, schedulePdfUrl = ?, officialSourceUrl = ?,
       verificationStatus = ?, approvalStatus = ?, lastUpdatedAt = ?, updatedAt = ?
       WHERE id = ?`
    ).run(
      body.trainName ?? existing.trainName,
      body.trainNumber ?? existing.trainNumber,
      body.trainType ?? existing.trainType,
      targetDistrict,
      body.startingStation ?? existing.startingStation,
      body.destinationStation ?? existing.destinationStation,
      body.departureTime ?? existing.departureTime,
      body.arrivalTime ?? existing.arrivalTime,
      body.operatingDays ? JSON.stringify(body.operatingDays) : existing.operatingDaysJson,
      body.platformNumber !== undefined ? body.platformNumber : existing.platformNumber,
      body.schedulePdfUrl !== undefined ? body.schedulePdfUrl : existing.schedulePdfUrl,
      body.officialSourceUrl !== undefined ? body.officialSourceUrl : existing.officialSourceUrl,
      newVerif,
      newApproval,
      now,
      now,
      id
    );

    if (Array.isArray(body.stations)) {
      db.prepare('DELETE FROM "TrainStation" WHERE "trainScheduleId" = ?').run(id);
      const insSt = db.prepare(
        'INSERT INTO "TrainStation" ("id", "trainScheduleId", "stationName", "arrivalTime", "departureTime", "stopOrder") VALUES (?, ?, ?, ?, ?, ?)'
      );
      body.stations.forEach((st, idx) => {
        if (st && st.stationName) {
          insSt.run(
            genId('st'),
            id,
            String(st.stationName).trim(),
            st.arrivalTime || null,
            st.departureTime || null,
            idx + 1
          );
        }
      });
    }

    recordAudit(db, {
      entityType: 'train_schedule',
      entityId: id,
      action: 'UPDATE',
      previousStatus: existing.approvalStatus,
      newStatus: newApproval,
      previousValues: {
        departureTime: existing.departureTime,
        arrivalTime: existing.arrivalTime,
      },
      currentValues: {
        departureTime: body.departureTime ?? existing.departureTime,
        arrivalTime: body.arrivalTime ?? existing.arrivalTime,
      },
      actorId: actor.id,
      actorRole: actor.role,
    });
    sendJson(res, 200, { updated: true, approvalStatus: newApproval, verificationStatus: newVerif });
    return true;
  }

  // 6. My Permissions & My Profiles Dashboard
  if (req.method === 'GET' && path === '/api/my/permissions') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const subscriptions = db
      .prepare('SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC')
      .all(actor.id);
    sendJson(res, 200, {
      role: actor.role,
      assignedCategories: actor.categories,
      assignedDistricts: actor.districts,
      subscriptions,
    });
    return true;
  }

  if (req.method === 'GET' && path === '/api/my/profiles') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const profiles = db
      .prepare('SELECT * FROM "CategoryProfile" WHERE "ownerId" = ? ORDER BY "updatedAt" DESC')
      .all(actor.id);
    const shops = db
      .prepare('SELECT * FROM "Shop" WHERE "ownerId" = ? ORDER BY "updatedAt" DESC')
      .all(actor.id);
    const trains = db
      .prepare('SELECT * FROM "TrainSchedule" WHERE "ownerId" = ? ORDER BY "updatedAt" DESC')
      .all(actor.id);
    const govApps = db
      .prepare('SELECT * FROM "GovernmentApplication" WHERE "ownerId" = ? ORDER BY "updatedAt" DESC')
      .all(actor.id);

    sendJson(res, 200, {
      profiles: profiles.map((p) => {
        let details = null;
        if (p.categoryKey === 'services') {
          details = db.prepare('SELECT * FROM "ServiceProfile" WHERE "profileId" = ?').get(p.id);
        } else if (p.categoryKey === 'transport') {
          details = db.prepare('SELECT * FROM "TransportProfile" WHERE "profileId" = ?').get(p.id);
        } else if (p.categoryKey === 'government') {
          details = db.prepare('SELECT * FROM "GovernmentDepartment" WHERE "profileId" = ?').get(p.id);
        }
        const mediaCount = db
          .prepare('SELECT COUNT(*) as c FROM "ProfileMedia" WHERE "profileId" = ?')
          .get(p.id).c;
        const docCount = db
          .prepare('SELECT COUNT(*) as c FROM "ProfileDocument" WHERE "profileId" = ?')
          .get(p.id).c;
        return { ...p, isPublished: Boolean(p.isPublished), details, mediaCount, docCount };
      }),
      shops,
      trains,
      govApps,
    });
    return true;
  }

  // 7. Create / Update / Submit / Delete Category Profiles (services, transport, government, clubs)
  if (req.method === 'POST' && path === '/api/profiles') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const body = await readBody(req);
    const categoryKey = String(body.categoryKey || '').trim();
    if (!['services', 'transport', 'government', 'clubs'].includes(categoryKey)) {
      sendJson(res, 400, { error: 'Invalid categoryKey' });
      return true;
    }

    const mem = getUserMembershipForCategory(db, actor.id, categoryKey);
    const permitted = actor.isAdmin || hasScopePermission(actor, categoryKey, body.district || null);
    if (!mem.hasActive && !permitted) {
      sendJson(res, 403, {
        error: `Active ${categoryKey} membership or contributor authorization is required to create a profile`,
      });
      return true;
    }

    const profileId = genId('prof');
    const now = new Date().toISOString();
    const submitNow = Boolean(body.submitForApproval);
    const initialStatus = actor.isAdmin && submitNow
      ? 'APPROVED'
      : submitNow
        ? 'PENDING_APPROVAL'
        : 'DRAFT';
    const isPublished = initialStatus === 'APPROVED' ? 1 : 0;
    const title = String(
      body.businessName || body.officeName || body.title || 'Untitled Profile'
    ).trim();

    db.prepare(
      `INSERT INTO "CategoryProfile"
       ("id", "ownerId", "categoryKey", "title", "district", "membershipId", "approvalStatus", "isPublished", "submittedAt", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      profileId,
      actor.id,
      categoryKey,
      title,
      body.district || null,
      mem.membershipId,
      initialStatus,
      isPublished,
      submitNow ? now : null,
      now,
      now
    );

    if (categoryKey === 'services') {
      db.prepare(
        `INSERT INTO "ServiceProfile"
         ("id", "profileId", "businessName", "serviceCategory", "description", "imageUrl", "servicesOffered", "pricing", "workingHours", "phoneNumber", "whatsappNumber", "socialLinksJson", "district", "city", "area", "fullAddress", "mapUrl", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        genId('srv'),
        profileId,
        String(body.businessName || title).trim(),
        String(body.serviceCategory || 'Professional Services').trim(),
        String(body.description || '').trim(),
        body.imageUrl || null,
        String(body.servicesOffered || '').trim(),
        body.pricing || null,
        body.workingHours || null,
        body.phoneNumber || null,
        body.whatsappNumber || null,
        JSON.stringify(body.socialLinks || []),
        body.district || null,
        body.city || null,
        body.area || null,
        body.fullAddress || null,
        body.mapUrl || null,
        now,
        now
      );
    } else if (categoryKey === 'transport') {
      db.prepare(
        `INSERT INTO "TransportProfile"
         ("id", "profileId", "businessName", "transportType", "vehicleType", "startingLocation", "destination", "intermediateStopsJson", "routeDescription", "departureTime", "arrivalTime", "operatingDaysJson", "ticketPrice", "bookingContact", "whatsappNumber", "location", "district", "vehicleImagesJson", "routeInfo", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        genId('trnprof'),
        profileId,
        String(body.businessName || title).trim(),
        String(body.transportType || 'Private Bus').trim(),
        body.vehicleType || null,
        String(body.startingLocation || '').trim(),
        String(body.destination || '').trim(),
        JSON.stringify(body.intermediateStops || []),
        body.routeDescription || null,
        body.departureTime || null,
        body.arrivalTime || null,
        JSON.stringify(body.operatingDays || ['Daily']),
        body.ticketPrice || null,
        body.bookingContact || null,
        body.whatsappNumber || null,
        body.location || null,
        body.district || null,
        JSON.stringify(body.vehicleImages || []),
        body.routeInfo || null,
        now,
        now
      );
    } else if (categoryKey === 'government') {
      db.prepare(
        `INSERT INTO "GovernmentDepartment"
         ("id", "profileId", "departmentName", "officeName", "departmentCategory", "district", "city", "officeAddress", "officeDescription", "officialPhone", "officialEmail", "officeTimings", "officialWebsite", "mapUrl", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        genId('govdept'),
        profileId,
        String(body.departmentName || title).trim(),
        String(body.officeName || title).trim(),
        String(body.departmentCategory || 'Public Service').trim(),
        String(body.district || 'Coimbatore').trim(),
        body.city || null,
        body.officeAddress || null,
        body.officeDescription || null,
        body.officialPhone || null,
        body.officialEmail || null,
        body.officeTimings || null,
        body.officialWebsite || null,
        body.mapUrl || null,
        now,
        now
      );
    }

    recordAudit(db, {
      entityType: 'category_profile',
      entityId: profileId,
      action: 'CREATE',
      newStatus: initialStatus,
      currentValues: { categoryKey, title, district: body.district || null },
      actorId: actor.id,
      actorRole: actor.role,
    });

    sendJson(res, 201, { id: profileId, approvalStatus: initialStatus });
    return true;
  }

  if (path.startsWith('/api/profiles/')) {
    const parts = path.split('/').filter(Boolean); // ['api', 'profiles', id, sub?]
    const profileId = parts[2];
    const sub = parts[3];

    if (req.method === 'GET' && sub === 'media') {
      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const limit = Math.min(24, Math.max(1, Number(url.searchParams.get('limit') || 6)));
      const offset = (page - 1) * limit;
      const total = db
        .prepare('SELECT COUNT(*) as c FROM "ProfileMedia" WHERE "profileId" = ?')
        .get(profileId).c;
      const media = db
        .prepare(
          'SELECT * FROM "ProfileMedia" WHERE "profileId" = ? ORDER BY "sortOrder" ASC, "createdAt" DESC LIMIT ? OFFSET ?'
        )
        .all(profileId, limit, offset);
      sendJson(res, 200, { media, total, page, hasMore: offset + media.length < total });
      return true;
    }

    if (req.method === 'GET' && sub === 'documents') {
      const documents = db
        .prepare('SELECT * FROM "ProfileDocument" WHERE "profileId" = ? ORDER BY "createdAt" DESC')
        .all(profileId);
      sendJson(res, 200, { documents });
      return true;
    }

    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const existing = db.prepare('SELECT * FROM "CategoryProfile" WHERE id = ?').get(profileId);
    if (!existing) {
      sendJson(res, 404, { error: 'Profile not found' });
      return true;
    }
    const canManage =
      actor.isAdmin ||
      existing.ownerId === actor.id ||
      hasScopePermission(actor, existing.categoryKey, existing.district);
    if (!canManage) {
      sendJson(res, 403, { error: 'You do not have permission to modify this profile' });
      return true;
    }

    if (req.method === 'POST' && sub === 'submit') {
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE "CategoryProfile" SET "approvalStatus" = ?, "submittedAt" = ?, "updatedAt" = ? WHERE id = ?'
      ).run('PENDING_APPROVAL', now, now, profileId);
      recordAudit(db, {
        entityType: 'category_profile',
        entityId: profileId,
        action: 'SUBMIT',
        previousStatus: existing.approvalStatus,
        newStatus: 'PENDING_APPROVAL',
        actorId: actor.id,
        actorRole: actor.role,
      });
      sendJson(res, 200, { id: profileId, approvalStatus: 'PENDING_APPROVAL' });
      return true;
    }

    if (req.method === 'POST' && sub === 'media') {
      const body = await readBody(req);
      if (!body.mediaUrl || !['image', 'video'].includes(body.mediaType)) {
        sendJson(res, 400, { error: 'Valid mediaUrl and mediaType (image|video) required' });
        return true;
      }
      const mem = getUserMembershipForCategory(db, existing.ownerId, existing.categoryKey);
      const currentCount = db
        .prepare('SELECT COUNT(*) as c FROM "ProfileMedia" WHERE "profileId" = ?')
        .get(profileId).c;
      if (!mem.isElite && mem.maxMediaUploads !== null && currentCount >= mem.maxMediaUploads) {
        sendJson(res, 403, {
          error: `Normal membership allows maximum ${mem.maxMediaUploads} portfolio uploads. Upgrade to ELITE for unlimited uploads.`,
        });
        return true;
      }
      const mediaId = genId('pmed');
      db.prepare(
        'INSERT INTO "ProfileMedia" ("id", "profileId", "mediaUrl", "mediaType", "caption", "sortOrder", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(mediaId, profileId, body.mediaUrl, body.mediaType, body.caption || null, currentCount, new Date().toISOString());
      sendJson(res, 201, { id: mediaId, mediaUrl: body.mediaUrl, mediaType: body.mediaType });
      return true;
    }

    if (req.method === 'DELETE' && sub === 'media' && parts[4]) {
      db.prepare('DELETE FROM "ProfileMedia" WHERE id = ? AND "profileId" = ?').run(parts[4], profileId);
      sendJson(res, 200, { deleted: true });
      return true;
    }

    if (req.method === 'POST' && sub === 'documents') {
      const body = await readBody(req);
      if (!body.title || !body.documentUrl) {
        sendJson(res, 400, { error: 'title and documentUrl are required' });
        return true;
      }
      const docId = genId('pdoc');
      db.prepare(
        'INSERT INTO "ProfileDocument" ("id", "profileId", "title", "documentUrl", "documentType", "createdAt") VALUES (?, ?, ?, ?, ?, ?)'
      ).run(docId, profileId, String(body.title).trim(), String(body.documentUrl).trim(), body.documentType || 'pdf', new Date().toISOString());
      sendJson(res, 201, { id: docId });
      return true;
    }

    if (req.method === 'DELETE' && sub === 'documents' && parts[4]) {
      db.prepare('DELETE FROM "ProfileDocument" WHERE id = ? AND "profileId" = ?').run(parts[4], profileId);
      sendJson(res, 200, { deleted: true });
      return true;
    }

    if (req.method === 'PUT' && !sub) {
      const body = await readBody(req);
      const now = new Date().toISOString();
      const nextStatus =
        !actor.isAdmin && existing.approvalStatus === 'APPROVED'
          ? 'PENDING_APPROVAL'
          : existing.approvalStatus;
      const nextTitle = String(body.businessName || body.officeName || body.title || existing.title).trim();

      db.prepare(
        'UPDATE "CategoryProfile" SET "title" = ?, "district" = ?, "approvalStatus" = ?, "isPublished" = ?, "updatedAt" = ? WHERE id = ?'
      ).run(
        nextTitle,
        body.district !== undefined ? body.district : existing.district,
        nextStatus,
        nextStatus === 'APPROVED' ? existing.isPublished : 0,
        now,
        profileId
      );

      if (existing.categoryKey === 'services') {
        db.prepare(
          `UPDATE "ServiceProfile" SET
           businessName = COALESCE(?, businessName),
           serviceCategory = COALESCE(?, serviceCategory),
           description = COALESCE(?, description),
           imageUrl = COALESCE(?, imageUrl),
           servicesOffered = COALESCE(?, servicesOffered),
           pricing = ?, workingHours = ?, phoneNumber = ?, whatsappNumber = ?,
           socialLinksJson = COALESCE(?, socialLinksJson),
           district = ?, city = ?, area = ?, fullAddress = ?, mapUrl = ?, updatedAt = ?
           WHERE profileId = ?`
        ).run(
          body.businessName ?? null,
          body.serviceCategory ?? null,
          body.description ?? null,
          body.imageUrl ?? null,
          body.servicesOffered ?? null,
          body.pricing ?? null,
          body.workingHours ?? null,
          body.phoneNumber ?? null,
          body.whatsappNumber ?? null,
          body.socialLinks ? JSON.stringify(body.socialLinks) : null,
          body.district ?? existing.district,
          body.city ?? null,
          body.area ?? null,
          body.fullAddress ?? null,
          body.mapUrl ?? null,
          now,
          profileId
        );
      } else if (existing.categoryKey === 'transport') {
        db.prepare(
          `UPDATE "TransportProfile" SET
           businessName = COALESCE(?, businessName),
           transportType = COALESCE(?, transportType),
           vehicleType = ?, startingLocation = COALESCE(?, startingLocation),
           destination = COALESCE(?, destination),
           intermediateStopsJson = COALESCE(?, intermediateStopsJson),
           routeDescription = ?, departureTime = ?, arrivalTime = ?,
           operatingDaysJson = COALESCE(?, operatingDaysJson),
           ticketPrice = ?, bookingContact = ?, whatsappNumber = ?,
           location = ?, district = ?, vehicleImagesJson = COALESCE(?, vehicleImagesJson),
           routeInfo = ?, updatedAt = ?
           WHERE profileId = ?`
        ).run(
          body.businessName ?? null,
          body.transportType ?? null,
          body.vehicleType ?? null,
          body.startingLocation ?? null,
          body.destination ?? null,
          body.intermediateStops ? JSON.stringify(body.intermediateStops) : null,
          body.routeDescription ?? null,
          body.departureTime ?? null,
          body.arrivalTime ?? null,
          body.operatingDays ? JSON.stringify(body.operatingDays) : null,
          body.ticketPrice ?? null,
          body.bookingContact ?? null,
          body.whatsappNumber ?? null,
          body.location ?? null,
          body.district ?? existing.district,
          body.vehicleImages ? JSON.stringify(body.vehicleImages) : null,
          body.routeInfo ?? null,
          now,
          profileId
        );
      } else if (existing.categoryKey === 'government') {
        db.prepare(
          `UPDATE "GovernmentDepartment" SET
           departmentName = COALESCE(?, departmentName),
           officeName = COALESCE(?, officeName),
           departmentCategory = COALESCE(?, departmentCategory),
           district = COALESCE(?, district),
           city = ?, officeAddress = ?, officeDescription = ?,
           officialPhone = ?, officialEmail = ?, officeTimings = ?,
           officialWebsite = ?, mapUrl = ?, updatedAt = ?
           WHERE profileId = ?`
        ).run(
          body.departmentName ?? null,
          body.officeName ?? null,
          body.departmentCategory ?? null,
          body.district ?? existing.district,
          body.city ?? null,
          body.officeAddress ?? null,
          body.officeDescription ?? null,
          body.officialPhone ?? null,
          body.officialEmail ?? null,
          body.officeTimings ?? null,
          body.officialWebsite ?? null,
          body.mapUrl ?? null,
          now,
          profileId
        );
      }

      recordAudit(db, {
        entityType: 'category_profile',
        entityId: profileId,
        action: 'UPDATE',
        previousStatus: existing.approvalStatus,
        newStatus: nextStatus,
        previousValues: { title: existing.title, district: existing.district },
        currentValues: { title: nextTitle, district: body.district ?? existing.district },
        actorId: actor.id,
        actorRole: actor.role,
      });

      sendJson(res, 200, { updated: true, approvalStatus: nextStatus });
      return true;
    }

    if (req.method === 'DELETE' && !sub) {
      if (!actor.isAdmin && existing.approvalStatus !== 'DRAFT') {
        sendJson(res, 403, { error: 'Only DRAFT profiles can be deleted by the owner' });
        return true;
      }
      db.prepare('DELETE FROM "CategoryProfile" WHERE id = ?').run(profileId);
      sendJson(res, 200, { deleted: true });
      return true;
    }
  }

  // 8. Admin Category, Approval, District & Contributor Management
  if (path.startsWith('/api/admin/')) {
    if (req.method === 'GET' && path === '/api/admin/category-profiles') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const category = (url.searchParams.get('category') || '').trim();
      const status = (url.searchParams.get('status') || '').trim();
      const district = (url.searchParams.get('district') || '').trim();
      const search = (url.searchParams.get('search') || '').trim().toLowerCase();
      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 20)));

      const all = db
        .prepare(
          `SELECT cp.*, ca.full_name as ownerName, ca.email as ownerEmail
           FROM "CategoryProfile" cp
           LEFT JOIN customer_accounts ca ON ca.id = cp.ownerId
           ORDER BY cp.updatedAt DESC`
        )
        .all()
        .filter((p) => {
          if (category && category !== 'ALL' && p.categoryKey !== category) return false;
          if (status && status !== 'ALL' && p.approvalStatus !== status) return false;
          if (district && district !== 'ALL' && p.district !== district) return false;
          if (search) {
            return (
              (p.title || '').toLowerCase().includes(search) ||
              (p.ownerName || '').toLowerCase().includes(search) ||
              (p.district || '').toLowerCase().includes(search)
            );
          }
          return true;
        });

      const total = all.length;
      const slice = all.slice((page - 1) * pageSize, page * pageSize);
      sendJson(res, 200, { profiles: slice, total, page, pageSize });
      return true;
    }

    if (req.method === 'PATCH' && path.match(/^\/api\/admin\/category-profiles\/[^/]+\/approval$/)) {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const id = decodeURIComponent(path.split('/')[4]);
      const body = await readBody(req);
      const nextStatus = String(body.status || '').toUpperCase();
      if (!['APPROVED', 'REJECTED', 'SUSPENDED', 'PENDING_APPROVAL'].includes(nextStatus)) {
        sendJson(res, 400, { error: 'Invalid approval status' });
        return true;
      }
      const existing = db.prepare('SELECT * FROM "CategoryProfile" WHERE id = ?').get(id);
      if (!existing) {
        sendJson(res, 404, { error: 'Profile not found' });
        return true;
      }
      const now = new Date().toISOString();
      db.prepare(
        `UPDATE "CategoryProfile" SET
         "approvalStatus" = ?, "isPublished" = ?, "rejectionReason" = ?,
         "approvedAt" = ?, "approvedBy" = ?, "updatedAt" = ?
         WHERE id = ?`
      ).run(
        nextStatus,
        nextStatus === 'APPROVED' ? 1 : 0,
        body.notes || null,
        nextStatus === 'APPROVED' ? now : existing.approvedAt,
        nextStatus === 'APPROVED' ? admin.username || admin.sub : existing.approvedBy,
        now,
        id
      );
      recordAudit(db, {
        entityType: 'category_profile',
        entityId: id,
        action: `ADMIN_${nextStatus}`,
        previousStatus: existing.approvalStatus,
        newStatus: nextStatus,
        actorId: admin.id || admin.sub || admin.username || 'admin',
        actorRole: admin.role === 'super_admin' ? 'SUPER_ADMIN' : 'ADMIN',
        notes: body.notes || null,
      });
      sendJson(res, 200, { id, approvalStatus: nextStatus });
      return true;
    }

    if (req.method === 'GET' && path === '/api/admin/government/applications') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const rows = db
        .prepare('SELECT * FROM "GovernmentApplication" ORDER BY "lastUpdatedAt" DESC')
        .all();
      sendJson(res, 200, { applications: rows });
      return true;
    }

    if (req.method === 'PATCH' && path.match(/^\/api\/admin\/government\/applications\/[^/]+\/approval$/)) {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const id = decodeURIComponent(path.split('/')[5]);
      const body = await readBody(req);
      const nextStatus = String(body.status || '').toUpperCase();
      const existing = db.prepare('SELECT * FROM "GovernmentApplication" WHERE id = ?').get(id);
      if (!existing) {
        sendJson(res, 404, { error: 'Government application not found' });
        return true;
      }
      db.prepare(
        'UPDATE "GovernmentApplication" SET "approvalStatus" = ?, "updatedAt" = ? WHERE id = ?'
      ).run(nextStatus, new Date().toISOString(), id);
      recordAudit(db, {
        entityType: 'government_application',
        entityId: id,
        action: `ADMIN_${nextStatus}`,
        previousStatus: existing.approvalStatus,
        newStatus: nextStatus,
        actorId: admin.id || admin.sub || admin.username || 'admin',
        actorRole: admin.role === 'super_admin' ? 'SUPER_ADMIN' : 'ADMIN',
        notes: body.notes || null,
      });
      sendJson(res, 200, { id, approvalStatus: nextStatus });
      return true;
    }

    if (req.method === 'GET' && path === '/api/admin/trains') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const rows = db
        .prepare('SELECT * FROM "TrainSchedule" ORDER BY "lastUpdatedAt" DESC')
        .all();
      sendJson(res, 200, {
        trains: rows.map((r) => ({
          ...r,
          operatingDays: safeJsonParse(r.operatingDaysJson, []),
        })),
      });
      return true;
    }

    if (req.method === 'PATCH' && path.match(/^\/api\/admin\/trains\/[^/]+\/approval$/)) {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const id = decodeURIComponent(path.split('/')[4]);
      const body = await readBody(req);
      const nextApproval = String(body.approvalStatus || 'APPROVED').toUpperCase();
      const nextVerif = String(
        body.verificationStatus || (nextApproval === 'APPROVED' ? 'VERIFIED' : 'PENDING_VERIFICATION')
      ).toUpperCase();
      const existing = db.prepare('SELECT * FROM "TrainSchedule" WHERE id = ?').get(id);
      if (!existing) {
        sendJson(res, 404, { error: 'Train schedule not found' });
        return true;
      }
      db.prepare(
        'UPDATE "TrainSchedule" SET "approvalStatus" = ?, "verificationStatus" = ?, "updatedAt" = ? WHERE id = ?'
      ).run(nextApproval, nextVerif, new Date().toISOString(), id);
      recordAudit(db, {
        entityType: 'train_schedule',
        entityId: id,
        action: `ADMIN_${nextApproval}`,
        previousStatus: existing.approvalStatus,
        newStatus: nextApproval,
        actorId: admin.id || admin.sub || admin.username || 'admin',
        actorRole: admin.role === 'super_admin' ? 'SUPER_ADMIN' : 'ADMIN',
        notes: body.notes || null,
      });
      sendJson(res, 200, { id, approvalStatus: nextApproval, verificationStatus: nextVerif });
      return true;
    }

    if (req.method === 'GET' && path === '/api/admin/districts') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const districts = db.prepare('SELECT * FROM "District" ORDER BY "name" ASC').all();
      sendJson(res, 200, {
        districts: districts.map((d) => ({ ...d, isActive: Boolean(d.isActive) })),
      });
      return true;
    }

    if (req.method === 'PATCH' && path.match(/^\/api\/admin\/districts\/[^/]+$/)) {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const id = decodeURIComponent(path.split('/')[4]);
      const body = await readBody(req);
      db.prepare('UPDATE "District" SET "isActive" = ? WHERE id = ?').run(
        body.isActive ? 1 : 0,
        id
      );
      sendJson(res, 200, { updated: true });
      return true;
    }

    if (req.method === 'GET' && path === '/api/admin/contributors') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const rows = db.prepare('SELECT * FROM "Contributor" ORDER BY "createdAt" DESC').all();
      sendJson(res, 200, {
        contributors: rows.map((c) => ({
          ...c,
          assignedCategories: safeJsonParse(c.assignedCategoriesJson, []),
          assignedDistricts: safeJsonParse(c.assignedDistrictsJson, []),
          isActive: Boolean(c.isActive),
        })),
      });
      return true;
    }

    if (req.method === 'POST' && path === '/api/admin/contributors') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const body = await readBody(req);
      if (!body.userId || !body.fullName || !body.email) {
        sendJson(res, 400, { error: 'userId, fullName, and email are required' });
        return true;
      }
      const id = genId('contrib');
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO "Contributor"
         ("id", "userId", "fullName", "email", "role", "assignedCategoriesJson", "assignedDistrictsJson", "isActive", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
         ON CONFLICT("userId") DO UPDATE SET
         "role" = excluded."role",
         "assignedCategoriesJson" = excluded."assignedCategoriesJson",
         "assignedDistrictsJson" = excluded."assignedDistrictsJson",
         "isActive" = 1,
         "updatedAt" = excluded."updatedAt"`
      ).run(
        id,
        String(body.userId).trim(),
        String(body.fullName).trim(),
        String(body.email).trim(),
        body.role || 'CONTRIBUTOR',
        JSON.stringify(body.assignedCategories || []),
        JSON.stringify(body.assignedDistricts || []),
        now,
        now
      );
      sendJson(res, 201, { saved: true, userId: body.userId });
      return true;
    }

    if (req.method === 'DELETE' && path.match(/^\/api\/admin\/contributors\/[^/]+$/)) {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const id = decodeURIComponent(path.split('/')[4]);
      db.prepare('DELETE FROM "Contributor" WHERE id = ?').run(id);
      sendJson(res, 200, { deleted: true });
      return true;
    }

    if (req.method === 'GET' && path === '/api/admin/approvals/pending') {
      const admin = requireAdmin(req, res);
      if (!admin) return true;
      const pendingProfiles = db
        .prepare('SELECT * FROM "CategoryProfile" WHERE "approvalStatus" = \'PENDING_APPROVAL\' ORDER BY "updatedAt" DESC')
        .all();
      const pendingGovApps = db
        .prepare('SELECT * FROM "GovernmentApplication" WHERE "approvalStatus" = \'PENDING_APPROVAL\' ORDER BY "updatedAt" DESC')
        .all();
      const pendingTrains = db
        .prepare('SELECT * FROM "TrainSchedule" WHERE "approvalStatus" = \'PENDING_APPROVAL\' ORDER BY "updatedAt" DESC')
        .all();
      const history = db
        .prepare('SELECT * FROM "ContentApproval" ORDER BY "createdAt" DESC LIMIT 50')
        .all();
      sendJson(res, 200, {
        pendingProfiles,
        pendingGovApps,
        pendingTrains,
        history,
      });
      return true;
    }
  }

  // 9. Community Transport Updates (Pending -> Admin Approval -> Public + Auto-Expiry)
  if (req.method === 'GET' && path === '/api/transport-updates') {
    const nowIso = new Date().toISOString();
    const rows = db
      .prepare(
        `SELECT * FROM "TransportCommunityUpdate"
         WHERE "status" = 'APPROVED' AND "expiresAt" > ?
         ORDER BY "lastUpdatedAt" DESC`
      )
      .all(nowIso);
    sendJson(res, 200, { updates: rows });
    return true;
  }

  if (req.method === 'POST' && path === '/api/transport-updates') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Please sign in to submit a transport update' });
      return true;
    }
    const body = await readBody(req);
    if (
      !body.transportType ||
      !body.serviceNameOrNumber ||
      !body.startingLocation ||
      !body.destination ||
      !body.title ||
      !body.description ||
      !body.expiresAt
    ) {
      sendJson(res, 400, { error: 'All required transport update fields must be filled' });
      return true;
    }
    const id = genId('tupd');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "TransportCommunityUpdate"
       ("id", "userId", "authorName", "transportType", "serviceNameOrNumber", "startingLocation", "destination", "title", "description", "eventDateTime", "imageUrl", "expiresAt", "status", "reportCount", "submittedAt", "lastUpdatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, ?, ?)`
    ).run(
      id,
      actor.id,
      actor.name,
      String(body.transportType).trim(),
      String(body.serviceNameOrNumber).trim(),
      String(body.startingLocation).trim(),
      String(body.destination).trim(),
      String(body.title).trim(),
      String(body.description).trim(),
      String(body.eventDateTime || now).trim(),
      body.imageUrl || null,
      String(body.expiresAt).trim(),
      now,
      now
    );
    sendJson(res, 201, { id, status: 'PENDING' });
    return true;
  }

  if (req.method === 'POST' && path.match(/^\/api\/transport-updates\/[^/]+\/report$/)) {
    const id = decodeURIComponent(path.split('/')[3]);
    db.prepare(
      'UPDATE "TransportCommunityUpdate" SET "reportCount" = "reportCount" + 1 WHERE id = ?'
    ).run(id);
    sendJson(res, 200, { reported: true });
    return true;
  }

  if (req.method === 'GET' && path === '/api/admin/transport-updates') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const rows = db
      .prepare('SELECT * FROM "TransportCommunityUpdate" ORDER BY "submittedAt" DESC')
      .all();
    sendJson(res, 200, { updates: rows });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/transport-updates\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const body = await readBody(req);
    const nextStatus = String(body.status || 'APPROVED').toUpperCase();
    db.prepare(
      'UPDATE "TransportCommunityUpdate" SET "status" = ?, "lastUpdatedAt" = ? WHERE id = ?'
    ).run(nextStatus, new Date().toISOString(), id);
    sendJson(res, 200, { id, status: nextStatus });
    return true;
  }

  if (req.method === 'DELETE' && path === '/api/admin/transport-updates/expired') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const nowIso = new Date().toISOString();
    const resDel = db
      .prepare('DELETE FROM "TransportCommunityUpdate" WHERE "expiresAt" <= ?')
      .run(nowIso);
    sendJson(res, 200, { deletedCount: resDel.changes || 0 });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/admin\/transport-updates\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    db.prepare('DELETE FROM "TransportCommunityUpdate" WHERE id = ?').run(id);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  // 10. Nearby GPS ServiceProvider & Category APIs
  if (req.method === 'GET' && path === '/api/nearby/categories') {
    const rows = db
      .prepare('SELECT * FROM "NearbyCategory" WHERE "isActive" = 1 ORDER BY "sortOrder" ASC')
      .all();
    sendJson(res, 200, {
      categories: rows.map((c) => ({
        ...c,
        isEmergency: Boolean(c.isEmergency),
        isActive: Boolean(c.isActive),
      })),
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/admin/nearby/categories') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const body = await readBody(req);
    if (!body.name || !body.icon) {
      sendJson(res, 400, { error: 'Category name and icon are required' });
      return true;
    }
    const id = genId('nc');
    db.prepare(
      'INSERT INTO "NearbyCategory" ("id", "name", "icon", "parentCategoryId", "isEmergency", "isActive", "sortOrder") VALUES (?, ?, ?, ?, ?, 1, ?)'
    ).run(
      id,
      String(body.name).trim(),
      String(body.icon).trim(),
      body.parentCategoryId || null,
      body.isEmergency ? 1 : 0,
      Number(body.sortOrder || 99)
    );
    sendJson(res, 201, { id, name: body.name });
    return true;
  }

  if (req.method === 'GET' && path === '/api/nearby/providers') {
    const categoryId = (url.searchParams.get('categoryId') || '').trim();
    const categoryName = (url.searchParams.get('categoryName') || '').trim().toLowerCase();
    const district = (url.searchParams.get('district') || '').trim().toLowerCase();
    const city = (url.searchParams.get('city') || '').trim().toLowerCase();
    const locality = (url.searchParams.get('locality') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const latParam = url.searchParams.get('lat');
    const lngParam = url.searchParams.get('lng');
    const radiusParam = url.searchParams.get('radiusKm');
    const userLat = latParam !== null && latParam !== '' ? Number(latParam) : null;
    const userLng = lngParam !== null && lngParam !== '' ? Number(lngParam) : null;
    const radiusKm = radiusParam !== null && radiusParam !== '' ? Number(radiusParam) : null;

    const haversine = (lat1, lon1, lat2, lon2) => {
      const toRad = (d) => (d * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
      return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
    };

    const rows = db
      .prepare('SELECT * FROM "ServiceProvider" WHERE "isActive" = 1')
      .all();

    // Build VIP / Premium priority map from MembershipSubscription and Shop
    const priorityMap = new Map();
    try {
      const activeSubs = db
        .prepare(
          'SELECT "userId", "tier" FROM "MembershipSubscription" WHERE "status" = \'ACTIVE\''
        )
        .all();
      for (const s of activeSubs) {
        const t = String(s.tier || '').toUpperCase();
        const rank = t === 'PREMIUM' || t === 'ELITE' || t === 'VIP' ? 1 : t === 'BASIC' ? 2 : 3;
        const prev = priorityMap.get(s.userId);
        if (!prev || rank < prev.rank) {
          priorityMap.set(s.userId, {
            rank,
            tier: rank === 1 ? 'PREMIUM' : rank === 2 ? 'BASIC' : 'STANDARD',
          });
        }
      }
      const eliteShops = db
        .prepare(
          'SELECT s."accountId", m."isElite" FROM "Shop" s LEFT JOIN "Membership" m ON s."membershipId" = m."id" WHERE s."isPublished" = 1'
        )
        .all();
      for (const sh of eliteShops) {
        if (sh.isElite) {
          priorityMap.set(sh.accountId, { rank: 1, tier: 'PREMIUM' });
        }
      }
    } catch {
      // Optional tables may not be initialized in isolated tests
    }

    const mapped = [];
    for (const p of rows) {
      if (categoryId && p.categoryId !== categoryId) {
        if (!categoryName) continue;
      }
      if (categoryName && !categoryId && !(p.subCategoryId || '').toLowerCase().includes(categoryName)) {
        // Also allow matching by categoryId prefix
        if (!p.categoryId.toLowerCase().includes(categoryName)) continue;
      }
      if (search) {
        const hay = `${p.businessName} ${p.description} ${p.address} ${p.city} ${p.district} ${p.locality || ''}`.toLowerCase();
        if (!hay.includes(search)) continue;
      }

      let distanceKm = null;
      if (
        userLat !== null &&
        userLng !== null &&
        Number.isFinite(userLat) &&
        Number.isFinite(userLng) &&
        p.latitude !== null &&
        p.longitude !== null
      ) {
        distanceKm = haversine(userLat, userLng, Number(p.latitude), Number(p.longitude));
      }

      // City-wide filtering takes precedence when city is specified without an explicit km radius
      if (radiusKm !== null && Number.isFinite(radiusKm) && distanceKm !== null) {
        if (distanceKm > radiusKm) continue;
      } else {
        if (district && district !== 'all' && (p.district || '').toLowerCase() !== district) {
          continue;
        }
        if (city && !(p.city || '').toLowerCase().includes(city)) {
          continue;
        }
        if (locality && !(p.locality || '').toLowerCase().includes(locality)) {
          continue;
        }
      }

      const prio = priorityMap.get(p.accountId) || { rank: 3, tier: 'STANDARD' };
      mapped.push({
        ...p,
        isActive: Boolean(p.isActive),
        distanceKm,
        priorityRank: prio.rank,
        membershipTier: prio.tier,
      });
    }

    // Strict VIP / Premium first sorting, then distance or recency
    mapped.sort((a, b) => {
      const rankDiff = (a.priorityRank ?? 3) - (b.priorityRank ?? 3);
      if (rankDiff !== 0) return rankDiff;
      if (a.distanceKm !== null && b.distanceKm !== null) {
        return a.distanceKm - b.distanceKm;
      }
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });

    sendJson(res, 200, { providers: mapped });
    return true;
  }

  if (req.method === 'POST' && path === '/api/nearby/providers') {
    const actor = getActor(req, db, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const body = await readBody(req);
    if (!body.businessName || !body.categoryId || !body.phone || !body.address || !body.district || !body.city) {
      sendJson(res, 400, {
        error: 'businessName, categoryId, phone, address, district, and city are required',
      });
      return true;
    }
    const id = genId('sp');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "ServiceProvider"
       ("id", "accountId", "businessName", "categoryId", "subCategoryId", "description", "phone", "image", "address", "district", "city", "locality", "latitude", "longitude", "isActive", "availabilityStatus", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
    ).run(
      id,
      actor.id,
      String(body.businessName).trim(),
      String(body.categoryId).trim(),
      body.subCategoryId || null,
      String(body.description || '').trim(),
      String(body.phone).trim(),
      body.image || null,
      String(body.address).trim(),
      String(body.district).trim(),
      String(body.city).trim(),
      body.locality ? String(body.locality).trim() : null,
      body.latitude !== undefined && body.latitude !== null ? Number(body.latitude) : null,
      body.longitude !== undefined && body.longitude !== null ? Number(body.longitude) : null,
      body.availabilityStatus || null,
      now,
      now
    );
    sendJson(res, 201, { id });
    return true;
  }

  // 11. Directory Subcategories & Tourist Places APIs
  if (req.method === 'GET' && path === '/api/directory/subcategories') {
    const rows = db
      .prepare('SELECT * FROM "DirectorySubcategory" WHERE "isActive" = 1')
      .all();
    sendJson(res, 200, { subcategories: rows });
    return true;
  }

  if (req.method === 'POST' && path === '/api/admin/directory/subcategories') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const body = await readBody(req);
    if (!body.mainCategoryId || !body.name) {
      sendJson(res, 400, { error: 'mainCategoryId and name are required' });
      return true;
    }
    const id = genId('dsub');
    db.prepare(
      'INSERT INTO "DirectorySubcategory" ("id", "mainCategoryId", "groupTitle", "name", "icon", "isActive") VALUES (?, ?, ?, ?, ?, 1)'
    ).run(
      id,
      String(body.mainCategoryId).trim(),
      String(body.groupTitle || 'General').trim(),
      String(body.name).trim(),
      String(body.icon || 'store').trim()
    );
    sendJson(res, 201, { id, name: body.name });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/admin\/directory\/subcategories\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    db.prepare('DELETE FROM "DirectorySubcategory" WHERE id = ?').run(id);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  if (req.method === 'GET' && path === '/api/tourist-places') {
    const district = (url.searchParams.get('district') || '').trim().toLowerCase();
    const rows = db
      .prepare('SELECT * FROM "TouristPlace" WHERE "isActive" = 1 ORDER BY "name" ASC')
      .all()
      .filter((r) => !district || district === 'all' || r.district.toLowerCase() === district);
    sendJson(res, 200, {
      places: rows.map((r) => ({
        ...r,
        nearbyAttractions: safeJsonParse(r.nearbyAttractionsJson, []),
      })),
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/admin/tourist-places') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const body = await readBody(req);
    if (!body.name || !body.district || !body.address) {
      sendJson(res, 400, { error: 'name, district, and address are required' });
      return true;
    }
    const id = genId('tp');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "TouristPlace"
       ("id", "name", "district", "imageUrl", "shortDescription", "address", "latitude", "longitude", "timings", "entryFee", "nearbyAttractionsJson", "isActive", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
    ).run(
      id,
      String(body.name).trim(),
      String(body.district).trim(),
      String(body.imageUrl || 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80').trim(),
      String(body.shortDescription || '').trim(),
      String(body.address).trim(),
      Number(body.latitude || 11.0168),
      Number(body.longitude || 76.9558),
      body.timings || null,
      body.entryFee || null,
      JSON.stringify(Array.isArray(body.nearbyAttractions) ? body.nearbyAttractions : []),
      now,
      now
    );
    sendJson(res, 201, { id });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/admin\/tourist-places\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    db.prepare('DELETE FROM "TouristPlace" WHERE id = ?').run(id);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  return false;
}

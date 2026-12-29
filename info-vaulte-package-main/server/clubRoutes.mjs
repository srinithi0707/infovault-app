import crypto from 'node:crypto';

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function normalizeClubTypeName(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function suggestIconForClubType(name) {
  const n = normalizeClubTypeName(name);
  if (n.includes('sport') || n.includes('cricket') || n.includes('football') || n.includes('fitness')) {
    return 'trophy';
  }
  if (n.includes('music') || n.includes('dance') || n.includes('cultural') || n.includes('art')) {
    return 'sparkles';
  }
  if (n.includes('social') || n.includes('service') || n.includes('ngo') || n.includes('charity')) {
    return 'heart-pulse';
  }
  if (n.includes('edu') || n.includes('book') || n.includes('literary') || n.includes('science')) {
    return 'book-open';
  }
  if (n.includes('prof') || n.includes('business') || n.includes('tech') || n.includes('trade')) {
    return 'briefcase';
  }
  if (n.includes('hobby') || n.includes('travel') || n.includes('photo') || n.includes('nature')) {
    return 'compass';
  }
  return 'award';
}

export function ensureClubTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "ClubType" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "normalizedName" TEXT NOT NULL UNIQUE,
      "icon" TEXT NOT NULL DEFAULT 'award',
      "createdBy" TEXT,
      "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
      "isVisible" INTEGER NOT NULL DEFAULT 1,
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "Club" (
      "id" TEXT PRIMARY KEY,
      "ownerUserId" TEXT NOT NULL,
      "clubName" TEXT NOT NULL,
      "logo" TEXT,
      "clubTypeId" TEXT REFERENCES "ClubType"("id"),
      "requestedClubType" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "district" TEXT NOT NULL,
      "city" TEXT NOT NULL,
      "locality" TEXT,
      "address" TEXT NOT NULL,
      "contactPerson" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "website" TEXT,
      "socialLinksJson" TEXT,
      "activities" TEXT,
      "membershipInfo" TEXT,
      "establishedYear" TEXT,
      "mediaJson" TEXT,
      "registrationStatus" TEXT NOT NULL DEFAULT 'DRAFT',
      "paymentStatus" TEXT NOT NULL DEFAULT 'UNPAID',
      "razorpayOrderId" TEXT,
      "razorpayPaymentId" TEXT,
      "amountInr" INTEGER NOT NULL DEFAULT 0,
      "adminNotes" TEXT,
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_club_type" ON "Club"("clubTypeId");
    CREATE INDEX IF NOT EXISTS "idx_club_owner" ON "Club"("ownerUserId");
    CREATE INDEX IF NOT EXISTS "idx_club_district" ON "Club"("district");
    CREATE INDEX IF NOT EXISTS "idx_club_status" ON "Club"("registrationStatus", "paymentStatus", "isActive");
  `);
}

function getClubPricing(db) {
  const plan = db
    .prepare('SELECT * FROM "SubscriptionPlan" WHERE "id" = ? OR "categoryKey" = ? LIMIT 1')
    .get('clubs-standard', 'clubs');
  if (plan) {
    return {
      planId: plan.id,
      planName: plan.name,
      amountInr: Number(plan.priceInr) || 2500,
      validityDays: Number(plan.validityDays) || 365,
    };
  }
  return {
    planId: 'clubs-standard',
    planName: 'Clubs & Associations Membership',
    amountInr: 2500,
    validityDays: 365,
  };
}

function formatClubRow(row, clubType) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    clubName: row.clubName,
    logo: row.logo || null,
    clubTypeId: row.clubTypeId || null,
    clubTypeName: clubType ? clubType.name : row.requestedClubType,
    clubTypeIcon: clubType ? clubType.icon : suggestIconForClubType(row.requestedClubType),
    requestedClubType: row.requestedClubType,
    description: row.description,
    district: row.district,
    city: row.city,
    locality: row.locality || '',
    address: row.address,
    contactPerson: row.contactPerson,
    phone: row.phone,
    email: row.email,
    website: row.website || '',
    socialLinks: safeJsonParse(row.socialLinksJson, {}),
    activities: row.activities || '',
    membershipInfo: row.membershipInfo || '',
    establishedYear: row.establishedYear || '',
    media: safeJsonParse(row.mediaJson, []),
    registrationStatus: row.registrationStatus,
    paymentStatus: row.paymentStatus,
    razorpayOrderId: row.razorpayOrderId || null,
    razorpayPaymentId: row.razorpayPaymentId || null,
    amountInr: Number(row.amountInr) || 0,
    adminNotes: row.adminNotes || '',
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function getActorFromReq(req, verifyToken) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export async function handleClubRoutes(ctx) {
  const { req, res, path, url, db, sendJson, readBody, verifyToken, requireAdmin } = ctx;

  if (!path.startsWith('/api/clubs') && !path.startsWith('/api/my/clubs') && !path.startsWith('/api/admin/club')) {
    return false;
  }

  ensureClubTables(db);

  // Public: Get club registration pricing from SubscriptionPlan
  if (req.method === 'GET' && path === '/api/clubs/pricing') {
    const pricing = getClubPricing(db);
    sendJson(res, 200, { pricing });
    return true;
  }

  // Public: Get dynamically created, approved, visible club categories that have active approved clubs
  if (req.method === 'GET' && path === '/api/clubs/categories') {
    const rows = db
      .prepare(
        `SELECT ct.*, COUNT(c.id) AS "clubCount"
         FROM "ClubType" ct
         INNER JOIN "Club" c
           ON c."clubTypeId" = ct."id"
          AND c."registrationStatus" = 'APPROVED'
          AND c."paymentStatus" = 'PAID'
          AND c."isActive" = 1
         WHERE ct."isActive" = 1
           AND ct."isVisible" = 1
           AND ct."approvalStatus" = 'APPROVED'
         GROUP BY ct."id"
         ORDER BY ct."name" ASC`
      )
      .all();
    sendJson(res, 200, { categories: rows });
    return true;
  }

  // Public: List approved, paid, active clubs (supports clubTypeId, district, search)
  if (req.method === 'GET' && path === '/api/clubs') {
    const clubTypeId = (url.searchParams.get('clubTypeId') || '').trim();
    const district = (url.searchParams.get('district') || '').trim();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();

    const rows = db
      .prepare(
        `SELECT * FROM "Club"
         WHERE "registrationStatus" = 'APPROVED'
           AND "paymentStatus" = 'PAID'
           AND "isActive" = 1
         ORDER BY "createdAt" DESC`
      )
      .all();

    const typeMap = new Map();
    for (const ct of db.prepare('SELECT * FROM "ClubType"').all()) {
      typeMap.set(ct.id, ct);
    }

    const filtered = rows
      .map((r) => formatClubRow(r, r.clubTypeId ? typeMap.get(r.clubTypeId) : null))
      .filter((c) => {
        if (clubTypeId && c.clubTypeId !== clubTypeId) return false;
        if (district && district.toLowerCase() !== 'all' && district.toLowerCase() !== 'all tamil nadu' && c.district.toLowerCase() !== district.toLowerCase()) {
          return false;
        }
        if (search) {
          const hay = `${c.clubName} ${c.clubTypeName} ${c.district} ${c.city} ${c.locality} ${c.description}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    sendJson(res, 200, { clubs: filtered });
    return true;
  }

  // Authenticated: Get current user's registered clubs (with separate registrationStatus & paymentStatus)
  if (req.method === 'GET' && path === '/api/my/clubs') {
    const actor = getActorFromReq(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const rows = db
      .prepare('SELECT * FROM "Club" WHERE "ownerUserId" = ? ORDER BY "createdAt" DESC')
      .all(userId);
    const typeMap = new Map();
    for (const ct of db.prepare('SELECT * FROM "ClubType"').all()) {
      typeMap.set(ct.id, ct);
    }
    sendJson(res, 200, {
      clubs: rows.map((r) => formatClubRow(r, r.clubTypeId ? typeMap.get(r.clubTypeId) : null)),
    });
    return true;
  }

  // Public/Owner: Get single club detail
  if (req.method === 'GET' && path.match(/^\/api\/clubs\/[^/]+$/)) {
    const id = decodeURIComponent(path.split('/')[3]);
    const row = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!row) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const isPublished =
      row.registrationStatus === 'APPROVED' &&
      row.paymentStatus === 'PAID' &&
      row.isActive === 1;
    if (!isPublished) {
      const actor = getActorFromReq(req, verifyToken);
      const userId = actor ? String(actor.userId || actor.id || actor.sub || '') : '';
      const isAdmin = actor && (actor.role === 'admin' || actor.role === 'super_admin');
      if (!isAdmin && userId !== row.ownerUserId) {
        sendJson(res, 403, { error: 'Club is not published yet' });
        return true;
      }
    }
    const ct = row.clubTypeId
      ? db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(row.clubTypeId)
      : null;
    sendJson(res, 200, { club: formatClubRow(row, ct) });
    return true;
  }

  // Authenticated: Create a new club registration (starts as DRAFT / UNPAID)
  if (req.method === 'POST' && path === '/api/clubs') {
    const actor = getActorFromReq(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Please sign in to register a club' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);

    const clubName = String(body.clubName || '').trim();
    const requestedClubType = String(body.requestedClubType || '').trim();
    const description = String(body.description || '').trim();
    const district = String(body.district || '').trim();
    const city = String(body.city || '').trim();
    const address = String(body.address || '').trim();
    const contactPerson = String(body.contactPerson || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();

    if (!clubName || !requestedClubType || !description || !district || !city || !address || !contactPerson || !phone || !email) {
      sendJson(res, 400, { error: 'Please complete all required club registration fields' });
      return true;
    }

    const pricing = getClubPricing(db);
    const id = genId('club');
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO "Club" (
        "id", "ownerUserId", "clubName", "logo", "clubTypeId", "requestedClubType",
        "description", "district", "city", "locality", "address", "contactPerson",
        "phone", "email", "website", "socialLinksJson", "activities", "membershipInfo",
        "establishedYear", "mediaJson", "registrationStatus", "paymentStatus",
        "amountInr", "isActive", "createdAt", "updatedAt"
      ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', 'UNPAID', ?, 1, ?, ?)`
    ).run(
      id,
      userId,
      clubName,
      body.logo ? String(body.logo).trim() : null,
      requestedClubType,
      description,
      district,
      city,
      String(body.locality || '').trim(),
      address,
      contactPerson,
      phone,
      email,
      String(body.website || '').trim(),
      JSON.stringify(body.socialLinks || {}),
      String(body.activities || '').trim(),
      String(body.membershipInfo || '').trim(),
      String(body.establishedYear || '').trim(),
      JSON.stringify(Array.isArray(body.media) ? body.media : []),
      pricing.amountInr,
      now,
      now
    );

    const created = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    sendJson(res, 201, { club: formatClubRow(created, null), pricing });
    return true;
  }

  // Authenticated: Update own club (before approval)
  if (req.method === 'PUT' && path.match(/^\/api\/clubs\/[^/]+$/)) {
    const actor = getActorFromReq(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const id = decodeURIComponent(path.split('/')[3]);
    const existing = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!existing) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    if (existing.ownerUserId !== userId) {
      sendJson(res, 403, { error: 'You can only edit your own club registration' });
      return true;
    }

    const body = await readBody(req);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "Club" SET
        "clubName" = ?, "logo" = ?, "requestedClubType" = ?, "description" = ?,
        "district" = ?, "city" = ?, "locality" = ?, "address" = ?,
        "contactPerson" = ?, "phone" = ?, "email" = ?, "website" = ?,
        "socialLinksJson" = ?, "activities" = ?, "membershipInfo" = ?,
        "establishedYear" = ?, "mediaJson" = ?, "updatedAt" = ?
       WHERE "id" = ?`
    ).run(
      String(body.clubName ?? existing.clubName).trim(),
      body.logo !== undefined ? (body.logo ? String(body.logo).trim() : null) : existing.logo,
      String(body.requestedClubType ?? existing.requestedClubType).trim(),
      String(body.description ?? existing.description).trim(),
      String(body.district ?? existing.district).trim(),
      String(body.city ?? existing.city).trim(),
      String(body.locality ?? existing.locality ?? '').trim(),
      String(body.address ?? existing.address).trim(),
      String(body.contactPerson ?? existing.contactPerson).trim(),
      String(body.phone ?? existing.phone).trim(),
      String(body.email ?? existing.email).trim(),
      String(body.website ?? existing.website ?? '').trim(),
      body.socialLinks !== undefined ? JSON.stringify(body.socialLinks) : existing.socialLinksJson,
      String(body.activities ?? existing.activities ?? '').trim(),
      String(body.membershipInfo ?? existing.membershipInfo ?? '').trim(),
      String(body.establishedYear ?? existing.establishedYear ?? '').trim(),
      body.media !== undefined ? JSON.stringify(body.media) : existing.mediaJson,
      now,
      id
    );
    const updated = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    sendJson(res, 200, { club: formatClubRow(updated, null) });
    return true;
  }

  // Authenticated: Initiate Razorpay checkout for a club registration (uses clubs-standard pricing)
  if (req.method === 'POST' && path.match(/^\/api\/clubs\/[^/]+\/checkout$/)) {
    const actor = getActorFromReq(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const id = decodeURIComponent(path.split('/')[3]);
    const club = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!club) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    if (club.ownerUserId !== userId) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }
    if (club.paymentStatus === 'PAID') {
      sendJson(res, 400, { error: 'Payment has already been completed for this club.' });
      return true;
    }

    const pricing = getClubPricing(db);
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!rzpKeyId || !rzpKeySecret) {
      sendJson(res, 503, {
        error: 'Payment gateway is not configured on the server (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).',
        razorpayConfigured: false,
        pricing,
      });
      return true;
    }

    const auth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: pricing.amountInr * 100,
        currency: 'INR',
        receipt: `club_${id.slice(0, 24)}`,
        notes: { clubId: id, planId: pricing.planId, userId },
      }),
    });

    if (!rzpRes.ok) {
      sendJson(res, 502, { error: 'Failed to create Razorpay order' });
      return true;
    }

    const rzpOrder = await rzpRes.json();
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "Club" SET
        "registrationStatus" = 'PENDING_PAYMENT',
        "paymentStatus" = 'PENDING',
        "razorpayOrderId" = ?,
        "amountInr" = ?,
        "updatedAt" = ?
       WHERE "id" = ?`
    ).run(rzpOrder.id, pricing.amountInr, now, id);

    sendJson(res, 200, {
      razorpayConfigured: true,
      razorpayKeyId: rzpKeyId,
      razorpayOrderId: rzpOrder.id,
      amountInr: pricing.amountInr,
      planName: pricing.planName,
    });
    return true;
  }

  // Authenticated: Verify Razorpay payment signature before marking paymentStatus = 'PAID'
  if (req.method === 'POST' && path.match(/^\/api\/clubs\/[^/]+\/verify-payment$/)) {
    const actor = getActorFromReq(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const id = decodeURIComponent(path.split('/')[3]);
    const club = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!club) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    if (club.ownerUserId !== userId) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }

    // Prevent duplicate payment processing
    if (club.paymentStatus === 'PAID') {
      sendJson(res, 200, {
        verified: true,
        alreadyProcessed: true,
        club: formatClubRow(club, null),
      });
      return true;
    }

    const body = await readBody(req);
    const orderId = String(body.razorpayOrderId || '').trim();
    const paymentId = String(body.razorpayPaymentId || '').trim();
    const signature = String(body.razorpaySignature || '').trim();
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!rzpKeySecret) {
      sendJson(res, 400, {
        error: 'Payment Failed: RAZORPAY_KEY_SECRET is not configured on server for signature verification.',
      });
      return true;
    }
    if (!orderId || !paymentId || !signature || orderId !== club.razorpayOrderId) {
      sendJson(res, 400, { error: 'Payment Failed: Missing or mismatched Razorpay payment verification fields.' });
      return true;
    }

    const expectedSig = crypto
      .createHmac('sha256', rzpKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const now = new Date().toISOString();
    if (expectedSig !== signature) {
      db.prepare(
        `UPDATE "Club" SET "paymentStatus" = 'FAILED', "updatedAt" = ? WHERE "id" = ?`
      ).run(now, id);
      sendJson(res, 400, { error: 'Payment Failed: Invalid Razorpay signature.' });
      return true;
    }

    // Payment verified -> mark PAID and move to PENDING_APPROVAL (do NOT publish until Admin approves)
    db.prepare(
      `UPDATE "Club" SET
        "paymentStatus" = 'PAID',
        "razorpayPaymentId" = ?,
        "registrationStatus" = 'PENDING_APPROVAL',
        "updatedAt" = ?
       WHERE "id" = ?`
    ).run(paymentId, now, id);

    const updated = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    sendJson(res, 200, { verified: true, club: formatClubRow(updated, null) });
    return true;
  }

  // ==================== ADMIN CLUB MANAGEMENT ====================

  if (req.method === 'GET' && path === '/api/admin/clubs') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;

    const rows = db.prepare('SELECT * FROM "Club" ORDER BY "createdAt" DESC').all();
    const typeMap = new Map();
    for (const ct of db.prepare('SELECT * FROM "ClubType"').all()) {
      typeMap.set(ct.id, ct);
    }
    sendJson(res, 200, {
      clubs: rows.map((r) => formatClubRow(r, r.clubTypeId ? typeMap.get(r.clubTypeId) : null)),
    });
    return true;
  }

  // Admin: Approve club -> requires paymentStatus === 'PAID', creates or reuses ClubType dynamically
  if (req.method === 'POST' && path.match(/^\/api\/admin\/clubs\/[^/]+\/approve$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const club = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!club) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    if (club.paymentStatus !== 'PAID') {
      sendJson(res, 400, {
        error: 'Cannot approve and publish club before registration payment is verified as PAID.',
      });
      return true;
    }

    const body = await readBody(req);
    const chosenTypeName = String(body.clubTypeName || club.requestedClubType || '').trim();
    if (!chosenTypeName) {
      sendJson(res, 400, { error: 'Club type name is required to approve.' });
      return true;
    }

    const normalized = normalizeClubTypeName(chosenTypeName);
    const now = new Date().toISOString();

    let clubType = db
      .prepare('SELECT * FROM "ClubType" WHERE "normalizedName" = ?')
      .get(normalized);

    if (!clubType) {
      const ctId = genId('ctype');
      const icon = String(body.icon || suggestIconForClubType(chosenTypeName)).trim();
      db.prepare(
        `INSERT INTO "ClubType"
         ("id", "name", "normalizedName", "icon", "createdBy", "approvalStatus", "isVisible", "isActive", "createdAt")
         VALUES (?, ?, ?, ?, ?, 'APPROVED', 1, 1, ?)`
      ).run(ctId, chosenTypeName, normalized, icon, club.ownerUserId, now);
      clubType = db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(ctId);
    } else if (clubType.approvalStatus !== 'APPROVED' || clubType.isActive !== 1) {
      db.prepare(
        `UPDATE "ClubType" SET "approvalStatus" = 'APPROVED', "isActive" = 1 WHERE "id" = ?`
      ).run(clubType.id);
      clubType = db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(clubType.id);
    }

    db.prepare(
      `UPDATE "Club" SET
        "clubTypeId" = ?,
        "requestedClubType" = ?,
        "registrationStatus" = 'APPROVED',
        "adminNotes" = ?,
        "isActive" = 1,
        "updatedAt" = ?
       WHERE "id" = ?`
    ).run(clubType.id, chosenTypeName, String(body.notes || '').trim(), now, id);

    const updated = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    sendJson(res, 200, { club: formatClubRow(updated, clubType), clubType });
    return true;
  }

  // Admin: Reject or Suspend club
  if (req.method === 'POST' && path.match(/^\/api\/admin\/clubs\/[^/]+\/(reject|suspend)$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const parts = path.split('/');
    const id = decodeURIComponent(parts[4]);
    const action = parts[5];
    const club = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!club) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const body = await readBody(req);
    const status = action === 'reject' ? 'REJECTED' : 'SUSPENDED';
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "Club" SET "registrationStatus" = ?, "adminNotes" = ?, "isActive" = 0, "updatedAt" = ? WHERE "id" = ?`
    ).run(status, String(body.notes || '').trim(), now, id);
    sendJson(res, 200, { id, registrationStatus: status });
    return true;
  }

  // Admin: Edit club info
  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/clubs\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const club = db.prepare('SELECT * FROM "Club" WHERE "id" = ?').get(id);
    if (!club) {
      sendJson(res, 404, { error: 'Club not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "Club" SET
        "clubName" = ?, "description" = ?, "district" = ?, "city" = ?, "address" = ?,
        "phone" = ?, "email" = ?, "isActive" = ?, "updatedAt" = ?
       WHERE "id" = ?`
    ).run(
      String(body.clubName ?? club.clubName).trim(),
      String(body.description ?? club.description).trim(),
      String(body.district ?? club.district).trim(),
      String(body.city ?? club.city).trim(),
      String(body.address ?? club.address).trim(),
      String(body.phone ?? club.phone).trim(),
      String(body.email ?? club.email).trim(),
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : club.isActive,
      now,
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  // Admin: Delete invalid club
  if (req.method === 'DELETE' && path.match(/^\/api\/admin\/clubs\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    db.prepare('DELETE FROM "Club" WHERE "id" = ?').run(id);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  // Admin: List all ClubTypes with club counts
  if (req.method === 'GET' && path === '/api/admin/club-types') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const types = db
      .prepare(
        `SELECT ct.*,
          (SELECT COUNT(*) FROM "Club" c WHERE c."clubTypeId" = ct."id" AND c."registrationStatus" = 'APPROVED' AND c."paymentStatus" = 'PAID' AND c."isActive" = 1) AS "activeClubCount",
          (SELECT COUNT(*) FROM "Club" c WHERE c."clubTypeId" = ct."id") AS "totalClubCount"
         FROM "ClubType" ct
         ORDER BY ct."name" ASC`
      )
      .all();
    sendJson(res, 200, { clubTypes: types });
    return true;
  }

  // Admin: Update ClubType (rename, change icon, toggle visibility/active)
  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/club-types\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const ct = db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(id);
    if (!ct) {
      sendJson(res, 404, { error: 'Club category not found' });
      return true;
    }
    const body = await readBody(req);
    const nextName = String(body.name ?? ct.name).trim();
    const nextNorm = normalizeClubTypeName(nextName);

    const dup = db
      .prepare('SELECT "id" FROM "ClubType" WHERE "normalizedName" = ? AND "id" != ?')
      .get(nextNorm, id);
    if (dup) {
      sendJson(res, 409, { error: 'A category with this normalized name already exists. Use merge instead.' });
      return true;
    }

    db.prepare(
      `UPDATE "ClubType" SET
        "name" = ?,
        "normalizedName" = ?,
        "icon" = ?,
        "isVisible" = ?,
        "isActive" = ?,
        "approvalStatus" = ?
       WHERE "id" = ?`
    ).run(
      nextName,
      nextNorm,
      String(body.icon ?? ct.icon).trim(),
      body.isVisible !== undefined ? (body.isVisible ? 1 : 0) : ct.isVisible,
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : ct.isActive,
      String(body.approvalStatus ?? ct.approvalStatus).trim(),
      id
    );
    const updated = db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(id);
    sendJson(res, 200, { clubType: updated });
    return true;
  }

  // Admin: Merge duplicate ClubType into target ClubType
  if (req.method === 'POST' && path === '/api/admin/club-types/merge') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const body = await readBody(req);
    const sourceId = String(body.sourceId || '').trim();
    const targetId = String(body.targetId || '').trim();
    if (!sourceId || !targetId || sourceId === targetId) {
      sendJson(res, 400, { error: 'Valid distinct sourceId and targetId are required' });
      return true;
    }
    const target = db.prepare('SELECT * FROM "ClubType" WHERE "id" = ?').get(targetId);
    if (!target) {
      sendJson(res, 404, { error: 'Target category not found' });
      return true;
    }
    db.prepare('UPDATE "Club" SET "clubTypeId" = ?, "requestedClubType" = ? WHERE "clubTypeId" = ?').run(
      targetId,
      target.name,
      sourceId
    );
    db.prepare('DELETE FROM "ClubType" WHERE "id" = ?').run(sourceId);
    sendJson(res, 200, { merged: true, targetId });
    return true;
  }

  return false;
}

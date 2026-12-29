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

function getActor(req, verifyToken) {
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

export function ensureProfileSystemTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "DemoPricingConfig" (
      "id" TEXT PRIMARY KEY,
      "profileType" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "planName" TEXT NOT NULL,
      "amountInr" INTEGER NOT NULL,
      "validityDays" INTEGER NOT NULL DEFAULT 365,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "SubmittedProfile" (
      "id" TEXT PRIMARY KEY,
      "ownerUserId" TEXT NOT NULL,
      "profileType" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "coverImage" TEXT,
      "logoImage" TEXT,
      "district" TEXT NOT NULL,
      "locality" TEXT,
      "phone" TEXT,
      "email" TEXT,
      "planName" TEXT NOT NULL,
      "amountInr" INTEGER NOT NULL,
      "paymentStatus" TEXT NOT NULL DEFAULT 'Pending',
      "approvalStatus" TEXT NOT NULL DEFAULT 'Pending Approval',
      "validityDays" INTEGER NOT NULL DEFAULT 365,
      "expiresAt" TEXT,
      "detailsJson" TEXT,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "DemoPaymentRecord" (
      "id" TEXT PRIMARY KEY,
      "ownerUserId" TEXT NOT NULL,
      "profileId" TEXT NOT NULL REFERENCES "SubmittedProfile"("id"),
      "transactionId" TEXT NOT NULL UNIQUE,
      "profileType" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "profileName" TEXT NOT NULL,
      "planName" TEXT NOT NULL,
      "amountInr" INTEGER NOT NULL,
      "paymentStatus" TEXT NOT NULL DEFAULT 'Demo',
      "createdAt" TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_sprof_owner" ON "SubmittedProfile"("ownerUserId");
    CREATE INDEX IF NOT EXISTS "idx_sprof_cat" ON "SubmittedProfile"("profileType", "category", "approvalStatus");
    CREATE INDEX IF NOT EXISTS "idx_dpay_owner" ON "DemoPaymentRecord"("ownerUserId");

    CREATE TABLE IF NOT EXISTS "UserNotification" (
      "id" TEXT PRIMARY KEY,
      "ownerUserId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "message" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "timeLabel" TEXT NOT NULL,
      "isRead" INTEGER NOT NULL DEFAULT 0,
      "isCleared" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS "idx_unotif_owner" ON "UserNotification"("ownerUserId", "isCleared");
  `);

  const now = new Date().toISOString();
  const seeds = [
    ['personal', 'personal', 'Personal', 'Personal Profile', 300, 365],
    ['vip', 'vip', 'VIP', 'VIP Profile', 2000, 365],
    ['business_shops', 'business', 'Shops', 'Business – Shops', 300, 365],
    ['business_services', 'business', 'Services', 'Business – Services', 300, 365],
    ['business_transport', 'business', 'Transport', 'Business – Transport', 300, 365],
    ['business_travels', 'business', 'Travels', 'Business – Travels', 300, 365],
    ['government', 'government', 'Government', 'Government Profile', 400, 365],
    ['clubs', 'clubs', 'Clubs', 'Clubs Profile', 2500, 365],
    ['career_basic', 'career', 'Career Basic', 'Career Hub Basic Profile', 200, 365],
    ['career_advanced', 'career', 'Career Advanced', 'Career Hub Advanced / More Access', 800, 365],
  ];
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO "DemoPricingConfig"
    ("id", "profileType", "category", "planName", "amountInr", "validityDays", "updatedAt")
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of seeds) {
    stmt.run(...s, now);
  }
}

export async function handleProfileSystemRoutes(ctx) {
  const { req, res, path, db, sendJson, readBody, verifyToken, requireAdmin } = ctx;

  if (
    !path.startsWith('/api/profile-system') &&
    !path.startsWith('/api/admin/profile-system') &&
    !path.startsWith('/api/notifications')
  ) {
    return false;
  }

  ensureProfileSystemTables(db);

  // ==================== USER NOTIFICATIONS (PERSISTED) ====================
  if (path.startsWith('/api/notifications')) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');

    if (req.method === 'GET' && path === '/api/notifications') {
      const existing = db
        .prepare('SELECT * FROM "UserNotification" WHERE "ownerUserId" = ? ORDER BY "createdAt" DESC')
        .all(userId);
      if (existing.length === 0) {
        const now = new Date().toISOString();
        const ins = db.prepare(
          `INSERT INTO "UserNotification" ("id", "ownerUserId", "title", "message", "category", "timeLabel", "isRead", "isCleared", "createdAt")
           VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`
        );
        ins.run(genId('ntf'), userId, 'Welcome to StoreMate', 'Explore local shops, services, and E Page listings near you.', 'StoreMate', 'Today', now);
        ins.run(genId('ntf'), userId, 'Government Updates Live', 'Check verified district offices and public applications in Government.', 'Government', 'Today', now);
        ins.run(genId('ntf'), userId, 'Create Your Business Profile', 'List your shop, service, transport, or career profile in minutes.', 'Profile', 'Yesterday', now);
      }
      const rows = db
        .prepare(
          'SELECT * FROM "UserNotification" WHERE "ownerUserId" = ? AND "isCleared" = 0 ORDER BY "createdAt" DESC'
        )
        .all(userId)
        .map((r) => ({
          id: r.id,
          title: r.title,
          message: r.message,
          category: r.category,
          time: r.timeLabel,
          unread: !r.isRead,
        }));
      sendJson(res, 200, { notifications: rows });
      return true;
    }

    if (req.method === 'POST' && path === '/api/notifications/mark-all-read') {
      db.prepare('UPDATE "UserNotification" SET "isRead" = 1 WHERE "ownerUserId" = ?').run(userId);
      sendJson(res, 200, { markedAllRead: true });
      return true;
    }

    if (req.method === 'PATCH' && path.match(/^\/api\/notifications\/[^/]+\/read$/)) {
      const id = decodeURIComponent(path.split('/')[3]);
      db.prepare('UPDATE "UserNotification" SET "isRead" = 1 WHERE "id" = ? AND "ownerUserId" = ?').run(id, userId);
      sendJson(res, 200, { markedRead: true });
      return true;
    }

    if (req.method === 'DELETE' && path === '/api/notifications') {
      db.prepare('UPDATE "UserNotification" SET "isCleared" = 1, "isRead" = 1 WHERE "ownerUserId" = ?').run(userId);
      sendJson(res, 200, { cleared: true });
      return true;
    }
  }

  // Public: Configurable demo pricing
  if (req.method === 'GET' && path === '/api/profile-system/pricing') {
    const rows = db.prepare('SELECT * FROM "DemoPricingConfig" ORDER BY "id" ASC').all();
    sendJson(res, 200, { pricing: rows });
    return true;
  }

  // Authenticated: Get user's created profiles & demo payment history
  if (req.method === 'GET' && path === '/api/profile-system/my-profiles') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const profiles = db
      .prepare('SELECT * FROM "SubmittedProfile" WHERE "ownerUserId" = ? ORDER BY "createdAt" DESC')
      .all(userId)
      .map((p) => ({ ...p, details: safeJsonParse(p.detailsJson, {}) }));
    const payments = db
      .prepare('SELECT * FROM "DemoPaymentRecord" WHERE "ownerUserId" = ? ORDER BY "createdAt" DESC')
      .all(userId);
    sendJson(res, 200, { profiles, payments });
    return true;
  }

  // Authenticated: Create or update profile (before demo payment)
  if (req.method === 'POST' && path === '/api/profile-system/profiles') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Please sign in to create a profile.' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);

    const profileType = String(body.profileType || '').trim();
    const category = String(body.category || '').trim();
    const title = String(body.title || '').trim();
    const district = String(body.district || 'Coimbatore').trim();

    if (!profileType || !category || !title) {
      sendJson(res, 400, { error: 'Profile type, category, and title are required.' });
      return true;
    }

    const pricingKey = String(body.pricingId || profileType).trim();
    const plan =
      db.prepare('SELECT * FROM "DemoPricingConfig" WHERE "id" = ?').get(pricingKey) ||
      db.prepare('SELECT * FROM "DemoPricingConfig" WHERE "profileType" = ? AND "category" = ?').get(profileType, category) ||
      db.prepare('SELECT * FROM "DemoPricingConfig" WHERE "profileType" = ?').get(profileType);

    const amountInr = Number(plan?.amountInr ?? body.amountInr ?? 300);
    const planName = String(plan?.planName ?? body.planName ?? `${category} Plan`);
    const validityDays = Number(plan?.validityDays ?? 365);

    const now = new Date().toISOString();
    const id = body.id ? String(body.id) : genId('sprof');
    const existing = body.id
      ? db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(id)
      : null;

    if (existing) {
      if (existing.ownerUserId !== userId) {
        sendJson(res, 403, { error: 'You can only edit your own profile.' });
        return true;
      }
      db.prepare(
        `UPDATE "SubmittedProfile" SET
          "title" = ?, "coverImage" = ?, "logoImage" = ?, "district" = ?, "locality" = ?,
          "phone" = ?, "email" = ?, "detailsJson" = ?, "updatedAt" = ?
         WHERE "id" = ?`
      ).run(
        title,
        body.coverImage ?? existing.coverImage,
        body.logoImage ?? existing.logoImage,
        district,
        String(body.locality ?? existing.locality ?? '').trim(),
        String(body.phone ?? existing.phone ?? '').trim(),
        String(body.email ?? existing.email ?? '').trim(),
        JSON.stringify(body.details || {}),
        now,
        id
      );
      const updated = db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(id);
      sendJson(res, 200, { profile: { ...updated, details: safeJsonParse(updated.detailsJson, {}) } });
      return true;
    }

    db.prepare(
      `INSERT INTO "SubmittedProfile"
       ("id", "ownerUserId", "profileType", "category", "title", "coverImage", "logoImage", "district", "locality", "phone", "email", "planName", "amountInr", "paymentStatus", "approvalStatus", "validityDays", "expiresAt", "detailsJson", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Pending Approval', ?, NULL, ?, ?, ?)`
    ).run(
      id,
      userId,
      profileType,
      category,
      title,
      body.coverImage || null,
      body.logoImage || null,
      district,
      String(body.locality || '').trim(),
      String(body.phone || '').trim(),
      String(body.email || '').trim(),
      planName,
      amountInr,
      validityDays,
      JSON.stringify(body.details || {}),
      now,
      now
    );

    const created = db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(id);
    sendJson(res, 201, { profile: { ...created, details: safeJsonParse(created.detailsJson, {}) } });
    return true;
  }

  // Authenticated: Confirm Demo Payment (no real money, generates DEMO-TXN-...)
  if (req.method === 'POST' && path.match(/^\/api\/profile-system\/profiles\/[^/]+\/confirm-demo-payment$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const id = decodeURIComponent(path.split('/')[4]);
    const prof = db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(id);
    if (!prof) {
      sendJson(res, 404, { error: 'Profile not found' });
      return true;
    }
    if (prof.ownerUserId !== userId) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const expiresAt = new Date(now.getTime() + Number(prof.validityDays || 365) * 86400000).toISOString();
    const txnId = `DEMO-TXN-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const payId = genId('dpay');

    db.prepare(
      `INSERT INTO "DemoPaymentRecord"
       ("id", "ownerUserId", "profileId", "transactionId", "profileType", "category", "profileName", "planName", "amountInr", "paymentStatus", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Demo', ?)`
    ).run(
      payId,
      userId,
      prof.id,
      txnId,
      prof.profileType,
      prof.category,
      prof.title,
      prof.planName,
      prof.amountInr,
      nowIso
    );

    db.prepare(
      `UPDATE "SubmittedProfile" SET
        "paymentStatus" = 'Demo Paid',
        "approvalStatus" = 'Pending Approval',
        "expiresAt" = ?,
        "updatedAt" = ?
       WHERE "id" = ?`
    ).run(expiresAt, nowIso, prof.id);

    const updated = db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(prof.id);
    const payment = db.prepare('SELECT * FROM "DemoPaymentRecord" WHERE "id" = ?').get(payId);
    sendJson(res, 200, {
      profile: { ...updated, details: safeJsonParse(updated.detailsJson, {}) },
      payment,
    });
    return true;
  }

  // ==================== ADMIN PROFILE SYSTEM ====================
  if (req.method === 'GET' && path === '/api/admin/profile-system/overview') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const pricing = db.prepare('SELECT * FROM "DemoPricingConfig" ORDER BY "id" ASC').all();
    const profiles = db
      .prepare('SELECT * FROM "SubmittedProfile" ORDER BY "createdAt" DESC')
      .all()
      .map((p) => ({ ...p, details: safeJsonParse(p.detailsJson, {}) }));
    const payments = db
      .prepare('SELECT * FROM "DemoPaymentRecord" ORDER BY "createdAt" DESC')
      .all();

    const byCategory = {};
    for (const p of profiles) {
      byCategory[p.category] = (byCategory[p.category] || 0) + 1;
    }

    sendJson(res, 200, { pricing, profiles, payments, byCategory });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/profile-system\/profiles\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const prof = db.prepare('SELECT * FROM "SubmittedProfile" WHERE "id" = ?').get(id);
    if (!prof) {
      sendJson(res, 404, { error: 'Profile not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "SubmittedProfile" SET
        "approvalStatus" = ?,
        "paymentStatus" = ?,
        "validityDays" = ?,
        "expiresAt" = ?,
        "updatedAt" = ?
       WHERE "id" = ?`
    ).run(
      String(body.approvalStatus ?? prof.approvalStatus),
      String(body.paymentStatus ?? prof.paymentStatus),
      body.validityDays !== undefined ? Number(body.validityDays) : prof.validityDays,
      body.expiresAt !== undefined ? body.expiresAt : prof.expiresAt,
      now,
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/profile-system\/pricing\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const plan = db.prepare('SELECT * FROM "DemoPricingConfig" WHERE "id" = ?').get(id);
    if (!plan) {
      sendJson(res, 404, { error: 'Pricing config not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "DemoPricingConfig" SET "amountInr" = ?, "validityDays" = ?, "updatedAt" = ? WHERE "id" = ?`
    ).run(
      body.amountInr !== undefined ? Number(body.amountInr) : plan.amountInr,
      body.validityDays !== undefined ? Number(body.validityDays) : plan.validityDays,
      now,
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  return false;
}

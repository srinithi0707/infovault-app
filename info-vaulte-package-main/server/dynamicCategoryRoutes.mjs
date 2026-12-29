import crypto from 'node:crypto';

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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

export function ensureDynamicCategoryTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "DynamicCategory" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "nameTamil" TEXT,
      "normalizedName" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "icon" TEXT NOT NULL DEFAULT 'store',
      "description" TEXT,
      "profileType" TEXT NOT NULL,
      "createdBy" TEXT NOT NULL,
      "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT,
      UNIQUE("profileType", "normalizedName")
    );

    CREATE TABLE IF NOT EXISTS "DynamicSubcategory" (
      "id" TEXT PRIMARY KEY,
      "categoryId" TEXT NOT NULL REFERENCES "DynamicCategory"("id"),
      "name" TEXT NOT NULL,
      "normalizedName" TEXT NOT NULL,
      "slug" TEXT NOT NULL,
      "icon" TEXT NOT NULL DEFAULT 'store',
      "createdBy" TEXT NOT NULL,
      "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL,
      UNIQUE("categoryId", "normalizedName")
    );

    CREATE INDEX IF NOT EXISTS "idx_dyncat_type_status" ON "DynamicCategory"("profileType", "approvalStatus", "isActive");
    CREATE INDEX IF NOT EXISTS "idx_dynsub_cat_status" ON "DynamicSubcategory"("categoryId", "approvalStatus", "isActive");
  `);

  for (const col of ['"nameTamil" TEXT', '"updatedAt" TEXT', '"imageUrl" TEXT']) {
    try {
      db.exec(`ALTER TABLE "DynamicCategory" ADD COLUMN ${col}`);
    } catch {
      // Column already exists
    }
  }
}

export async function handleDynamicCategoryRoutes(ctx) {
  const { req, res, path, url, db, sendJson, readBody, verifyToken, requireAdmin } = ctx;

  if (
    !path.startsWith('/api/dynamic-categories') &&
    !path.startsWith('/api/public/listings') &&
    !path.startsWith('/api/admin/dynamic-')
  ) {
    return false;
  }

  ensureDynamicCategoryTables(db);

  // 1. Public/Creator: List categories (+ nested subcategories)
  if (req.method === 'GET' && path === '/api/dynamic-categories') {
    const profileType = (url.searchParams.get('profileType') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const actor = getActor(req, verifyToken);
    const userId = actor ? String(actor.userId || actor.id || actor.sub || '') : '';

    const cats = db
      .prepare('SELECT * FROM "DynamicCategory" WHERE "isActive" = 1 ORDER BY "name" ASC')
      .all()
      .filter((c) => {
        if (profileType && c.profileType.toLowerCase() !== profileType) return false;
        const isVisible =
          c.approvalStatus === 'APPROVED' || (userId && c.createdBy === userId);
        if (!isVisible) return false;
        if (search && !c.name.toLowerCase().includes(search)) return false;
        return true;
      });

    const subs = db
      .prepare('SELECT * FROM "DynamicSubcategory" WHERE "isActive" = 1 ORDER BY "name" ASC')
      .all()
      .filter(
        (s) => s.approvalStatus === 'APPROVED' || (userId && s.createdBy === userId)
      );

    const subMap = new Map();
    for (const s of subs) {
      const list = subMap.get(s.categoryId) || [];
      list.push(s);
      subMap.set(s.categoryId, list);
    }

    sendJson(res, 200, {
      categories: cats.map((c) => ({
        ...c,
        subcategories: subMap.get(c.id) || [],
      })),
    });
    return true;
  }

  // 2. Authenticated: Create user-submitted category (prevents duplicates under same profileType)
  if (req.method === 'POST' && path === '/api/dynamic-categories') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const nameTamil = body.nameTamil ? String(body.nameTamil).trim() : null;
    const profileType = String(body.profileType || 'business').trim().toLowerCase();
    const icon = String(body.icon || 'store').trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
    const description = String(body.description || '').trim();

    if (!name) {
      sendJson(res, 400, { error: 'Category name is required' });
      return true;
    }

    const normalizedName = name.toLowerCase().replace(/\s+/g, ' ');
    const dup = db
      .prepare(
        'SELECT * FROM "DynamicCategory" WHERE "profileType" = ? AND "normalizedName" = ?'
      )
      .get(profileType, normalizedName);
    if (dup) {
      sendJson(res, 409, {
        error: `Category "${dup.name}" already exists under ${profileType}.`,
        existing: dup,
      });
      return true;
    }

    const id = genId('dcat');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "DynamicCategory"
       ("id", "name", "nameTamil", "normalizedName", "slug", "icon", "imageUrl", "description", "profileType", "createdBy", "approvalStatus", "isActive", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 1, ?, ?)`
    ).run(id, name, nameTamil, normalizedName, slugify(name), icon, imageUrl, description, profileType, userId, now, now);

    const created = db.prepare('SELECT * FROM "DynamicCategory" WHERE "id" = ?').get(id);
    sendJson(res, 201, { category: { ...created, subcategories: [] } });
    return true;
  }

  // 3. Authenticated: Create user-submitted subcategory under parent category
  if (req.method === 'POST' && path.match(/^\/api\/dynamic-categories\/[^/]+\/subcategories$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const categoryId = decodeURIComponent(path.split('/')[3]);
    const parent = db.prepare('SELECT * FROM "DynamicCategory" WHERE "id" = ?').get(categoryId);
    if (!parent) {
      sendJson(res, 404, { error: 'Parent category not found' });
      return true;
    }

    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const icon = String(body.icon || parent.icon || 'store').trim();
    if (!name) {
      sendJson(res, 400, { error: 'Subcategory name is required' });
      return true;
    }

    const normalizedName = name.toLowerCase().replace(/\s+/g, ' ');
    const dup = db
      .prepare(
        'SELECT * FROM "DynamicSubcategory" WHERE "categoryId" = ? AND "normalizedName" = ?'
      )
      .get(categoryId, normalizedName);
    if (dup) {
      sendJson(res, 409, {
        error: `Subcategory "${dup.name}" already exists under ${parent.name}.`,
        existing: dup,
      });
      return true;
    }

    const id = genId('dsub');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "DynamicSubcategory"
       ("id", "categoryId", "name", "normalizedName", "slug", "icon", "createdBy", "approvalStatus", "isActive", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', 1, ?)`
    ).run(id, categoryId, name, normalizedName, slugify(name), icon, userId, now);

    const created = db.prepare('SELECT * FROM "DynamicSubcategory" WHERE "id" = ?').get(id);
    sendJson(res, 201, { subcategory: created });
    return true;
  }

  // 4. Public Approved Listings (from SubmittedProfile)
  if (req.method === 'GET' && path === '/api/public/listings') {
    const category = (url.searchParams.get('category') || '').trim().toLowerCase();
    const subcategory = (url.searchParams.get('subcategory') || '').trim().toLowerCase();
    const district = (url.searchParams.get('district') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const eliteOnly = url.searchParams.get('eliteOnly') === 'true';

    let rows = [];
    try {
      rows = db
        .prepare(
          `SELECT * FROM "SubmittedProfile"
           WHERE "approvalStatus" = 'Approved'
           ORDER BY "createdAt" DESC`
        )
        .all();
    } catch {
      rows = [];
    }

    const filtered = rows
      .map((r) => ({ ...r, details: safeJsonParse(r.detailsJson, {}) }))
      .filter((r) => {
        if (eliteOnly && r.profileType !== 'vip') return false;
        if (category && r.category.toLowerCase() !== category && r.profileType.toLowerCase() !== category) {
          return false;
        }
        if (
          subcategory &&
          String(r.details?.subCategory || '').toLowerCase() !== subcategory
        ) {
          return false;
        }
        if (
          district &&
          district !== 'all' &&
          district !== 'all tamil nadu' &&
          r.district.toLowerCase() !== district
        ) {
          return false;
        }
        if (search) {
          const hay = `${r.title} ${r.category} ${r.details?.subCategory || ''} ${r.district} ${r.locality || ''} ${r.details?.description || ''}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

    sendJson(res, 200, { listings: filtered });
    return true;
  }

  // ==================== ADMIN DYNAMIC CATEGORY MANAGEMENT ====================
  if (req.method === 'GET' && path === '/api/admin/dynamic-categories') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const categories = db
      .prepare('SELECT * FROM "DynamicCategory" ORDER BY "createdAt" DESC')
      .all();
    const subcategories = db
      .prepare('SELECT * FROM "DynamicSubcategory" ORDER BY "createdAt" DESC')
      .all();
    sendJson(res, 200, { categories, subcategories });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/dynamic-categories\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const cat = db.prepare('SELECT * FROM "DynamicCategory" WHERE "id" = ?').get(id);
    if (!cat) {
      sendJson(res, 404, { error: 'Category not found' });
      return true;
    }
    const body = await readBody(req);
    const nextName = String(body.name ?? cat.name).trim();
    db.prepare(
      `UPDATE "DynamicCategory" SET
        "name" = ?, "nameTamil" = ?, "normalizedName" = ?, "slug" = ?, "icon" = ?, "approvalStatus" = ?, "isActive" = ?, "updatedAt" = ?
       WHERE "id" = ?`
    ).run(
      nextName,
      body.nameTamil !== undefined ? body.nameTamil : cat.nameTamil,
      nextName.toLowerCase().replace(/\s+/g, ' '),
      slugify(nextName),
      String(body.icon ?? cat.icon).trim(),
      String(body.approvalStatus ?? cat.approvalStatus).trim(),
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : cat.isActive,
      new Date().toISOString(),
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/admin\/dynamic-categories\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const cat = db.prepare('SELECT * FROM "DynamicCategory" WHERE "id" = ?').get(id);
    if (!cat) {
      sendJson(res, 404, { error: 'Category not found' });
      return true;
    }
    const subCount = db
      .prepare('SELECT COUNT(*) AS c FROM "DynamicSubcategory" WHERE "categoryId" = ?')
      .get(id).c;
    const force = url.searchParams.get('force') === 'true';
    if (subCount > 0 && !force) {
      sendJson(res, 409, {
        error: `Category has ${subCount} subcategories. Deactivate it or pass ?force=true to delete.`,
      });
      return true;
    }
    db.prepare('DELETE FROM "DynamicSubcategory" WHERE "categoryId" = ?').run(id);
    db.prepare('DELETE FROM "DynamicCategory" WHERE "id" = ?').run(id);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/dynamic-subcategories\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[4]);
    const sub = db.prepare('SELECT * FROM "DynamicSubcategory" WHERE "id" = ?').get(id);
    if (!sub) {
      sendJson(res, 404, { error: 'Subcategory not found' });
      return true;
    }
    const body = await readBody(req);
    const nextName = String(body.name ?? sub.name).trim();
    db.prepare(
      `UPDATE "DynamicSubcategory" SET
        "name" = ?, "normalizedName" = ?, "slug" = ?, "icon" = ?, "approvalStatus" = ?, "isActive" = ?
       WHERE "id" = ?`
    ).run(
      nextName,
      nextName.toLowerCase().replace(/\s+/g, ' '),
      slugify(nextName),
      String(body.icon ?? sub.icon).trim(),
      String(body.approvalStatus ?? sub.approvalStatus).trim(),
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : sub.isActive,
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  return false;
}

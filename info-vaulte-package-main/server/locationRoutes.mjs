import crypto from 'node:crypto';
import {
  getCachedJson,
  invalidateCachePrefix,
  setCachedJson,
} from './redisClient.mjs';

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
}

function normalizeName(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function slugify(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SEEDED_TN_DISTRICTS_CITIES = [
  { district: 'Tiruppur', cities: ['Udumalpet', 'Tiruppur', 'Palladam', 'Dharapuram', 'Kangeyam', 'Avinashi'] },
  { district: 'Coimbatore', cities: ['Coimbatore', 'Pollachi', 'Mettupalayam', 'Sulur', 'Valparai'] },
  { district: 'Chennai', cities: ['Chennai', 'Tambaram', 'Velachery', 'Anna Nagar', 'T. Nagar'] },
  { district: 'Madurai', cities: ['Madurai', 'Melur', 'Thirumangalam', 'Usilampatti'] },
  { district: 'Salem', cities: ['Salem', 'Attur', 'Mettur', 'Omalur'] },
  { district: 'Tiruchirappalli', cities: ['Tiruchirappalli', 'Srirangam', 'Manapparai', 'Lalgudi'] },
  { district: 'Erode', cities: ['Erode', 'Gobichettipalayam', 'Bhavani', 'Sathyamangalam', 'Perundurai'] },
  { district: 'Vellore', cities: ['Vellore', 'Katpadi', 'Gudiyatham'] },
  { district: 'Thanjavur', cities: ['Thanjavur', 'Kumbakonam', 'Pattukkottai'] },
  { district: 'Tirunelveli', cities: ['Tirunelveli', 'Palayamkottai', 'Ambasamudram'] },
  { district: 'Thoothukudi', cities: ['Thoothukudi', 'Kovilpatti', 'Tiruchendur'] },
  { district: 'Kanniyakumari', cities: ['Nagercoil', 'Marthandam', 'Colachel'] },
  { district: 'Dindigul', cities: ['Dindigul', 'Palani', 'Oddanchatram', 'Kodaikanal'] },
  { district: 'Karur', cities: ['Karur', 'Kulithalai', 'Aravakurichi'] },
  { district: 'Namakkal', cities: ['Namakkal', 'Tiruchengode', 'Rasipuram'] },
  { district: 'Chengalpattu', cities: ['Chengalpattu', 'Mahabalipuram', 'Maraimalai Nagar'] },
  { district: 'Cuddalore', cities: ['Cuddalore', 'Chidambaram', 'Neyveli'] },
  { district: 'Dharmapuri', cities: ['Dharmapuri', 'Harur', 'Palacode'] },
  { district: 'Kanchipuram', cities: ['Kanchipuram', 'Sriperumbudur', 'Walajabad'] },
  { district: 'Krishnagiri', cities: ['Krishnagiri', 'Hosur', 'Denkanikottai'] },
  { district: 'Nagapattinam', cities: ['Nagapattinam', 'Velankanni', 'Vedaranyam'] },
  { district: 'Nilgiris', cities: ['Ooty', 'Coonoor', 'Gudalur'] },
  { district: 'Perambalur', cities: ['Perambalur', 'Kunnam'] },
  { district: 'Pudukkottai', cities: ['Pudukkottai', 'Aranthangi'] },
  { district: 'Ramanathapuram', cities: ['Ramanathapuram', 'Rameswaram', 'Paramakudi'] },
  { district: 'Ranipet', cities: ['Ranipet', 'Arcot', 'Walajapet'] },
  { district: 'Sivaganga', cities: ['Sivaganga', 'Karaikudi', 'Devakottai'] },
  { district: 'Tenkasi', cities: ['Tenkasi', 'Sankarankovil', 'Courtallam'] },
  { district: 'Theni', cities: ['Theni', 'Bodinayakanur', 'Periyakulam', 'Cumbum'] },
  { district: 'Tirupattur', cities: ['Tirupattur', 'Vaniyambadi', 'Ambur'] },
  { district: 'Tiruvallur', cities: ['Tiruvallur', 'Avadi', 'Poonamallee'] },
  { district: 'Tiruvannamalai', cities: ['Tiruvannamalai', 'Arni', 'Polur'] },
  { district: 'Tiruvarur', cities: ['Tiruvarur', 'Mannargudi', 'Thiruthuraipoondi'] },
  { district: 'Villupuram', cities: ['Villupuram', 'Tindivanam', 'Gingee'] },
  { district: 'Virudhunagar', cities: ['Virudhunagar', 'Sivakasi', 'Rajapalayam', 'Aruppukkottai'] },
  { district: 'Ariyalur', cities: ['Ariyalur', 'Jayankondam'] },
  { district: 'Kallakurichi', cities: ['Kallakurichi', 'Ulundurpet'] },
  { district: 'Mayiladuthurai', cities: ['Mayiladuthurai', 'Sirkazhi'] },
];

export function initLocationSchemaAndSeeds(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "states" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "code" TEXT NOT NULL,
      "country" TEXT NOT NULL DEFAULT 'India',
      "is_active" INTEGER NOT NULL DEFAULT 1,
      "created_at" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "districts" (
      "id" TEXT PRIMARY KEY,
      "state_id" TEXT NOT NULL REFERENCES "states"("id"),
      "name" TEXT NOT NULL,
      "normalized_name" TEXT NOT NULL,
      "is_active" INTEGER NOT NULL DEFAULT 1,
      "created_at" TEXT NOT NULL,
      UNIQUE("state_id", "normalized_name")
    );

    CREATE TABLE IF NOT EXISTS "cities" (
      "id" TEXT PRIMARY KEY,
      "district_id" TEXT NOT NULL REFERENCES "districts"("id"),
      "state_id" TEXT NOT NULL REFERENCES "states"("id"),
      "name" TEXT NOT NULL,
      "normalized_name" TEXT NOT NULL,
      "is_user_created" INTEGER NOT NULL DEFAULT 0,
      "created_by" TEXT,
      "is_active" INTEGER NOT NULL DEFAULT 1,
      "created_at" TEXT NOT NULL,
      UNIQUE("district_id", "normalized_name")
    );

    CREATE TABLE IF NOT EXISTS "user_locations" (
      "user_id" TEXT PRIMARY KEY,
      "state_id" TEXT NOT NULL REFERENCES "states"("id"),
      "district_id" TEXT NOT NULL REFERENCES "districts"("id"),
      "city_id" TEXT NOT NULL REFERENCES "cities"("id"),
      "updated_at" TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_districts_state" ON "districts"("state_id", "is_active");
    CREATE INDEX IF NOT EXISTS "idx_cities_district" ON "cities"("district_id", "is_active");
  `);

  const now = new Date().toISOString();
  db.prepare(
    'INSERT OR IGNORE INTO "states" ("id", "name", "code", "country", "is_active", "created_at") VALUES (?, ?, ?, ?, 1, ?)'
  ).run('tn', 'Tamil Nadu', 'TN', 'India', now);

  const insertDistrict = db.prepare(
    'INSERT OR IGNORE INTO "districts" ("id", "state_id", "name", "normalized_name", "is_active", "created_at") VALUES (?, ?, ?, ?, 1, ?)'
  );
  const selectDistrict = db.prepare(
    'SELECT "id" FROM "districts" WHERE "state_id" = ? AND "normalized_name" = ?'
  );
  const insertCity = db.prepare(
    'INSERT OR IGNORE INTO "cities" ("id", "district_id", "state_id", "name", "normalized_name", "is_user_created", "created_by", "is_active", "created_at") VALUES (?, ?, ?, ?, ?, 0, ?, 1, ?)'
  );

  for (const entry of SEEDED_TN_DISTRICTS_CITIES) {
    const normDist = normalizeName(entry.district);
    const distId = `dist_tn_${slugify(entry.district)}`;
    insertDistrict.run(distId, 'tn', entry.district, normDist, now);
    const actualDist = selectDistrict.get('tn', normDist);
    const resolvedDistId = actualDist?.id || distId;

    for (const cityName of entry.cities) {
      const normCity = normalizeName(cityName);
      const cityId = `city_${slugify(entry.district)}_${slugify(cityName)}`;
      insertCity.run(cityId, resolvedDistId, 'tn', cityName, normCity, 'system', now);
    }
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

export async function handleLocationRoutes(ctx) {
  const { req, res, path, url, db, sendJson, readBody, verifyToken, requireAdmin } = ctx;

  if (
    !path.startsWith('/api/locations') &&
    !path.startsWith('/api/admin/locations')
  ) {
    return false;
  }

  initLocationSchemaAndSeeds(db);

  // GET /api/locations/states
  if (req.method === 'GET' && path === '/api/locations/states') {
    const cached = await getCachedJson('loc:states');
    if (cached) {
      sendJson(res, 200, { states: cached, cached: true });
      return true;
    }
    const states = db
      .prepare('SELECT "id", "name", "code", "country" FROM "states" WHERE "is_active" = 1 ORDER BY "name" ASC')
      .all();
    await setCachedJson('loc:states', states, 120);
    sendJson(res, 200, { states });
    return true;
  }

  // GET /api/locations/districts?stateId=tn
  if (req.method === 'GET' && path === '/api/locations/districts') {
    const stateId = (url.searchParams.get('stateId') || 'tn').trim();
    const cacheKey = `loc:districts:${stateId}`;
    const cached = await getCachedJson(cacheKey);
    if (cached) {
      sendJson(res, 200, { districts: cached, cached: true });
      return true;
    }
    const districts = db
      .prepare(
        'SELECT "id", "state_id" as stateId, "name" FROM "districts" WHERE "state_id" = ? AND "is_active" = 1 ORDER BY "name" ASC'
      )
      .all(stateId);
    await setCachedJson(cacheKey, districts, 120);
    sendJson(res, 200, { districts });
    return true;
  }

  // GET /api/locations/cities?districtId=...&districtName=...
  if (req.method === 'GET' && path === '/api/locations/cities') {
    let districtId = (url.searchParams.get('districtId') || '').trim();
    const districtName = normalizeName(url.searchParams.get('districtName') || '');

    if (!districtId && districtName) {
      const dist = db
        .prepare('SELECT "id" FROM "districts" WHERE "normalized_name" = ? AND "is_active" = 1')
        .get(districtName);
      districtId = dist?.id || '';
    }

    if (!districtId) {
      const cities = db
        .prepare(
          'SELECT c."id", c."district_id" as districtId, c."state_id" as stateId, c."name", c."is_user_created" as isUserCreated, d."name" as districtName FROM "cities" c JOIN "districts" d ON d."id" = c."district_id" WHERE c."is_active" = 1 ORDER BY c."name" ASC'
        )
        .all()
        .map((c) => ({ ...c, isUserCreated: Boolean(c.isUserCreated) }));
      sendJson(res, 200, { cities });
      return true;
    }

    const cities = db
      .prepare(
        'SELECT "id", "district_id" as districtId, "state_id" as stateId, "name", "is_user_created" as isUserCreated FROM "cities" WHERE "district_id" = ? AND "is_active" = 1 ORDER BY "name" ASC'
      )
      .all(districtId)
      .map((c) => ({ ...c, isUserCreated: Boolean(c.isUserCreated) }));
    sendJson(res, 200, { cities });
    return true;
  }

  // POST /api/locations/cities (+ Add New City)
  if (req.method === 'POST' && path === '/api/locations/cities') {
    const body = await readBody(req);
    const rawName = String(body.name || '').trim();
    const cleanName = rawName.replace(/\s+/g, ' ');
    const normCity = normalizeName(cleanName);

    if (!cleanName || cleanName.length < 2) {
      sendJson(res, 400, { error: 'City / town name must be at least 2 characters.' });
      return true;
    }

    let district = null;
    if (body.districtId) {
      district = db
        .prepare('SELECT * FROM "districts" WHERE "id" = ? AND "is_active" = 1')
        .get(String(body.districtId).trim());
    } else if (body.districtName) {
      district = db
        .prepare('SELECT * FROM "districts" WHERE "normalized_name" = ? AND "is_active" = 1')
        .get(normalizeName(body.districtName));
    }

    if (!district) {
      sendJson(res, 404, { error: 'Selected district was not found.' });
      return true;
    }

    const existing = db
      .prepare(
        'SELECT * FROM "cities" WHERE "district_id" = ? AND "normalized_name" = ?'
      )
      .get(district.id, normCity);

    if (existing) {
      if (!existing.is_active) {
        db.prepare('UPDATE "cities" SET "is_active" = 1, "name" = ? WHERE "id" = ?').run(
          cleanName,
          existing.id
        );
        sendJson(res, 200, {
          city: {
            id: existing.id,
            districtId: district.id,
            districtName: district.name,
            stateId: district.state_id,
            name: cleanName,
            isUserCreated: Boolean(existing.is_user_created),
          },
        });
        return true;
      }
      sendJson(res, 409, {
        error: `"${existing.name}" already exists in ${district.name} district.`,
        city: {
          id: existing.id,
          districtId: district.id,
          districtName: district.name,
          stateId: district.state_id,
          name: existing.name,
          isUserCreated: Boolean(existing.is_user_created),
        },
      });
      return true;
    }

    const actor = getActor(req, verifyToken);
    const createdBy = actor ? String(actor.userId || actor.id || actor.sub || 'user') : 'guest';
    const id = genId('city');
    const now = new Date().toISOString();

    db.prepare(
      'INSERT INTO "cities" ("id", "district_id", "state_id", "name", "normalized_name", "is_user_created", "created_by", "is_active", "created_at") VALUES (?, ?, ?, ?, ?, 1, ?, 1, ?)'
    ).run(id, district.id, district.state_id, cleanName, normCity, createdBy, now);
    await invalidateCachePrefix('loc:');

    sendJson(res, 201, {
      city: {
        id,
        districtId: district.id,
        districtName: district.name,
        stateId: district.state_id,
        name: cleanName,
        isUserCreated: true,
      },
    });
    return true;
  }

  // GET / POST /api/locations/user-location
  if (req.method === 'GET' && path === '/api/locations/user-location') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const row = db
      .prepare(
        `SELECT ul."user_id" as userId, ul."state_id" as stateId, s."name" as stateName,
                ul."district_id" as districtId, d."name" as districtName,
                ul."city_id" as cityId, c."name" as cityName, ul."updated_at" as updatedAt
         FROM "user_locations" ul
         JOIN "states" s ON s."id" = ul."state_id"
         JOIN "districts" d ON d."id" = ul."district_id"
         JOIN "cities" c ON c."id" = ul."city_id"
         WHERE ul."user_id" = ?`
      )
      .get(userId);
    sendJson(res, 200, { location: row || null });
    return true;
  }

  if (req.method === 'POST' && path === '/api/locations/user-location') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const stateId = String(body.stateId || 'tn').trim();
    const districtId = String(body.districtId || '').trim();
    const cityId = String(body.cityId || '').trim();

    if (!districtId || !cityId) {
      sendJson(res, 400, { error: 'districtId and cityId are required.' });
      return true;
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "user_locations" ("user_id", "state_id", "district_id", "city_id", "updated_at")
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT("user_id") DO UPDATE SET
         "state_id" = excluded."state_id",
         "district_id" = excluded."district_id",
         "city_id" = excluded."city_id",
         "updated_at" = excluded."updated_at"`
    ).run(userId, stateId, districtId, cityId, now);

    sendJson(res, 200, { saved: true, stateId, districtId, cityId, updatedAt: now });
    return true;
  }

  // Admin Location Management
  if (path.startsWith('/api/admin/locations')) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;

    if (req.method === 'GET' && path === '/api/admin/locations/tree') {
      const states = db.prepare('SELECT * FROM "states" WHERE "is_active" = 1 ORDER BY "name" ASC').all();
      const districts = db.prepare('SELECT * FROM "districts" WHERE "is_active" = 1 ORDER BY "name" ASC').all();
      const cities = db
        .prepare(
          'SELECT c.*, d."name" as districtName FROM "cities" c JOIN "districts" d ON d."id" = c."district_id" WHERE c."is_active" = 1 ORDER BY d."name" ASC, c."name" ASC'
        )
        .all()
        .map((c) => ({ ...c, isUserCreated: Boolean(c.is_user_created) }));
      sendJson(res, 200, { states, districts, cities });
      return true;
    }

    if (req.method === 'POST' && path === '/api/admin/locations/districts') {
      const body = await readBody(req);
      const name = String(body.name || '').trim().replace(/\s+/g, ' ');
      const stateId = String(body.stateId || 'tn').trim();
      if (!name) {
        sendJson(res, 400, { error: 'District name is required.' });
        return true;
      }
      const norm = normalizeName(name);
      const dup = db
        .prepare('SELECT * FROM "districts" WHERE "state_id" = ? AND "normalized_name" = ?')
        .get(stateId, norm);
      if (dup && dup.is_active) {
        sendJson(res, 409, { error: `District "${dup.name}" already exists.` });
        return true;
      }
      const id = dup?.id || `dist_${stateId}_${slugify(name)}`;
      const now = new Date().toISOString();
      if (dup) {
        db.prepare('UPDATE "districts" SET "name" = ?, "is_active" = 1 WHERE "id" = ?').run(name, id);
      } else {
        db.prepare(
          'INSERT INTO "districts" ("id", "state_id", "name", "normalized_name", "is_active", "created_at") VALUES (?, ?, ?, ?, 1, ?)'
        ).run(id, stateId, name, norm, now);
      }
      sendJson(res, 201, { district: db.prepare('SELECT * FROM "districts" WHERE "id" = ?').get(id) });
      return true;
    }

    if (req.method === 'DELETE' && path.match(/^\/api\/admin\/locations\/districts\/[^/]+$/)) {
      const id = decodeURIComponent(path.split('/').pop());
      db.prepare('UPDATE "districts" SET "is_active" = 0 WHERE "id" = ?').run(id);
      sendJson(res, 200, { deleted: true, id });
      return true;
    }

    if (req.method === 'POST' && path === '/api/admin/locations/cities') {
      const body = await readBody(req);
      const name = String(body.name || '').trim().replace(/\s+/g, ' ');
      const districtId = String(body.districtId || '').trim();
      if (!name || !districtId) {
        sendJson(res, 400, { error: 'districtId and city name are required.' });
        return true;
      }
      const dist = db.prepare('SELECT * FROM "districts" WHERE "id" = ?').get(districtId);
      if (!dist) {
        sendJson(res, 404, { error: 'District not found.' });
        return true;
      }
      const norm = normalizeName(name);
      const dup = db
        .prepare('SELECT * FROM "cities" WHERE "district_id" = ? AND "normalized_name" = ?')
        .get(districtId, norm);
      if (dup && dup.is_active) {
        sendJson(res, 409, { error: `City "${dup.name}" already exists in ${dist.name}.` });
        return true;
      }
      const id = dup?.id || genId('city');
      const now = new Date().toISOString();
      if (dup) {
        db.prepare('UPDATE "cities" SET "name" = ?, "is_active" = 1 WHERE "id" = ?').run(name, id);
      } else {
        db.prepare(
          'INSERT INTO "cities" ("id", "district_id", "state_id", "name", "normalized_name", "is_user_created", "created_by", "is_active", "created_at") VALUES (?, ?, ?, ?, ?, 0, ?, 1, ?)'
        ).run(id, districtId, dist.state_id, name, norm, 'admin', now);
      }
      sendJson(res, 201, { city: db.prepare('SELECT * FROM "cities" WHERE "id" = ?').get(id) });
      return true;
    }

    if (req.method === 'PUT' && path.match(/^\/api\/admin\/locations\/cities\/[^/]+$/)) {
      const id = decodeURIComponent(path.split('/').pop());
      const body = await readBody(req);
      const name = String(body.name || '').trim().replace(/\s+/g, ' ');
      if (!name) {
        sendJson(res, 400, { error: 'City name is required.' });
        return true;
      }
      db.prepare('UPDATE "cities" SET "name" = ?, "normalized_name" = ? WHERE "id" = ?').run(
        name,
        normalizeName(name),
        id
      );
      sendJson(res, 200, { city: db.prepare('SELECT * FROM "cities" WHERE "id" = ?').get(id) });
      return true;
    }

    if (req.method === 'DELETE' && path.match(/^\/api\/admin\/locations\/cities\/[^/]+$/)) {
      const id = decodeURIComponent(path.split('/').pop());
      db.prepare('UPDATE "cities" SET "is_active" = 0 WHERE "id" = ?').run(id);
      sendJson(res, 200, { deleted: true, id });
      return true;
    }
  }

  return false;
}

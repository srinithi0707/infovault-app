import { createHmac, randomBytes, randomInt } from 'node:crypto';
import { getRedisClient } from './redisClient.mjs';

function hashOtp(otp, salt, secret) {
  return createHmac('sha256', secret).update(`${salt}:${otp}`).digest('hex');
}

function hashTokenValue(token) {
  return createHmac('sha256', 'storemate_rt_v1').update(token).digest('hex');
}

export function initAuthSecuritySchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "otp_challenges" (
      "id" TEXT PRIMARY KEY,
      "identifier" TEXT NOT NULL,
      "purpose" TEXT NOT NULL,
      "otp_hash" TEXT NOT NULL,
      "salt" TEXT NOT NULL,
      "attempts" INTEGER NOT NULL DEFAULT 0,
      "expires_at" INTEGER NOT NULL,
      "consumed_at" INTEGER,
      "created_at" INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "refresh_tokens" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL,
      "token_hash" TEXT NOT NULL UNIQUE,
      "expires_at" INTEGER NOT NULL,
      "revoked_at" INTEGER,
      "created_at" INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "revoked_tokens" (
      "jti" TEXT PRIMARY KEY,
      "expires_at" INTEGER NOT NULL,
      "revoked_at" INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_otp_ident" ON "otp_challenges"("identifier", "purpose");
    CREATE INDEX IF NOT EXISTS "idx_rt_user" ON "refresh_tokens"("user_id", "revoked_at");
  `);

  for (const col of [
    '"is_verified" INTEGER NOT NULL DEFAULT 0',
    '"username" TEXT',
    '"bio" TEXT',
    '"profession" TEXT',
    '"profile_completed" INTEGER NOT NULL DEFAULT 0',
  ]) {
    try {
      db.exec(`ALTER TABLE "customer_accounts" ADD COLUMN ${col}`);
    } catch {
      // Column already exists
    }
  }
  try {
    db.exec(
      'CREATE UNIQUE INDEX IF NOT EXISTS "idx_customer_username" ON "customer_accounts"(lower("username")) WHERE "username" IS NOT NULL AND "username" != \'\''
    );
  } catch {
    // Index creation fallback
  }
}

export function isTokenRevoked(db, jti) {
  if (!jti) return false;
  const row = db
    .prepare('SELECT "jti" FROM "revoked_tokens" WHERE "jti" = ?')
    .get(jti);
  return Boolean(row);
}

export async function revokeAccessToken(db, jti, expMs) {
  if (!jti) return;
  const now = Date.now();
  const expiresAt = expMs || now + 7 * 24 * 60 * 60 * 1000;
  db.prepare(
    'INSERT OR IGNORE INTO "revoked_tokens" ("jti", "expires_at", "revoked_at") VALUES (?, ?, ?)'
  ).run(jti, expiresAt, now);

  try {
    const redis = await getRedisClient();
    if (redis) {
      const ttlSec = Math.max(60, Math.ceil((expiresAt - now) / 1000));
      await redis.set(`revoked:jti:${jti}`, '1', { EX: ttlSec });
    }
  } catch {
    // SQLite store remains authoritative fallback
  }
}

export function createRefreshTokenRecord(db, userId) {
  const raw = `sm_rt_${randomBytes(32).toString('hex')}`;
  const tokenHash = hashTokenValue(raw);
  const id = `rt_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
  const now = Date.now();
  const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // 30 days
  db.prepare(
    'INSERT INTO "refresh_tokens" ("id", "user_id", "token_hash", "expires_at", "revoked_at", "created_at") VALUES (?, ?, ?, ?, NULL, ?)'
  ).run(id, userId, tokenHash, expiresAt, now);
  return raw;
}

export async function handleAuthSecurityRoutes(ctx) {
  const {
    req,
    res,
    path,
    db,
    sendJson,
    readBody,
    verifyToken,
    signToken,
    hashPassword,
    tokenSecret,
    requireCustomer,
  } = ctx;

  if (
    !path.startsWith('/api/auth/send-otp') &&
    !path.startsWith('/api/auth/verify-otp') &&
    !path.startsWith('/api/auth/forgot-password') &&
    !path.startsWith('/api/auth/reset-password') &&
    !path.startsWith('/api/auth/refresh') &&
    !path.startsWith('/api/auth/logout') &&
    !path.startsWith('/api/auth/profile')
  ) {
    return false;
  }

  initAuthSecuritySchema(db);

  // 1. Send OTP (with 60s resend cooldown + hashed storage)
  if (req.method === 'POST' && (path === '/api/auth/send-otp' || path === '/api/auth/forgot-password')) {
    const body = await readBody(req);
    const identifier = String(body.identifier || body.phone || body.email || '').trim().toLowerCase();
    const purpose = path === '/api/auth/forgot-password' ? 'password_reset' : String(body.purpose || 'verify');

    if (!identifier || identifier.length < 5) {
      sendJson(res, 400, { error: 'Valid phone number or email is required.' });
      return true;
    }

    if (purpose === 'password_reset') {
      const user = db
        .prepare('SELECT "id" FROM "customer_accounts" WHERE "phone" = ? OR lower("email") = ?')
        .get(identifier, identifier);
      if (!user) {
        // Uniform response to avoid account enumeration
        sendJson(res, 200, { sent: true, message: 'If an account matches, an OTP has been issued.' });
        return true;
      }
    }

    const latest = db
      .prepare(
        'SELECT "created_at" FROM "otp_challenges" WHERE "identifier" = ? AND "purpose" = ? ORDER BY "created_at" DESC LIMIT 1'
      )
      .get(identifier, purpose);
    const now = Date.now();
    if (latest && now - latest.created_at < 60_000) {
      const waitSec = Math.ceil((60_000 - (now - latest.created_at)) / 1000);
      sendJson(res, 429, { error: `Please wait ${waitSec}s before requesting another OTP.` });
      return true;
    }

    const otp = String(randomInt(100000, 999999));
    const salt = randomBytes(12).toString('hex');
    const otpHash = hashOtp(otp, salt, tokenSecret);
    const id = `otp_${now.toString(36)}_${randomBytes(3).toString('hex')}`;
    const expiresAt = now + 5 * 60 * 1000; // 5 minutes

    db.prepare(
      'INSERT INTO "otp_challenges" ("id", "identifier", "purpose", "otp_hash", "salt", "attempts", "expires_at", "consumed_at", "created_at") VALUES (?, ?, ?, ?, ?, 0, ?, NULL, ?)'
    ).run(id, identifier, purpose, otpHash, salt, expiresAt, now);

    const isProd = process.env.NODE_ENV === 'production';
    sendJson(res, 200, {
      sent: true,
      expiresInSeconds: 300,
      ...(isProd ? {} : { testOtp: otp }),
    });
    return true;
  }

  // 2. Verify OTP
  if (req.method === 'POST' && path === '/api/auth/verify-otp') {
    const body = await readBody(req);
    const identifier = String(body.identifier || body.phone || body.email || '').trim().toLowerCase();
    const otp = String(body.otp || '').trim();
    const purpose = String(body.purpose || 'verify');

    if (!identifier || !otp) {
      sendJson(res, 400, { error: 'Identifier and OTP are required.' });
      return true;
    }

    const challenge = db
      .prepare(
        'SELECT * FROM "otp_challenges" WHERE "identifier" = ? AND "purpose" = ? AND "consumed_at" IS NULL ORDER BY "created_at" DESC LIMIT 1'
      )
      .get(identifier, purpose);

    if (!challenge) {
      sendJson(res, 400, { error: 'No active OTP found. Please request a new OTP.' });
      return true;
    }
    if (Date.now() > challenge.expires_at) {
      sendJson(res, 400, { error: 'OTP has expired. Please request a new OTP.' });
      return true;
    }
    if (challenge.attempts >= 5) {
      sendJson(res, 429, { error: 'Too many failed OTP attempts. Request a new OTP.' });
      return true;
    }

    const candidateHash = hashOtp(otp, challenge.salt, tokenSecret);
    if (candidateHash !== challenge.otp_hash) {
      db.prepare('UPDATE "otp_challenges" SET "attempts" = "attempts" + 1 WHERE "id" = ?').run(
        challenge.id
      );
      sendJson(res, 400, { error: 'Incorrect OTP.' });
      return true;
    }

    db.prepare('UPDATE "otp_challenges" SET "consumed_at" = ? WHERE "id" = ?').run(
      Date.now(),
      challenge.id
    );
    db.prepare(
      'UPDATE "customer_accounts" SET "is_verified" = 1 WHERE "phone" = ? OR lower("email") = ?'
    ).run(identifier, identifier);

    sendJson(res, 200, { verified: true });
    return true;
  }

  // 3. Reset Password with OTP
  if (req.method === 'POST' && path === '/api/auth/reset-password') {
    const body = await readBody(req);
    const identifier = String(body.identifier || body.phone || body.email || '').trim().toLowerCase();
    const otp = String(body.otp || '').trim();
    const newPassword = String(body.newPassword || '');

    if (!identifier || !otp || newPassword.length < 6) {
      sendJson(res, 400, { error: 'Identifier, OTP, and new password (min 6 chars) are required.' });
      return true;
    }

    const challenge = db
      .prepare(
        'SELECT * FROM "otp_challenges" WHERE "identifier" = ? AND "purpose" = \'password_reset\' AND "consumed_at" IS NULL ORDER BY "created_at" DESC LIMIT 1'
      )
      .get(identifier);

    if (!challenge || Date.now() > challenge.expires_at) {
      sendJson(res, 400, { error: 'Invalid or expired password reset OTP.' });
      return true;
    }
    if (challenge.attempts >= 5) {
      sendJson(res, 429, { error: 'Too many failed attempts. Request a new OTP.' });
      return true;
    }
    if (hashOtp(otp, challenge.salt, tokenSecret) !== challenge.otp_hash) {
      db.prepare('UPDATE "otp_challenges" SET "attempts" = "attempts" + 1 WHERE "id" = ?').run(
        challenge.id
      );
      sendJson(res, 400, { error: 'Incorrect password reset OTP.' });
      return true;
    }

    const acc = db
      .prepare('SELECT "id" FROM "customer_accounts" WHERE "phone" = ? OR lower("email") = ?')
      .get(identifier, identifier);
    if (!acc) {
      sendJson(res, 404, { error: 'Account not found.' });
      return true;
    }

    const now = Date.now();
    db.prepare('UPDATE "otp_challenges" SET "consumed_at" = ? WHERE "id" = ?').run(now, challenge.id);
    db.prepare('UPDATE "customer_accounts" SET "password_hash" = ? WHERE "id" = ?').run(
      hashPassword(newPassword),
      acc.id
    );
    // Revoke all old refresh tokens for security
    db.prepare('UPDATE "refresh_tokens" SET "revoked_at" = ? WHERE "user_id" = ? AND "revoked_at" IS NULL').run(
      now,
      acc.id
    );

    sendJson(res, 200, { reset: true });
    return true;
  }

  // 4. Refresh Token Rotation
  if (req.method === 'POST' && path === '/api/auth/refresh') {
    const body = await readBody(req);
    const rawRefresh = String(body.refreshToken || '').trim();
    if (!rawRefresh) {
      sendJson(res, 400, { error: 'refreshToken is required.' });
      return true;
    }
    const tokenHash = hashTokenValue(rawRefresh);
    const record = db
      .prepare('SELECT * FROM "refresh_tokens" WHERE "token_hash" = ?')
      .get(tokenHash);

    if (!record || record.revoked_at !== null || Date.now() > record.expires_at) {
      sendJson(res, 401, { error: 'Invalid or expired refresh token.' });
      return true;
    }

    const now = Date.now();
    db.prepare('UPDATE "refresh_tokens" SET "revoked_at" = ? WHERE "id" = ?').run(now, record.id);

    const newAccessToken = signToken({
      id: record.user_id,
      role: 'customer',
      jti: randomBytes(12).toString('hex'),
      exp: now + 1000 * 60 * 60 * 24 * 7,
    });
    const newRefreshToken = createRefreshTokenRecord(db, record.user_id);

    sendJson(res, 200, {
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
    return true;
  }

  // 5. Logout & Token Revocation
  if (req.method === 'POST' && path === '/api/auth/logout') {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const decoded = verifyToken(token);
    if (decoded?.jti) {
      await revokeAccessToken(db, decoded.jti, decoded.exp);
    }
    const body = await readBody(req).catch(() => ({}));
    if (body?.refreshToken) {
      const rHash = hashTokenValue(String(body.refreshToken));
      db.prepare('UPDATE "refresh_tokens" SET "revoked_at" = ? WHERE "token_hash" = ?').run(
        Date.now(),
        rHash
      );
    }
    sendJson(res, 200, { loggedOut: true });
    return true;
  }

  // 6. Authenticated User Profile Update (ownership enforced)
  if (req.method === 'PUT' && path === '/api/auth/profile') {
    const cust = requireCustomer(req, res);
    if (!cust) return true;

    const body = await readBody(req);
    const acc = db
      .prepare('SELECT * FROM "customer_accounts" WHERE "id" = ?')
      .get(cust.id);
    if (!acc) {
      sendJson(res, 404, { error: 'Account not found.' });
      return true;
    }

    const fullName = body.fullName !== undefined ? String(body.fullName).trim() : acc.full_name;
    const rawUsername = body.username !== undefined ? String(body.username).trim().replace(/^@+/, '').toLowerCase() : (acc.username || '');
    const rawBio = body.bio !== undefined ? String(body.bio).replace(/[\u0000-\u001F\u007F]/g, '').trim() : (acc.bio || '');
    const profession = body.profession !== undefined ? String(body.profession).trim() : (acc.profession || '');
    const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : acc.email;
    const phone = body.phone !== undefined ? String(body.phone).trim() : acc.phone;
    const profileImage = body.profileImage !== undefined ? String(body.profileImage).trim() : acc.profile_image;
    const district = body.district !== undefined ? String(body.district).trim() : acc.district;
    const city = body.city !== undefined ? String(body.city).trim() : acc.city;

    if (!fullName || fullName.length < 2 || fullName.length > 80) {
      sendJson(res, 400, { error: 'Full Name must be between 2 and 80 characters.' });
      return true;
    }
    if (rawUsername && !/^[a-z0-9_.]{3,30}$/.test(rawUsername)) {
      sendJson(res, 400, {
        error: 'Username must be 3–30 characters using lowercase letters, numbers, underscores, or periods.',
      });
      return true;
    }
    if (rawBio.length > 220) {
      sendJson(res, 400, { error: 'Bio must be 220 characters or less.' });
      return true;
    }
    if (
      profileImage &&
      !/^(https?:\/\/|data:image\/(jpeg|jpg|png|webp);base64,)/i.test(profileImage)
    ) {
      sendJson(res, 400, { error: 'Invalid profile image format.' });
      return true;
    }
    if (profileImage.length > 4_500_000) {
      sendJson(res, 400, { error: 'Profile image is too large. Please choose a smaller image.' });
      return true;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendJson(res, 400, { error: 'Invalid email format.' });
      return true;
    }
    if (phone && phone.replace(/[^\d]/g, '').length < 10) {
      sendJson(res, 400, { error: 'Phone number must contain at least 10 digits.' });
      return true;
    }

    if (rawUsername) {
      const dupUsername = db
        .prepare('SELECT "id" FROM "customer_accounts" WHERE lower("username") = ? AND "id" != ?')
        .get(rawUsername, acc.id);
      if (dupUsername) {
        sendJson(res, 409, { error: 'Username is already taken. Please choose another.' });
        return true;
      }
    }
    if (phone) {
      const dupPhone = db
        .prepare('SELECT "id" FROM "customer_accounts" WHERE "phone" = ? AND "id" != ?')
        .get(phone, acc.id);
      if (dupPhone) {
        sendJson(res, 409, { error: 'Phone number is already registered to another account.' });
        return true;
      }
    }
    if (email) {
      const dupEmail = db
        .prepare('SELECT "id" FROM "customer_accounts" WHERE lower("email") = ? AND "id" != ?')
        .get(email, acc.id);
      if (dupEmail) {
        sendJson(res, 409, { error: 'Email is already registered to another account.' });
        return true;
      }
    }

    db.prepare(
      'UPDATE "customer_accounts" SET "full_name" = ?, "username" = ?, "bio" = ?, "profession" = ?, "email" = ?, "phone" = ?, "profile_image" = ?, "district" = ?, "city" = ?, "profile_completed" = 1 WHERE "id" = ?'
    ).run(fullName, rawUsername || null, rawBio, profession, email, phone, profileImage, district, city, acc.id);

    db.prepare(
      'UPDATE "customers" SET "full_name" = ?, "email" = ?, "phone" = ?, "profile_image" = ?, "district" = ? WHERE "id" = ?'
    ).run(fullName, email || 'not-provided@storemate.in', phone, profileImage, district, acc.id);

    sendJson(res, 200, {
      user: {
        id: acc.id,
        fullName,
        username: rawUsername,
        bio: rawBio,
        profession,
        email,
        phone,
        profileImage,
        district,
        city,
        profileCompleted: true,
        role: 'customer',
        isVerified: Boolean(acc.is_verified),
      },
    });
    return true;
  }

  return false;
}

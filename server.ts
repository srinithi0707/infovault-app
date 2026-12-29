import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import multer from 'multer';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  APK_TEMP_DIR,
  DEFAULT_SETTINGS,
  cleanupExpiredSessions,
  closeDatabase,
  dbClient,
  getAllSettings,
  initDatabase,
} from './server/db.ts';
import {
  SlidingWindowRateLimiter,
  computeFileSha256,
  computeSubmissionFingerprint,
  generateSessionToken,
  hashIp,
  hashPassword,
  hashToken,
  isValidEmail,
  isValidSafeUrl,
  sanitizeVersionForFilename,
  timingSafeEqualStrings,
  verifyApkMagicBytes,
  verifyPassword,
} from './server/security.ts';
import { deleteApkObject, streamApkObject, uploadApkObject } from './server/storage.ts';

const PORT = Number(process.env.PORT || 3000);
const MAX_APK_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const loginLimiter = new SlidingWindowRateLimiter(5, 15 * 60 * 1000);
const reviewLimiter = new SlidingWindowRateLimiter(5, 60 * 60 * 1000);
const contactLimiter = new SlidingWindowRateLimiter(6, 60 * 60 * 1000);

const ALLOWED_SETTING_KEYS = new Set(Object.keys(DEFAULT_SETTINGS));
const URL_SETTING_KEYS = new Set([
  'app_store_url',
  'website_url',
  'social_instagram',
  'social_youtube',
  'social_facebook',
  'social_x',
  'social_linkedin',
]);

interface AuthenticatedRequest extends Request {
  adminUsername?: string;
}

function asyncHandler(
  fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function getClientIp(req: Request): string {
  // Rely on Express trust proxy (configured via app.set('trust proxy', 1))
  // rather than raw X-Forwarded-For header to prevent spoofing.
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isLocalRequest(req: Request): boolean {
  const ip = getClientIp(req);
  const hasForwardedHost = Boolean(req.headers['x-forwarded-host']);
  return !hasForwardedHost && (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1');
}

function hasEnvAdminCredentials(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

function getEnvAdminUsername(): string {
  return (process.env.ADMIN_USERNAME || 'admin').trim() || 'admin';
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function verifyAdminSession(req: AuthenticatedRequest): Promise<string | null> {
  await cleanupExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = await dbClient.queryOne<{ username: string; expires_at: string }>(
    'SELECT username, expires_at FROM admin_sessions WHERE token_hash = ?',
    [tokenHash]
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await dbClient.execute('DELETE FROM admin_sessions WHERE token_hash = ?', [tokenHash]);
    return null;
  }
  return row.username;
}

async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const username = await verifyAdminSession(req);
    if (!username) {
      res.status(401).json({ error: 'Authentication required. Please sign in again.' });
      return;
    }
    req.adminUsername = username;
    next();
  } catch (err) {
    next(err);
  }
}

async function createAdminSession(username: string): Promise<{ token: string; expiresAt: string }> {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  await dbClient.execute(
    'INSERT INTO admin_sessions (token_hash, username, expires_at, created_at) VALUES (?, ?, ?, ?)',
    [tokenHash, username, expiresAt, now.toISOString()]
  );
  return { token, expiresAt };
}

async function getLatestPublishedVersion() {
  const row = await dbClient.queryOne<{
    id: number;
    version: string;
    releaseNotes: string;
    compatibility: string;
    publishedAt: string;
    originalFilename: string;
    fileSize: number | string;
    sha256Hash: string;
    downloadCount: number | string;
  }>(
    `SELECT
      v.id,
      v.version,
      v.release_notes AS "releaseNotes",
      v.compatibility,
      v.published_at AS "publishedAt",
      f.original_filename AS "originalFilename",
      f.file_size AS "fileSize",
      f.sha256_hash AS "sha256Hash",
      (SELECT COUNT(*) FROM download_records d WHERE d.app_version_id = v.id) AS "downloadCount"
    FROM app_versions v
    INNER JOIN apk_files f ON f.id = v.apk_file_id
    WHERE v.is_published = 1 AND v.is_latest = 1
    ORDER BY v.published_at DESC, v.id DESC
    LIMIT 1`
  );
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    fileSize: Number(row.fileSize),
    downloadCount: Number(row.downloadCount || 0),
  };
}

function getPublicBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && isValidSafeUrl(envUrl)) return envUrl;
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0].trim() || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0].trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(APK_TEMP_DIR, { recursive: true });
    cb(null, APK_TEMP_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ext === '.apk' ? '.apk' : '.bin';
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
    cb(null, unique);
  },
});

const apkUpload = multer({
  storage: uploadStorage,
  limits: {
    fileSize: MAX_APK_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext !== '.apk') {
      cb(new Error('Only Android .apk files are permitted.'));
      return;
    }
    cb(null, true);
  },
});

function removeFileQuietly(filePath: string | undefined): void {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup failures
  }
}

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Environment-based CORS (no wildcard origins; supports Vercel frontend -> Render APK upload/download)
  const allowedOrigins = new Set<string>(
    `${process.env.CORS_ORIGIN || ''},${process.env.CORS_ORIGINS || ''}`
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
  const appUrlOrigin = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (appUrlOrigin && isValidSafeUrl(appUrlOrigin)) {
    try {
      allowedOrigins.add(new URL(appUrlOrigin).origin);
    } catch {
      // ignore invalid APP_URL
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    for (const devOrigin of [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ]) {
      allowedOrigins.add(devOrigin);
    }
  }

  app.use((req, res, next) => {
    const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Range');
      res.setHeader(
        'Access-Control-Expose-Headers',
        'Content-Length, Content-Disposition, Content-Range, Accept-Ranges, X-InfoVault-SHA256'
      );
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    } else if (req.method === 'OPTIONS' && origin) {
      res.status(403).json({ error: 'Origin not allowed by CORS policy.' });
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Health Check
  app.get(
    '/api/health',
    asyncHandler(async (_req, res) => {
      await dbClient.queryOne('SELECT 1 AS ok');
      res.json({ status: 'ok', service: 'infovault-website', timestamp: new Date().toISOString() });
    })
  );

  // SEO Endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getPublicBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin/\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getPublicBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const urls = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly' },
      { loc: `${baseUrl}/app/`, priority: '0.8', changefreq: 'weekly' },
      { loc: `${baseUrl}/privacy`, priority: '0.3', changefreq: 'yearly' },
      { loc: `${baseUrl}/terms`, priority: '0.3', changefreq: 'yearly' },
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Public Overview & Dynamic Stats
  app.get(
    '/api/public/overview',
    asyncHandler(async (_req, res) => {
      const latestVersion = await getLatestPublishedVersion();
      const downloadCountRow = await dbClient.queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM download_records'
      );
      const reviewAgg = await dbClient.queryOne<{
        count: number | string;
        avgRating: number | string | null;
      }>(
        "SELECT COUNT(*) AS count, AVG(rating) AS \"avgRating\" FROM user_reviews WHERE status = 'approved'"
      );
      const settings = await getAllSettings();
      const categoriesCount = Math.max(1, Number.parseInt(settings.categories_count || '5', 10) || 5);
      const avgNum =
        reviewAgg && reviewAgg.avgRating !== null ? Number(reviewAgg.avgRating) : null;

      res.json({
        latestVersion,
        stats: {
          totalDownloads: Number(downloadCountRow?.count || 0),
          currentVersion: latestVersion ? latestVersion.version : null,
          approvedReviewsCount: Number(reviewAgg?.count || 0),
          averageRating: avgNum !== null ? Math.round(avgNum * 10) / 10 : null,
          categoriesCount,
        },
        settings,
      });
    })
  );

  // Public Reviews
  app.get(
    '/api/public/reviews',
    asyncHandler(async (_req, res) => {
      const reviews = await dbClient.queryAll<{
        id: number;
        userName: string;
        rating: number;
        description: string;
        createdAt: string;
      }>(
        `SELECT
          id,
          user_name AS "userName",
          rating,
          description,
          created_at AS "createdAt"
        FROM user_reviews
        WHERE status = 'approved'
        ORDER BY created_at DESC, id DESC
        LIMIT 100`
      );

      const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let sum = 0;
      for (const r of reviews) {
        const star = Math.min(5, Math.max(1, Math.round(Number(r.rating)))) as 1 | 2 | 3 | 4 | 5;
        distribution[star] += 1;
        sum += Number(r.rating);
      }

      const totalReviews = reviews.length;
      const averageRating = totalReviews > 0 ? Math.round((sum / totalReviews) * 10) / 10 : null;

      res.json({
        reviews: reviews.map((r) => ({ ...r, id: Number(r.id), rating: Number(r.rating) })),
        averageRating,
        totalReviews,
        distribution,
      });
    })
  );

  app.post(
    '/api/public/reviews',
    asyncHandler(async (req, res) => {
      const ip = getClientIp(req);
      const ipHash = hashIp(ip);
      const rateCheck = reviewLimiter.isLimited(ipHash);
      if (rateCheck.limited) {
        res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
        res.status(429).json({
          error: 'Too many review submissions from this network. Please try again later.',
        });
        return;
      }

      const body = req.body ?? {};
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        res.status(201).json({ message: 'Thank you. Your review has been submitted for moderation.' });
        return;
      }

      const userName = typeof body.userName === 'string' ? body.userName.trim() : '';
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const ratingRaw = Number(body.rating);
      const rating = Number.isInteger(ratingRaw) ? ratingRaw : NaN;

      if (userName.length < 2 || userName.length > 80) {
        res.status(400).json({ error: 'Please enter your name (2 to 80 characters).' });
        return;
      }
      if (Number.isNaN(rating) || rating < 1 || rating > 5) {
        res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
        return;
      }
      if (description.length < 10 || description.length > 1500) {
        res.status(400).json({ error: 'Please share a review description (10 to 1,500 characters).' });
        return;
      }

      const fingerprint = computeSubmissionFingerprint(userName, rating, description);
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const duplicate = await dbClient.queryOne(
        'SELECT id FROM user_reviews WHERE (submission_fingerprint = ? OR (ip_hash = ? AND LOWER(user_name) = LOWER(?))) AND created_at > ? LIMIT 1',
        [fingerprint, ipHash, userName, cutoff]
      );

      if (duplicate) {
        res.status(409).json({
          error: 'A similar review has already been submitted recently. Please wait before posting again.',
        });
        return;
      }

      reviewLimiter.record(ipHash);
      await dbClient.execute(
        `INSERT INTO user_reviews (user_name, rating, description, status, ip_hash, submission_fingerprint, created_at)
         VALUES (?, ?, ?, 'pending', ?, ?, ?)`,
        [userName, rating, description, ipHash, fingerprint, new Date().toISOString()]
      );

      res.status(201).json({
        message: 'Thank you for your feedback. Your review is pending administrator approval.',
      });
    })
  );

  // Public Contact Form
  app.post(
    '/api/public/contact',
    asyncHandler(async (req, res) => {
      const ipHash = hashIp(getClientIp(req));
      const rateCheck = contactLimiter.isLimited(ipHash);
      if (rateCheck.limited) {
        res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
        res.status(429).json({ error: 'Too many messages sent recently. Please try again later.' });
        return;
      }

      const body = req.body ?? {};
      if (typeof body.company_fax === 'string' && body.company_fax.trim().length > 0) {
        res.status(201).json({ message: 'Your message has been received.' });
        return;
      }

      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';

      if (name.length < 2 || name.length > 100) {
        res.status(400).json({ error: 'Please enter your full name (2 to 100 characters).' });
        return;
      }
      if (!isValidEmail(email) || email.length > 160) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (phone.length > 30) {
        res.status(400).json({ error: 'Phone number must be 30 characters or fewer.' });
        return;
      }
      if (subject.length < 3 || subject.length > 140) {
        res.status(400).json({ error: 'Please enter a subject (3 to 140 characters).' });
        return;
      }
      if (message.length < 10 || message.length > 4000) {
        res.status(400).json({ error: 'Please enter your message (10 to 4,000 characters).' });
        return;
      }

      contactLimiter.record(ipHash);
      await dbClient.execute(
        `INSERT INTO contact_messages (name, email, phone, subject, message, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        [name, email, phone, subject, message, new Date().toISOString()]
      );

      res.status(201).json({
        message: 'Your message has been saved. The InfoVault team will respond via email.',
      });
    })
  );

  // Public APK Download Stream + Counter
  async function handleApkDownload(
    req: Request,
    res: Response,
    versionRow:
      | {
          id: number;
          version: string;
          storedFilename: string;
          storageProvider: string | null;
          r2Key: string | null;
          fileSize: number | string;
          sha256Hash: string;
        }
      | undefined
  ): Promise<void> {
    if (!versionRow) {
      res.status(404).json({ error: 'No published InfoVault Android APK is currently available.' });
      return;
    }

    const rangeHeader = req.headers.range;
    const isInitialByteRequest = !rangeHeader || /^bytes=0-/.test(rangeHeader);
    if (req.method === 'GET' && isInitialByteRequest) {
      const ipHash = hashIp(getClientIp(req));
      const userAgent = String(req.headers['user-agent'] || '').slice(0, 240);
      await dbClient.execute(
        'INSERT INTO download_records (app_version_id, downloaded_at, ip_hash, user_agent) VALUES (?, ?, ?, ?)',
        [Number(versionRow.id), new Date().toISOString(), ipHash, userAgent]
      );
    }

    await streamApkObject(req, res, {
      storedFilename: versionRow.storedFilename,
      storageProvider: versionRow.storageProvider,
      r2Key: versionRow.r2Key,
      fileSize: Number(versionRow.fileSize),
      sha256Hash: versionRow.sha256Hash,
      version: versionRow.version,
    });
  }

  const latestApkSql = `SELECT
    v.id,
    v.version,
    f.stored_filename AS "storedFilename",
    f.storage_provider AS "storageProvider",
    f.r2_key AS "r2Key",
    f.file_size AS "fileSize",
    f.sha256_hash AS "sha256Hash"
   FROM app_versions v
   INNER JOIN apk_files f ON f.id = v.apk_file_id
   WHERE v.is_published = 1 AND v.is_latest = 1
   ORDER BY v.published_at DESC, v.id DESC
   LIMIT 1`;

  app.get(
    '/api/download/latest',
    asyncHandler(async (req, res) => {
      const row = await dbClient.queryOne<{
        id: number;
        version: string;
        storedFilename: string;
        storageProvider: string | null;
        r2Key: string | null;
        fileSize: number | string;
        sha256Hash: string;
      }>(latestApkSql);
      await handleApkDownload(req, res, row);
    })
  );

  app.head(
    '/api/download/latest',
    asyncHandler(async (req, res) => {
      const row = await dbClient.queryOne<{
        id: number;
        version: string;
        storedFilename: string;
        storageProvider: string | null;
        r2Key: string | null;
        fileSize: number | string;
        sha256Hash: string;
      }>(latestApkSql);
      await handleApkDownload(req, res, row);
    })
  );

  app.get(
    '/api/download/:versionId',
    asyncHandler(async (req, res) => {
      const versionId = Number.parseInt(String(req.params.versionId), 10);
      if (!Number.isInteger(versionId) || versionId <= 0) {
        res.status(400).json({ error: 'Invalid version identifier.' });
        return;
      }
      const row = await dbClient.queryOne<{
        id: number;
        version: string;
        storedFilename: string;
        storageProvider: string | null;
        r2Key: string | null;
        fileSize: number | string;
        sha256Hash: string;
      }>(
        `SELECT
          v.id,
          v.version,
          f.stored_filename AS "storedFilename",
          f.storage_provider AS "storageProvider",
          f.r2_key AS "r2Key",
          f.file_size AS "fileSize",
          f.sha256_hash AS "sha256Hash"
         FROM app_versions v
         INNER JOIN apk_files f ON f.id = v.apk_file_id
         WHERE v.id = ? AND v.is_published = 1`,
        [versionId]
      );
      await handleApkDownload(req, res, row);
    })
  );

  // Admin Auth Routes
  app.get(
    '/api/admin/auth/status',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      const envManaged = hasEnvAdminCredentials();
      const adminCountRow = await dbClient.queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM admin_users'
      );
      const needsSetup = !envManaged && Number(adminCountRow?.count || 0) === 0;
      const hasSetupToken = Boolean((process.env.ADMIN_SETUP_TOKEN || '').trim());
      const requiresToken =
        hasSetupToken || process.env.NODE_ENV === 'production' || !isLocalRequest(req);
      const setupDisabled = needsSetup && requiresToken && !hasSetupToken;
      const username = await verifyAdminSession(req);
      res.json({
        needsSetup,
        envManaged,
        authenticated: Boolean(username),
        username,
        setupRequiresToken: needsSetup && requiresToken,
        setupDisabled,
      });
    })
  );

  app.post(
    '/api/admin/auth/setup',
    asyncHandler(async (req, res) => {
      const ip = getClientIp(req);
      const limit = loginLimiter.isLimited(ip);
      if (limit.limited) {
        res.status(429).json({
          error: `Too many setup attempts. Please wait ${limit.retryAfterSec} seconds and try again.`,
        });
        return;
      }
      loginLimiter.record(ip);

      if (hasEnvAdminCredentials()) {
        res.status(403).json({
          error: 'Admin credentials are managed via server environment variables.',
        });
        return;
      }

      const expectedSetupToken = (process.env.ADMIN_SETUP_TOKEN || '').trim();
      const requiresToken =
        Boolean(expectedSetupToken) || process.env.NODE_ENV === 'production' || !isLocalRequest(req);
      if (requiresToken) {
        const providedSetupToken =
          typeof req.body?.setupToken === 'string' ? req.body.setupToken.trim() : '';
        if (!expectedSetupToken || !timingSafeEqualStrings(providedSetupToken, expectedSetupToken)) {
          res.status(403).json({
            error:
              'Admin setup is protected. Provide a valid ADMIN_SETUP_TOKEN or set ADMIN_USERNAME and ADMIN_PASSWORD in environment variables.',
          });
          return;
        }
      }

      const body = req.body ?? {};
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
        res.status(400).json({
          error: 'Username must be 3 to 40 characters using letters, numbers, dots, dashes, or underscores.',
        });
        return;
      }
      if (password.length < 10 || password.length > 128) {
        res.status(400).json({
          error: 'Password must be between 10 and 128 characters.',
        });
        return;
      }

      const { hash, salt } = hashPassword(password);
      const now = new Date().toISOString();

      const created = await dbClient.transaction(async (tx) => {
        const existing = await tx.queryOne<{ count: number | string }>(
          'SELECT COUNT(*) AS count FROM admin_users'
        );
        if (Number(existing?.count || 0) > 0) return false;
        await tx.execute(
          'INSERT INTO admin_users (username, password_hash, salt, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          [username, hash, salt, now, now]
        );
        return true;
      });

      if (!created) {
        res.status(403).json({ error: 'Initial administrator setup has already been completed.' });
        return;
      }

      const session = await createAdminSession(username);
      res.status(201).json({
        token: session.token,
        expiresAt: session.expiresAt,
        username,
      });
    })
  );

  app.post(
    '/api/admin/auth/login',
    asyncHandler(async (req, res) => {
      const body = req.body ?? {};
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      const ipHash = hashIp(getClientIp(req));
      const rateKey = `${ipHash}:${username.toLowerCase()}`;
      const rateCheck = loginLimiter.isLimited(rateKey);
      if (rateCheck.limited) {
        res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
        res.status(429).json({
          error: `Too many failed sign-in attempts. Please wait ${Math.ceil(rateCheck.retryAfterSec / 60)} minute(s) before trying again.`,
        });
        return;
      }

      if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required.' });
        return;
      }

      let valid = false;
      let resolvedUsername = username;

      if (hasEnvAdminCredentials()) {
        const envUser = getEnvAdminUsername();
        const envPass = process.env.ADMIN_PASSWORD || '';
        const userMatch = timingSafeEqualStrings(username.toLowerCase(), envUser.toLowerCase());
        const passMatch = timingSafeEqualStrings(password, envPass);
        valid = userMatch && passMatch;
        resolvedUsername = envUser;
      } else {
        const row = await dbClient.queryOne<{
          username: string;
          password_hash: string;
          salt: string;
        }>(
          'SELECT username, password_hash, salt FROM admin_users WHERE LOWER(username) = LOWER(?)',
          [username]
        );
        if (row) {
          valid = verifyPassword(password, row.password_hash, row.salt);
          resolvedUsername = row.username;
        }
      }

      if (!valid) {
        loginLimiter.record(rateKey);
        res.status(401).json({ error: 'Invalid username or password.' });
        return;
      }

      loginLimiter.reset(rateKey);
      const session = await createAdminSession(resolvedUsername);
      res.json({
        token: session.token,
        expiresAt: session.expiresAt,
        username: resolvedUsername,
      });
    })
  );

  app.post(
    '/api/admin/auth/logout',
    asyncHandler(async (req, res) => {
      const token = extractBearerToken(req);
      if (token) {
        await dbClient.execute('DELETE FROM admin_sessions WHERE token_hash = ?', [hashToken(token)]);
      }
      res.json({ ok: true });
    })
  );

  // Protected Admin Dashboard Overview
  app.get(
    '/api/admin/dashboard',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const totalDownloadsRow = await dbClient.queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM download_records'
      );
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const downloads30Row = await dbClient.queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM download_records WHERE downloaded_at >= ?',
        [thirtyDaysAgo]
      );

      const latest = await getLatestPublishedVersion();
      const reviewCounts = await dbClient.queryOne<{
        total: number | string;
        pending: number | string | null;
        approved: number | string | null;
        rejected: number | string | null;
        avgRating: number | string | null;
      }>(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
          SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
          AVG(CASE WHEN status = 'approved' THEN rating ELSE NULL END) AS "avgRating"
        FROM user_reviews`
      );

      const messageCounts = await dbClient.queryOne<{
        total: number | string;
        unread: number | string | null;
      }>(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) AS unread
        FROM contact_messages`
      );

      const totalVersionsRow = await dbClient.queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM app_versions'
      );

      const recentVersions = await dbClient.queryAll<{
        id: number;
        version: string;
        isPublished: number;
        isLatest: number;
        fileSize: number | string;
        createdAt: string;
        downloadCount: number | string;
      }>(
        `SELECT
          v.id,
          v.version,
          v.is_published AS "isPublished",
          v.is_latest AS "isLatest",
          f.file_size AS "fileSize",
          v.created_at AS "createdAt",
          (SELECT COUNT(*) FROM download_records d WHERE d.app_version_id = v.id) AS "downloadCount"
        FROM app_versions v
        INNER JOIN apk_files f ON f.id = v.apk_file_id
        ORDER BY v.id DESC
        LIMIT 5`
      );

      const avgNum =
        reviewCounts && reviewCounts.avgRating !== null ? Number(reviewCounts.avgRating) : null;

      res.json({
        totalDownloads: Number(totalDownloadsRow?.count || 0),
        downloadsLast30Days: Number(downloads30Row?.count || 0),
        currentVersion: latest ? latest.version : null,
        currentFileSize: latest ? latest.fileSize : null,
        currentPublishedAt: latest ? latest.publishedAt : null,
        totalReviews: Number(reviewCounts?.total || 0),
        pendingReviews: Number(reviewCounts?.pending || 0),
        approvedReviews: Number(reviewCounts?.approved || 0),
        rejectedReviews: Number(reviewCounts?.rejected || 0),
        averageRating: avgNum !== null ? Math.round(avgNum * 10) / 10 : null,
        totalMessages: Number(messageCounts?.total || 0),
        unreadMessages: Number(messageCounts?.unread || 0),
        totalVersions: Number(totalVersionsRow?.count || 0),
        recentVersions: recentVersions.map((v) => ({
          id: Number(v.id),
          version: v.version,
          isPublished: Boolean(Number(v.isPublished)),
          isLatest: Boolean(Number(v.isLatest)),
          fileSize: Number(v.fileSize),
          createdAt: v.createdAt,
          downloadCount: Number(v.downloadCount || 0),
        })),
      });
    })
  );

  // Protected Admin Versions & APK Upload Management
  app.get(
    '/api/admin/versions',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const rows = await dbClient.queryAll<Record<string, unknown>>(
        `SELECT
          v.id,
          v.version,
          v.release_notes AS "releaseNotes",
          v.compatibility,
          v.is_published AS "isPublished",
          v.is_latest AS "isLatest",
          v.apk_file_id AS "apkFileId",
          f.original_filename AS "originalFilename",
          f.file_size AS "fileSize",
          f.sha256_hash AS "sha256Hash",
          f.uploaded_at AS "uploadedAt",
          f.uploaded_by AS "uploadedBy",
          v.created_at AS "createdAt",
          v.published_at AS "publishedAt",
          (SELECT COUNT(*) FROM download_records d WHERE d.app_version_id = v.id) AS "downloadCount"
        FROM app_versions v
        INNER JOIN apk_files f ON f.id = v.apk_file_id
        ORDER BY v.is_latest DESC, v.id DESC`
      );

      res.json(
        rows.map((r) => ({
          ...r,
          id: Number(r.id),
          apkFileId: Number(r.apkFileId),
          fileSize: Number(r.fileSize),
          downloadCount: Number(r.downloadCount || 0),
          isPublished: Boolean(Number(r.isPublished)),
          isLatest: Boolean(Number(r.isLatest)),
        }))
      );
    })
  );

  app.post('/api/admin/versions/upload', requireAdmin, (req: AuthenticatedRequest, res) => {
    apkUpload.single('apk')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const message =
          uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE'
            ? 'APK file exceeds the 150 MB maximum upload limit.'
            : uploadErr instanceof Error
              ? uploadErr.message
              : 'Failed to process APK upload.';
        res.status(400).json({ error: message });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please select an Android .apk file to upload.' });
        return;
      }

      const version = typeof req.body?.version === 'string' ? req.body.version.trim() : '';
      const releaseNotes = typeof req.body?.releaseNotes === 'string' ? req.body.releaseNotes.trim() : '';
      const settings = await getAllSettings();
      const compatibility =
        typeof req.body?.compatibility === 'string' && req.body.compatibility.trim().length > 0
          ? req.body.compatibility.trim()
          : settings.compatibility_info || 'Android 8.0 (Oreo) or higher';
      const publishNow = req.body?.publishNow === 'true' || req.body?.publishNow === true;

      if (!/^[a-zA-Z0-9._-]{1,40}$/.test(version)) {
        removeFileQuietly(file.path);
        res.status(400).json({
          error: 'Please enter a valid version number (e.g., 1.0.0 or 2.1.3-beta).',
        });
        return;
      }
      if (releaseNotes.length > 5000) {
        removeFileQuietly(file.path);
        res.status(400).json({ error: 'Release notes must be 5,000 characters or fewer.' });
        return;
      }

      if (!verifyApkMagicBytes(file.path)) {
        removeFileQuietly(file.path);
        res.status(400).json({
          error: 'File validation failed: the uploaded file is not a valid Android APK archive.',
        });
        return;
      }

      let storedFilename: string | undefined;
      let storedProvider: 'r2' | 'local' | undefined;
      let storedR2Key: string | null = null;
      try {
        const sha256Hash = await computeFileSha256(file.path);
        const stat = await fs.promises.stat(file.path);
        const safeVersion = sanitizeVersionForFilename(version);
        storedFilename = `infovault-${safeVersion}-${Date.now()}-${sha256Hash.slice(0, 10)}.apk`;

        const stored = await uploadApkObject(file.path, storedFilename, sha256Hash);
        storedProvider = stored.storageProvider;
        storedR2Key = stored.r2Key;
        removeFileQuietly(file.path);

        const now = new Date().toISOString();
        const uploadedBy = req.adminUsername || 'admin';
        const originalFilename = path.basename(file.originalname || `InfoVault-${safeVersion}.apk`);

        const newVersionId = await dbClient.transaction(async (tx) => {
          const apkId = await tx.insertReturningId(
            `INSERT INTO apk_files (original_filename, stored_filename, storage_provider, r2_key, file_size, sha256_hash, mime_type, uploaded_at, uploaded_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              originalFilename,
              storedFilename,
              storedProvider,
              storedR2Key,
              stat.size,
              sha256Hash,
              'application/vnd.android.package-archive',
              now,
              uploadedBy,
            ]
          );

          if (publishNow) {
            await tx.execute('UPDATE app_versions SET is_latest = 0');
          }

          return tx.insertReturningId(
            `INSERT INTO app_versions (version, release_notes, compatibility, is_published, is_latest, apk_file_id, created_at, published_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              version,
              releaseNotes,
              compatibility,
              publishNow ? 1 : 0,
              publishNow ? 1 : 0,
              apkId,
              now,
              publishNow ? now : null,
            ]
          );
        });

        res.status(201).json({
          id: newVersionId,
          version,
          releaseNotes,
          compatibility,
          isPublished: publishNow,
          isLatest: publishNow,
          originalFilename,
          fileSize: stat.size,
          sha256Hash,
          uploadedAt: now,
          uploadedBy,
          createdAt: now,
          publishedAt: publishNow ? now : null,
          downloadCount: 0,
        });
      } catch (err) {
        removeFileQuietly(file.path);
        if (storedFilename && storedProvider) {
          await deleteApkObject(storedFilename, storedProvider, storedR2Key).catch(() => {});
        }
        console.error('APK upload failed:', err);
        res.status(500).json({ error: 'Unable to save APK file on persistent storage.' });
      }
    });
  });

  app.post(
    '/api/admin/versions/:id/publish',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid version ID.' });
        return;
      }

      const exists = await dbClient.queryOne('SELECT id FROM app_versions WHERE id = ?', [id]);
      if (!exists) {
        res.status(404).json({ error: 'App version not found.' });
        return;
      }

      const now = new Date().toISOString();
      await dbClient.transaction(async (tx) => {
        await tx.execute('UPDATE app_versions SET is_latest = 0');
        await tx.execute(
          'UPDATE app_versions SET is_published = 1, is_latest = 1, published_at = COALESCE(published_at, ?) WHERE id = ?',
          [now, id]
        );
      });

      res.json({ ok: true, id, publishedAt: now });
    })
  );

  app.patch(
    '/api/admin/versions/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid version ID.' });
        return;
      }

      const existing = await dbClient.queryOne<{
        id: number;
        version: string;
        release_notes: string;
        compatibility: string;
        is_published: number;
        is_latest: number;
      }>(
        'SELECT id, version, release_notes, compatibility, is_published, is_latest FROM app_versions WHERE id = ?',
        [id]
      );

      if (!existing) {
        res.status(404).json({ error: 'App version not found.' });
        return;
      }

      const body = req.body ?? {};
      const version =
        typeof body.version === 'string' ? body.version.trim() : existing.version;
      const releaseNotes =
        typeof body.releaseNotes === 'string' ? body.releaseNotes.trim() : existing.release_notes;
      const compatibility =
        typeof body.compatibility === 'string' ? body.compatibility.trim() : existing.compatibility;

      if (!/^[a-zA-Z0-9._-]{1,40}$/.test(version)) {
        res.status(400).json({ error: 'Invalid version number format.' });
        return;
      }
      if (releaseNotes.length > 5000) {
        res.status(400).json({ error: 'Release notes must be 5,000 characters or fewer.' });
        return;
      }

      const isPublished =
        typeof body.isPublished === 'boolean' ? (body.isPublished ? 1 : 0) : existing.is_published;
      const isLatest = isPublished === 0 ? 0 : existing.is_latest;

      await dbClient.execute(
        'UPDATE app_versions SET version = ?, release_notes = ?, compatibility = ?, is_published = ?, is_latest = ? WHERE id = ?',
        [version, releaseNotes, compatibility, isPublished, isLatest, id]
      );

      res.json({ ok: true });
    })
  );

  app.delete(
    '/api/admin/versions/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid version ID.' });
        return;
      }

      const row = await dbClient.queryOne<{
        id: number;
        apkFileId: number;
        isLatest: number;
        storedFilename: string;
        storageProvider: string | null;
        r2Key: string | null;
      }>(
        `SELECT
          v.id,
          v.apk_file_id AS "apkFileId",
          v.is_latest AS "isLatest",
          f.stored_filename AS "storedFilename",
          f.storage_provider AS "storageProvider",
          f.r2_key AS "r2Key"
         FROM app_versions v
         INNER JOIN apk_files f ON f.id = v.apk_file_id
         WHERE v.id = ?`,
        [id]
      );

      if (!row) {
        res.status(404).json({ error: 'App version not found.' });
        return;
      }

      const deleteFile = await dbClient.transaction(async (tx) => {
        await tx.execute('DELETE FROM app_versions WHERE id = ?', [id]);
        const refRow = await tx.queryOne<{ count: number | string }>(
          'SELECT COUNT(*) AS count FROM app_versions WHERE apk_file_id = ?',
          [row.apkFileId]
        );
        const shouldDeleteFile = Number(refRow?.count || 0) === 0;
        if (shouldDeleteFile) {
          await tx.execute('DELETE FROM apk_files WHERE id = ?', [row.apkFileId]);
        }

        if (Number(row.isLatest)) {
          const nextPublished = await tx.queryOne<{ id: number }>(
            'SELECT id FROM app_versions WHERE is_published = 1 ORDER BY published_at DESC, id DESC LIMIT 1'
          );
          if (nextPublished) {
            await tx.execute('UPDATE app_versions SET is_latest = 1 WHERE id = ?', [
              nextPublished.id,
            ]);
          }
        }
        return shouldDeleteFile;
      });

      if (deleteFile) {
        await deleteApkObject(row.storedFilename, row.storageProvider, row.r2Key);
      }

      res.json({ ok: true });
    })
  );

  // Protected Admin Review Management
  app.get(
    '/api/admin/reviews',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const statusFilter = String(req.query.status || 'all');
      let rows;
      if (statusFilter === 'pending' || statusFilter === 'approved' || statusFilter === 'rejected') {
        rows = await dbClient.queryAll(
          `SELECT id, user_name AS "userName", rating, description, status, created_at AS "createdAt", moderated_at AS "moderatedAt"
           FROM user_reviews
           WHERE status = ?
           ORDER BY created_at DESC, id DESC`,
          [statusFilter]
        );
      } else {
        rows = await dbClient.queryAll(
          `SELECT id, user_name AS "userName", rating, description, status, created_at AS "createdAt", moderated_at AS "moderatedAt"
           FROM user_reviews
           ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC, id DESC`
        );
      }
      res.json(rows);
    })
  );

  app.patch(
    '/api/admin/reviews/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      const status = String(req.body?.status || '');
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid review ID.' });
        return;
      }
      if (status !== 'approved' && status !== 'rejected' && status !== 'pending') {
        res.status(400).json({ error: 'Status must be approved, rejected, or pending.' });
        return;
      }
      const result = await dbClient.execute(
        'UPDATE user_reviews SET status = ?, moderated_at = ? WHERE id = ?',
        [status, new Date().toISOString(), id]
      );
      if (result.changes === 0) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  app.delete(
    '/api/admin/reviews/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid review ID.' });
        return;
      }
      const result = await dbClient.execute('DELETE FROM user_reviews WHERE id = ?', [id]);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Review not found.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  // Protected Admin Contact Messages
  app.get(
    '/api/admin/messages',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const rows = await dbClient.queryAll<Record<string, unknown>>(
        `SELECT id, name, email, phone, subject, message, is_read AS "isRead", created_at AS "createdAt"
         FROM contact_messages
         ORDER BY is_read ASC, created_at DESC, id DESC`
      );
      res.json(rows.map((r) => ({ ...r, id: Number(r.id), isRead: Boolean(Number(r.isRead)) })));
    })
  );

  app.patch(
    '/api/admin/messages/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      const isRead = req.body?.isRead ? 1 : 0;
      const result = await dbClient.execute('UPDATE contact_messages SET is_read = ? WHERE id = ?', [
        isRead,
        id,
      ]);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  app.delete(
    '/api/admin/messages/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      const result = await dbClient.execute('DELETE FROM contact_messages WHERE id = ?', [id]);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ ok: true });
    })
  );

  // Protected Admin Website Settings
  app.get(
    '/api/admin/settings',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      res.json(await getAllSettings());
    })
  );

  app.put(
    '/api/admin/settings',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const body = req.body ?? {};
      if (typeof body !== 'object' || body === null) {
        res.status(400).json({ error: 'Invalid settings payload.' });
        return;
      }

      const updates: Array<[string, string]> = [];
      for (const [key, rawValue] of Object.entries(body)) {
        if (!ALLOWED_SETTING_KEYS.has(key)) continue;
        if (typeof rawValue !== 'string') continue;
        const value = rawValue.trim();

        if (value.length > 2000) {
          res.status(400).json({ error: `Setting "${key}" exceeds maximum length.` });
          return;
        }
        if (URL_SETTING_KEYS.has(key) && value && !isValidSafeUrl(value)) {
          res.status(400).json({
            error: `Please provide a valid http:// or https:// URL for ${key.replace(/_/g, ' ')}.`,
          });
          return;
        }
        if (key === 'support_email' && value && !isValidEmail(value)) {
          res.status(400).json({ error: 'Please provide a valid support email address.' });
          return;
        }
        if (key === 'categories_count' && value) {
          const parsed = Number.parseInt(value, 10);
          if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000) {
            res.status(400).json({ error: 'Available categories must be a number between 1 and 1,000.' });
            return;
          }
        }
        updates.push([key, value]);
      }

      const now = new Date().toISOString();
      await dbClient.transaction(async (tx) => {
        for (const [k, v] of updates) {
          await tx.execute(
            `INSERT INTO website_settings (key, value, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
            [k, v, now]
          );
        }
      });

      res.json(await getAllSettings());
    })
  );

  // Catch-all for unknown API routes
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Expo Web (/app) integration — serves the exported Expo Web bundle under /app
  // while keeping its root-relative asset paths (/_expo, /icons, /manifest.json, /sw.js, /assets) working.
  const expoDistDir = process.env.EXPO_WEB_DIST_DIR
    ? path.resolve(process.env.EXPO_WEB_DIST_DIR)
    : path.resolve(process.cwd(), 'info-vaulte-package-main', 'dist');

  if (fs.existsSync(expoDistDir)) {
    const expoStaticOpts = { index: false, fallthrough: true };
    app.use('/_expo', express.static(path.join(expoDistDir, '_expo'), expoStaticOpts));
    app.use('/icons', express.static(path.join(expoDistDir, 'icons'), expoStaticOpts));
    app.use('/assets', express.static(path.join(expoDistDir, 'assets'), expoStaticOpts));
    app.use('/app', express.static(expoDistDir, expoStaticOpts));

    for (const rootFile of ['manifest.json', 'sw.js', 'favicon.ico']) {
      const targetFile = path.join(expoDistDir, rootFile);
      if (fs.existsSync(targetFile)) {
        app.get(`/${rootFile}`, (_req, res) => {
          if (rootFile === 'sw.js') {
            res.setHeader('Service-Worker-Allowed', '/app/');
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          } else if (rootFile === 'manifest.json') {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
          res.sendFile(targetFile);
        });
      }
    }

    const serveExpoApp = (_req: Request, res: Response) => {
      const indexFile = path.join(expoDistDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(503).send('InfoVault Web App bundle is not built yet.');
        return;
      }
      res.sendFile(indexFile);
    };
    app.get('/app', serveExpoApp);
    app.get('/app/*', serveExpoApp);
  } else {
    app.get(['/app', '/app/*'], (_req, res) => {
      res.status(503).send('InfoVault Web App bundle is not built yet. Run expo export --platform web.');
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global error handler (prevents leaking stack traces on unexpected/multer errors)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'APK file exceeds the 150 MB maximum upload size.'
          : 'File upload failed. Please check the file and try again.';
      res.status(400).json({ error: msg });
      return;
    }
    const message = err instanceof Error ? err.message : 'Internal server error.';
    console.error('[InfoVault Website Error]:', err);
    res.status(500).json({
      error: process.env.NODE_ENV === 'production' ? 'Internal server error.' : message,
    });
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`InfoVault server running on http://localhost:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`[InfoVault Website] Received ${signal}, shutting down...`);
    server.close(() => {
      void closeDatabase().finally(() => process.exit(0));
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start InfoVault server:', err);
  process.exit(1);
});

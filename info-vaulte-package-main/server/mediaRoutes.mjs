import { createHash, randomBytes } from 'node:crypto';
import { queryNeon } from './neonDb.mjs';

const ALLOWED_FOLDERS = new Set([
  'profiles',
  'businesses',
  'banners',
  'career',
  'categories',
]);

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function initMediaSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "uploaded_media" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL,
      "folder" TEXT NOT NULL,
      "public_id" TEXT NOT NULL,
      "secure_url" TEXT NOT NULL,
      "thumbnail_url" TEXT NOT NULL,
      "mime_type" TEXT NOT NULL,
      "bytes" INTEGER NOT NULL DEFAULT 0,
      "width" INTEGER,
      "height" INTEGER,
      "created_at" TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_uploaded_media_user" ON "uploaded_media"("user_id", "created_at");
  `);
}

function getActor(req, verifyToken) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifyToken(token);
}

function buildThumbnailUrl(secureUrl) {
  if (!secureUrl || !secureUrl.includes('/upload/')) return secureUrl;
  return secureUrl.replace('/upload/', '/upload/c_fill,w_320,h_320,q_auto,f_auto/');
}

function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

export async function handleMediaRoutes(ctx) {
  const { req, res, path, db, sendJson, readBody, verifyToken } = ctx;

  if (!path.startsWith('/api/media')) {
    return false;
  }

  initMediaSchema(db);

  const actor = getActor(req, verifyToken);
  if (!actor) {
    sendJson(res, 401, { error: 'Authentication required for media operations.' });
    return true;
  }
  const userId = String(actor.userId || actor.id || actor.sub || '');

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  // 1. Signed upload parameters (keeps apiSecret strictly on server)
  if (req.method === 'POST' && path === '/api/media/cloudinary-signature') {
    if (!cloudName || !apiKey || !apiSecret) {
      sendJson(res, 503, { error: 'Cloudinary is not configured on the server.' });
      return true;
    }

    const body = await readBody(req);
    const folderRaw = String(body.folder || 'businesses').trim().toLowerCase();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? `storemate/${folderRaw}` : 'storemate/businesses';
    const mimeType = String(body.mimeType || 'image/jpeg').trim().toLowerCase();
    const fileSizeBytes = Number(body.fileSizeBytes ?? 0);

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      sendJson(res, 400, {
        error: 'Unsupported file type. Allowed types: image/jpeg, image/png, image/webp.',
      });
      return true;
    }

    if (fileSizeBytes > MAX_UPLOAD_BYTES) {
      sendJson(res, 400, {
        error: `File size exceeds maximum limit of ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`,
      });
      return true;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret);

    sendJson(res, 200, {
      cloudName,
      apiKey,
      folder,
      timestamp,
      signature,
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      maxFileSizeBytes: MAX_UPLOAD_BYTES,
    });
    return true;
  }

  // 2. Direct backend image upload (validates MIME & size, uploads to Cloudinary, saves metadata)
  if (req.method === 'POST' && path === '/api/media/upload') {
    if (!cloudName || !apiKey || !apiSecret) {
      sendJson(res, 503, { error: 'Cloudinary is not configured on the server.' });
      return true;
    }

    const body = await readBody(req);
    const fileData = String(body.file || body.dataUri || '').trim();
    const folderRaw = String(body.folder || 'businesses').trim().toLowerCase();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? `storemate/${folderRaw}` : 'storemate/businesses';
    const mimeType = String(body.mimeType || 'image/jpeg').trim().toLowerCase();

    if (!fileData) {
      sendJson(res, 400, { error: 'Image file data (data URI) is required.' });
      return true;
    }

    if (fileData.startsWith('data:')) {
      const mimeMatch = fileData.match(/^data:([^;]+);base64,/i);
      const detectedMime = mimeMatch ? mimeMatch[1].toLowerCase() : mimeType;
      if (!ALLOWED_MIME_TYPES.has(detectedMime)) {
        sendJson(res, 400, { error: 'Unsupported MIME type. Allowed: JPEG, PNG, WebP.' });
        return true;
      }
      const approxBytes = Math.floor((fileData.length * 3) / 4);
      if (approxBytes > MAX_UPLOAD_BYTES) {
        sendJson(res, 400, { error: 'Uploaded image exceeds 5 MB limit.' });
        return true;
      }
    } else if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      sendJson(res, 400, { error: 'Unsupported MIME type. Allowed: JPEG, PNG, WebP.' });
      return true;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret);

    const form = new FormData();
    form.append('file', fileData);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);

    const clRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: 'POST', body: form }
    );
    const clJson = await clRes.json().catch(() => ({}));
    if (!clRes.ok || !clJson.secure_url) {
      sendJson(res, 502, {
        error: clJson?.error?.message || 'Cloudinary upload failed.',
      });
      return true;
    }

    const mediaId = `med_${Date.now().toString(36)}_${randomBytes(3).toString('hex')}`;
    const nowIso = new Date().toISOString();
    const thumbnailUrl = buildThumbnailUrl(clJson.secure_url);
    const bytes = Number(clJson.bytes || 0);

    db.prepare(
      `INSERT INTO "uploaded_media" ("id", "user_id", "folder", "public_id", "secure_url", "thumbnail_url", "mime_type", "bytes", "width", "height", "created_at")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      mediaId,
      userId,
      folderRaw,
      clJson.public_id,
      clJson.secure_url,
      thumbnailUrl,
      mimeType,
      bytes,
      clJson.width || null,
      clJson.height || null,
      nowIso
    );

    // Mirror metadata asynchronously to Neon PostgreSQL when configured
    queryNeon(
      `INSERT INTO pg_uploaded_media (id, user_id, folder, public_id, secure_url, thumbnail_url, mime_type, bytes, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [mediaId, userId, folderRaw, clJson.public_id, clJson.secure_url, thumbnailUrl, mimeType, bytes, nowIso]
    ).catch(() => {});

    sendJson(res, 201, {
      media: {
        id: mediaId,
        publicId: clJson.public_id,
        secureUrl: clJson.secure_url,
        thumbnailUrl,
        bytes,
        width: clJson.width || null,
        height: clJson.height || null,
        folder: folderRaw,
        createdAt: nowIso,
      },
    });
    return true;
  }

  // 3. Delete uploaded media (owner or admin only)
  if (req.method === 'DELETE' && path.match(/^\/api\/media\/[^/]+$/)) {
    const mediaId = decodeURIComponent(path.split('/').pop());
    const row = db
      .prepare('SELECT * FROM "uploaded_media" WHERE "id" = ?')
      .get(mediaId);
    if (!row) {
      sendJson(res, 404, { error: 'Media record not found.' });
      return true;
    }

    const isAdmin = actor.role === 'admin' || actor.role === 'super_admin';
    if (!isAdmin && row.user_id !== userId) {
      sendJson(res, 403, { error: 'Forbidden: You can only delete your own media.' });
      return true;
    }

    if (cloudName && apiKey && apiSecret && row.public_id) {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = signCloudinaryParams(
        { public_id: row.public_id, timestamp },
        apiSecret
      );
      const form = new FormData();
      form.append('public_id', row.public_id);
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('signature', signature);
      await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
        { method: 'POST', body: form }
      ).catch(() => {});
    }

    db.prepare('DELETE FROM "uploaded_media" WHERE "id" = ?').run(mediaId);
    sendJson(res, 200, { deleted: true, id: mediaId });
    return true;
  }

  return false;
}

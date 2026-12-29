import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import { Readable } from 'node:stream';
import { APK_UPLOAD_DIR } from './db.ts';
import { resolveSafeChildPath } from './security.ts';

export interface StoredApkResult {
  storageProvider: 'r2' | 'local';
  r2Key: string | null;
}

export interface ApkFileLocation {
  storedFilename: string;
  storageProvider?: string | null;
  r2Key?: string | null;
  fileSize: number;
  sha256Hash: string;
  version: string;
}

function getR2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim();
  const bucket = (process.env.R2_BUCKET_NAME || '').trim();
  const endpoint =
    (process.env.R2_ENDPOINT || '').trim() ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');
  const prefix = ((process.env.R2_KEY_PREFIX || 'apks/').trim().replace(/^\/+|\/+$/g, '') || 'apks') + '/';

  return { accountId, accessKeyId, secretAccessKey, bucket, endpoint, prefix };
}

export function isR2Configured(): boolean {
  const cfg = getR2Config();
  return Boolean(cfg.endpoint && cfg.accessKeyId && cfg.secretAccessKey && cfg.bucket);
}

let cachedS3Client: S3Client | null = null;
let cachedEndpoint = '';

function getR2Client(): S3Client {
  const cfg = getR2Config();
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 is not configured.');
  }
  if (!cachedS3Client || cachedEndpoint !== cfg.endpoint) {
    cachedS3Client = new S3Client({
      region: 'auto',
      endpoint: cfg.endpoint,
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
    cachedEndpoint = cfg.endpoint;
  }
  return cachedS3Client;
}

export async function uploadApkObject(
  localTempPath: string,
  storedFilename: string,
  sha256Hash: string
): Promise<StoredApkResult> {
  if (isR2Configured()) {
    const cfg = getR2Config();
    const r2Key = `${cfg.prefix}${storedFilename}`;
    const bodyStream = fs.createReadStream(localTempPath);
    const stat = await fs.promises.stat(localTempPath);

    await getR2Client().send(
      new PutObjectCommand({
        Bucket: cfg.bucket,
        Key: r2Key,
        Body: bodyStream,
        ContentLength: stat.size,
        ContentType: 'application/vnd.android.package-archive',
        Metadata: {
          sha256: sha256Hash,
        },
      })
    );

    return { storageProvider: 'r2', r2Key };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME) are required in production.'
    );
  }

  const targetPath = resolveSafeChildPath(APK_UPLOAD_DIR, storedFilename);
  await fs.promises.copyFile(localTempPath, targetPath);
  return { storageProvider: 'local', r2Key: null };
}

export async function streamApkObject(
  req: Request,
  res: Response,
  file: ApkFileLocation
): Promise<void> {
  const safeDownloadName = `InfoVault-v${file.version.replace(/[^a-zA-Z0-9._-]/g, '')}.apk`;
  const rangeHeader = req.headers.range;

  if (file.storageProvider === 'r2' && file.r2Key) {
    if (!isR2Configured()) {
      res.status(503).json({ error: 'Cloudflare R2 storage is not configured on this server.' });
      return;
    }

    const cfg = getR2Config();
    let requestedRange: string | undefined;
    let start = 0;
    let end = file.fileSize - 1;
    let isPartial = false;

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!match || (!match[1] && !match[2])) {
        res.status(416).setHeader('Content-Range', `bytes */${file.fileSize}`).end();
        return;
      }
      if (!match[1] && match[2]) {
        const suffixLen = Number.parseInt(match[2], 10);
        if (Number.isNaN(suffixLen) || suffixLen <= 0) {
          res.status(416).setHeader('Content-Range', `bytes */${file.fileSize}`).end();
          return;
        }
        start = Math.max(0, file.fileSize - suffixLen);
        end = file.fileSize - 1;
      } else {
        start = Number.parseInt(match[1], 10);
        end = match[2] ? Math.min(file.fileSize - 1, Number.parseInt(match[2], 10)) : file.fileSize - 1;
      }
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= file.fileSize) {
        res.status(416).setHeader('Content-Range', `bytes */${file.fileSize}`).end();
        return;
      }
      requestedRange = `bytes=${start}-${end}`;
      isPartial = true;
    }

    const r2Response = await getR2Client().send(
      new GetObjectCommand({
        Bucket: cfg.bucket,
        Key: file.r2Key,
        ...(requestedRange ? { Range: requestedRange } : {}),
      })
    );

    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-InfoVault-SHA256', file.sha256Hash);
    res.setHeader('Cache-Control', 'no-store');

    if (isPartial) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${file.fileSize}`);
      res.setHeader('Content-Length', String(end - start + 1));
    } else {
      res.status(200);
      res.setHeader('Content-Length', String(file.fileSize));
    }

    if (req.method === 'HEAD') {
      if (r2Response.Body && typeof (r2Response.Body as { destroy?: () => void }).destroy === 'function') {
        (r2Response.Body as { destroy: () => void }).destroy();
      }
      res.end();
      return;
    }

    if (!r2Response.Body) {
      res.status(404).json({ error: 'APK file body not found in Cloudflare R2.' });
      return;
    }

    const nodeStream =
      r2Response.Body instanceof Readable
        ? r2Response.Body
        : Readable.fromWeb(r2Response.Body as Parameters<typeof Readable.fromWeb>[0]);
    nodeStream.on('error', (err) => {
      console.error('[R2 Stream Error]:', err);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Failed to stream APK from Cloudflare R2.' });
      } else {
        res.destroy();
      }
    });
    res.on('close', () => {
      if (!nodeStream.destroyed) nodeStream.destroy();
    });
    nodeStream.pipe(res);
    return;
  }

  // Local filesystem fallback (development)
  let safePath: string;
  try {
    safePath = resolveSafeChildPath(APK_UPLOAD_DIR, file.storedFilename);
  } catch {
    res.status(404).json({ error: 'APK file not found on server.' });
    return;
  }

  if (!fs.existsSync(safePath)) {
    res.status(404).json({ error: 'APK file is missing from storage.' });
    return;
  }

  const stat = fs.statSync(safePath);
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('X-InfoVault-SHA256', file.sha256Hash);
  res.setHeader('Cache-Control', 'no-store');

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (!match) {
      res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
      return;
    }
    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    const end = match[2] ? Number.parseInt(match[2], 10) : stat.size - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= stat.size) {
      res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
      return;
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    res.setHeader('Content-Length', String(end - start + 1));
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(safePath, { start, end }).pipe(res);
    return;
  }

  res.setHeader('Content-Length', String(stat.size));
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(safePath).pipe(res);
}

export async function deleteApkObject(
  storedFilename: string,
  storageProvider?: string | null,
  r2Key?: string | null
): Promise<void> {
  if (storageProvider === 'r2' && r2Key && isR2Configured()) {
    const cfg = getR2Config();
    await getR2Client().send(
      new DeleteObjectCommand({
        Bucket: cfg.bucket,
        Key: r2Key,
      })
    );
    return;
  }

  try {
    const safePath = resolveSafeChildPath(APK_UPLOAD_DIR, storedFilename);
    if (fs.existsSync(safePath)) {
      await fs.promises.unlink(safePath);
    }
  } catch {
    // ignore local cleanup errors
  }
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  if (!password || !storedHash || !salt) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  const maxLen = Math.max(bufA.length, bufB.length, 1);
  const paddedA = Buffer.alloc(maxLen);
  const paddedB = Buffer.alloc(maxLen);
  bufA.copy(paddedA);
  bufB.copy(paddedB);
  const eq = crypto.timingSafeEqual(paddedA, paddedB);
  return eq && bufA.length === bufB.length;
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

export function hashIp(ip: string): string {
  const daySalt = process.env.IP_HASH_SALT || 'infovault-local-salt';
  return crypto.createHash('sha256').update(`${daySalt}:${ip}`, 'utf8').digest('hex').slice(0, 32);
}

export function computeSubmissionFingerprint(name: string, rating: number, description: string): string {
  const normalized = `${name.trim().toLowerCase()}|${rating}|${description.trim().toLowerCase().replace(/\s+/g, ' ')}`;
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex');
}

export function resolveSafeChildPath(baseDir: string, childName: string): string {
  const resolvedBase = path.resolve(baseDir);
  const cleanName = path.basename(childName);
  const resolvedTarget = path.resolve(resolvedBase, cleanName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid file path');
  }
  return resolvedTarget;
}

export function verifyApkMagicBytes(filePath: string): boolean {
  let fd: number | null = null;
  try {
    fd = fs.openSync(filePath, 'r');
    const stat = fs.fstatSync(fd);
    if (stat.size < 4) return false;

    const header = Buffer.alloc(4);
    const bytesRead = fs.readSync(fd, header, 0, 4, 0);
    if (bytesRead < 4) return false;
    // Android APKs are ZIP archives starting with PK\x03\x04 (or empty/spanned ZIP signatures)
    const isZip =
      header[0] === 0x50 &&
      header[1] === 0x4b &&
      (header[2] === 0x03 || header[2] === 0x05) &&
      (header[3] === 0x04 || header[3] === 0x06);
    if (!isZip) return false;

    // Verify AndroidManifest.xml entry exists in ZIP central directory (tail 128 KB) or header (head 64 KB)
    const marker = Buffer.from('AndroidManifest.xml', 'ascii');
    const headLen = Math.min(stat.size, 65536);
    const headBuf = Buffer.alloc(headLen);
    fs.readSync(fd, headBuf, 0, headLen, 0);
    if (headBuf.includes(marker)) return true;

    const tailLen = Math.min(stat.size, 131072);
    const tailOffset = Math.max(0, stat.size - tailLen);
    const tailBuf = Buffer.alloc(tailLen);
    fs.readSync(fd, tailBuf, 0, tailLen, tailOffset);
    return tailBuf.includes(marker);
  } catch {
    return false;
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close errors
      }
    }
  }
}

export function computeFileSha256(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

export function sanitizeVersionForFilename(version: string): string {
  const cleaned = version.replace(/[^a-zA-Z0-9._-]/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 40) : 'latest';
}

export function isValidSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true; // optional blank value allowed
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

interface RateBucket {
  timestamps: number[];
}

export class SlidingWindowRateLimiter {
  private buckets = new Map<string, RateBucket>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;

  constructor(maxAttempts: number, windowMs: number) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  public isLimited(key: string): { limited: boolean; retryAfterSec: number } {
    const now = Date.now();
    const bucket = this.buckets.get(key);
    if (!bucket) return { limited: false, retryAfterSec: 0 };

    bucket.timestamps = bucket.timestamps.filter((t) => now - t < this.windowMs);
    if (bucket.timestamps.length >= this.maxAttempts) {
      const oldest = bucket.timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1000));
      return { limited: true, retryAfterSec };
    }
    return { limited: false, retryAfterSec: 0 };
  }

  public record(key: string): void {
    const now = Date.now();
    const bucket = this.buckets.get(key) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < this.windowMs);
    bucket.timestamps.push(now);
    this.buckets.set(key, bucket);

    if (this.buckets.size > 5000) {
      for (const [k, b] of this.buckets) {
        b.timestamps = b.timestamps.filter((t) => now - t < this.windowMs);
        if (b.timestamps.length === 0) this.buckets.delete(k);
      }
    }
  }

  public reset(key: string): void {
    this.buckets.delete(key);
  }
}

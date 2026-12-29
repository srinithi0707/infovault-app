import { getRedisClient } from './redisClient.mjs';

const memoryRateBuckets = new Map();

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self)',
  'X-XSS-Protection': '0',
};

/**
 * Sliding-window rate limiter using Redis when connected,
 * with automatic in-memory fallback when Redis is unavailable.
 */
export async function checkRateLimit({
  key,
  maxRequests = 20,
  windowSeconds = 60,
}) {
  try {
    const redis = await getRedisClient();
    if (redis) {
      const redisKey = `rl:${key}`;
      const count = await redis.incr(redisKey);
      if (count === 1) {
        await redis.expire(redisKey, windowSeconds);
      }
      return {
        allowed: count <= maxRequests,
        remaining: Math.max(0, maxRequests - count),
        limit: maxRequests,
      };
    }
  } catch {
    // Fall back cleanly to in-memory bucket
  }

  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const entry = memoryRateBuckets.get(key);
  if (!entry || now - entry.windowStart >= windowMs) {
    memoryRateBuckets.set(key, { windowStart: now, count: 1 });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      limit: maxRequests,
    };
  }

  entry.count += 1;
  return {
    allowed: entry.count <= maxRequests,
    remaining: Math.max(0, maxRequests - entry.count),
    limit: maxRequests,
  };
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

import { performance } from 'node:perf_hooks';
import { createClient } from 'redis';
import { loadRootEnv } from './neonDb.mjs';

let redisClient = null;
let redisUrl = null;
let connectPromise = null;

/**
 * Returns a connected singleton Redis client when `REDIS_URL` is configured,
 * or null when `REDIS_URL` is unset.
 */
export async function getRedisClient() {
  loadRootEnv();
  const url = process.env.REDIS_URL;
  if (!url) return null;

  if (redisClient && redisUrl === url && redisClient.isOpen) {
    return redisClient;
  }

  if (connectPromise && redisUrl === url) {
    return connectPromise;
  }

  redisUrl = url;
  const client = createClient({
    url,
    socket: {
      connectTimeout: 8000,
      reconnectStrategy: (retries) => {
        if (retries > 3) return new Error('Redis reconnect limit reached');
        return Math.min(retries * 250, 1000);
      },
    },
  });

  client.on('error', (err) => {
    console.error('[Redis] Client error:', err.message);
  });

  connectPromise = client
    .connect()
    .then(() => {
      redisClient = client;
      connectPromise = null;
      return client;
    })
    .catch((err) => {
      connectPromise = null;
      redisClient = null;
      throw err;
    });

  return connectPromise;
}

/**
 * Checks Redis connectivity (`PING`), key count (`DBSIZE`), and round-trip latency.
 */
export async function checkRedisHealth() {
  loadRootEnv();
  const url = process.env.REDIS_URL;
  const checkedAt = new Date().toISOString();

  if (!url) {
    return {
      configured: false,
      connected: false,
      status: 'Unavailable',
      responseTimeMs: null,
      dbSize: null,
      lastCheckedAt: checkedAt,
      error: 'REDIS_URL is not configured on server.',
    };
  }

  const start = performance.now();
  try {
    const client = await getRedisClient();
    const pong = await client.ping();
    const dbSize = await client.dbSize();
    const responseTimeMs = Math.round((performance.now() - start) * 100) / 100;
    return {
      configured: true,
      connected: pong === 'PONG',
      status: responseTimeMs > 300 ? 'Warning' : 'Normal',
      responseTimeMs,
      dbSize,
      lastCheckedAt: checkedAt,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      status: 'Critical',
      responseTimeMs: null,
      dbSize: null,
      lastCheckedAt: checkedAt,
      error: err instanceof Error ? err.message : 'Redis connection failed',
    };
  }
}

export async function getCachedJson(key) {
  try {
    const client = await getRedisClient();
    if (!client) return null;
    const raw = await client.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setCachedJson(key, value, ttlSeconds = 120) {
  try {
    const client = await getRedisClient();
    if (!client) return;
    await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch {
    // Cache write failures are non-fatal
  }
}

export async function invalidateCachePrefix(prefix) {
  try {
    const client = await getRedisClient();
    if (!client) return;
    const keys = await client.keys(`${prefix}*`);
    if (keys.length > 0) {
      await client.del(keys);
    }
  } catch {
    // Ignore cache invalidation error
  }
}

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = join(__dirname, '..');

let envLoaded = false;
let neonPool = null;
let neonPoolUrl = null;

/**
 * Loads `.env` and `.env.local` from the project root into `process.env`
 * without overwriting variables already set in the environment.
 */
export function loadRootEnv() {
  if (envLoaded) return;
  envLoaded = true;

  for (const filename of ['.env', '.env.local']) {
    const filePath = join(PROJECT_ROOT, filename);
    if (!existsSync(filePath)) continue;

    const raw = readFileSync(filePath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      const eqIndex = trimmed.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = trimmed.slice(0, eqIndex).trim();
      let value = trimmed.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
}

/**
 * Returns a shared pg.Pool instance for `process.env.DATABASE_URL`,
 * or null when `DATABASE_URL` is not configured.
 */
export function getNeonPool() {
  loadRootEnv();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  if (!neonPool || neonPoolUrl !== connectionString) {
    neonPoolUrl = connectionString;
    neonPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    neonPool.on('error', (err) => {
      console.error('[NeonPool] Unexpected idle client error:', err.message);
    });
  }

  return neonPool;
}

/**
 * Runs a parameterized SQL query against Neon PostgreSQL.
 */
export async function queryNeon(text, params = []) {
  const pool = getNeonPool();
  if (!pool) {
    throw new Error('DATABASE_URL is not configured.');
  }
  return pool.query(text, params);
}

/**
 * Checks Neon PostgreSQL connectivity and round-trip latency.
 */
export async function checkNeonHealth() {
  loadRootEnv();
  const pool = getNeonPool();
  const checkedAt = new Date().toISOString();

  if (!pool) {
    return {
      configured: false,
      connected: false,
      status: 'Unavailable',
      database: null,
      responseTimeMs: null,
      lastCheckedAt: checkedAt,
      error: 'DATABASE_URL is not configured on server.',
    };
  }

  const start = performance.now();
  try {
    const result = await pool.query(
      'SELECT 1 AS ok, current_database() AS database_name'
    );
    const responseTimeMs = Math.round((performance.now() - start) * 100) / 100;
    return {
      configured: true,
      connected: true,
      status: responseTimeMs > 500 ? 'Warning' : 'Normal',
      database: result.rows[0]?.database_name || 'neondb',
      responseTimeMs,
      lastCheckedAt: checkedAt,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      status: 'Critical',
      database: null,
      responseTimeMs: null,
      lastCheckedAt: checkedAt,
      error: err instanceof Error ? err.message : 'Neon connection failed',
    };
  }
}

/**
 * Ensures core relational mirror tables exist in Neon PostgreSQL
 * with foreign keys, unique constraints, and indexes.
 */
export async function initNeonPostgresSchema() {
  const pool = getNeonPool();
  if (!pool) return { initialized: false, reason: 'DATABASE_URL not set' };

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pg_users (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT,
        phone TEXT NOT NULL,
        district TEXT,
        city TEXT,
        role TEXT NOT NULL DEFAULT 'customer',
        is_verified BOOLEAN NOT NULL DEFAULT FALSE,
        status TEXT NOT NULL DEFAULT 'Active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_pg_users_phone ON pg_users(phone) WHERE phone <> '';

      CREATE TABLE IF NOT EXISTS pg_locations_states (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        code TEXT NOT NULL,
        country TEXT NOT NULL DEFAULT 'India'
      );

      CREATE TABLE IF NOT EXISTS pg_locations_districts (
        id TEXT PRIMARY KEY,
        state_id TEXT NOT NULL REFERENCES pg_locations_states(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        UNIQUE(state_id, name)
      );

      CREATE TABLE IF NOT EXISTS pg_locations_cities (
        id TEXT PRIMARY KEY,
        district_id TEXT NOT NULL REFERENCES pg_locations_districts(id) ON DELETE CASCADE,
        state_id TEXT NOT NULL REFERENCES pg_locations_states(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        is_user_created BOOLEAN NOT NULL DEFAULT FALSE,
        UNIQUE(district_id, name)
      );

      CREATE TABLE IF NOT EXISTS pg_payments (
        transaction_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        plan_name TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        status TEXT NOT NULL,
        is_test_mode BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_pg_payments_user ON pg_payments(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS pg_uploaded_media (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        folder TEXT NOT NULL,
        public_id TEXT NOT NULL,
        secure_url TEXT NOT NULL,
        thumbnail_url TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_pg_media_user ON pg_uploaded_media(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS pg_audit_logs (
        id TEXT PRIMARY KEY,
        actor_id TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    return { initialized: true };
  } catch (err) {
    console.error('[NeonSchema] Initialization warning:', err instanceof Error ? err.message : err);
    return { initialized: false, reason: err instanceof Error ? err.message : 'Init failed' };
  }
}

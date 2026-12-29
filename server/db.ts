import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { Pool, type PoolClient } from 'pg';

export const DATA_DIR = process.env.INFOVAULT_DATA_DIR
  ? path.resolve(process.env.INFOVAULT_DATA_DIR)
  : path.resolve(process.cwd(), 'data');

export const APK_UPLOAD_DIR = path.join(DATA_DIR, 'uploads', 'apks');
export const APK_TEMP_DIR = path.join(DATA_DIR, 'uploads', 'tmp');

fs.mkdirSync(APK_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(APK_TEMP_DIR, { recursive: true });

export const DEFAULT_SETTINGS: Record<string, string> = {
  app_name: 'InfoVault',
  tagline: 'Everything Around You',
  app_description:
    'Discover local businesses, showcase your professional portfolio, explore services and access emergency information with InfoVault.',
  compatibility_info: 'Android 8.0 (Oreo) or higher · ARM64 / ARMv7',
  support_email: '',
  support_phone: '',
  app_store_url: '',
  website_url: '',
  social_instagram: '',
  social_youtube: '',
  social_facebook: '',
  social_x: '',
  social_linkedin: '',
  categories_count: '5',
  footer_copyright: '© 2026 InfoVault. All rights reserved.',
};

export interface DbRunResult {
  changes: number;
  lastInsertId?: number;
}

export interface DbExecutor {
  queryAll<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | undefined>;
  execute(sql: string, params?: unknown[]): Promise<DbRunResult>;
  insertReturningId(sql: string, params?: unknown[]): Promise<number>;
}

const REQUIRED_PG_TABLES = [
  'admin_users',
  'admin_sessions',
  'apk_files',
  'app_versions',
  'download_records',
  'user_reviews',
  'contact_messages',
  'website_settings',
] as const;

const SQLITE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS apk_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_filename TEXT NOT NULL,
  stored_filename TEXT NOT NULL UNIQUE,
  storage_provider TEXT NOT NULL DEFAULT 'local',
  r2_key TEXT,
  file_size INTEGER NOT NULL,
  sha256_hash TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  uploaded_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  version TEXT NOT NULL,
  release_notes TEXT NOT NULL DEFAULT '',
  compatibility TEXT NOT NULL DEFAULT 'Android 8.0 (Oreo) or higher',
  is_published INTEGER NOT NULL DEFAULT 0,
  is_latest INTEGER NOT NULL DEFAULT 0,
  apk_file_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  published_at TEXT,
  FOREIGN KEY (apk_file_id) REFERENCES apk_files(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS download_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_version_id INTEGER NOT NULL,
  downloaded_at TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  user_agent TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (app_version_id) REFERENCES app_versions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
  ip_hash TEXT NOT NULL,
  submission_fingerprint TEXT NOT NULL,
  created_at TEXT NOT NULL,
  moderated_at TEXT
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS website_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_download_records_version ON download_records(app_version_id);
CREATE INDEX IF NOT EXISTS idx_user_reviews_status ON user_reviews(status);
CREATE INDEX IF NOT EXISTS idx_user_reviews_fingerprint ON user_reviews(submission_fingerprint);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);
`;

function toPgSql(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

let pgPool: Pool | null = null;
let sqliteDb: Database.Database | null = null;
let initialized = false;

export function isPostgresMode(): boolean {
  return Boolean((process.env.DATABASE_URL || '').trim());
}

function createPgExecutor(client: Pool | PoolClient): DbExecutor {
  return {
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await client.query(toPgSql(sql), params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | undefined> {
      const res = await client.query(toPgSql(sql), params);
      return res.rows[0] as T | undefined;
    },
    async execute(sql: string, params: unknown[] = []): Promise<DbRunResult> {
      const res = await client.query(toPgSql(sql), params);
      return { changes: res.rowCount ?? 0 };
    },
    async insertReturningId(sql: string, params: unknown[] = []): Promise<number> {
      const pgSql = toPgSql(sql).trim().replace(/;$/, '') + ' RETURNING id';
      const res = await client.query(pgSql, params);
      return Number(res.rows[0]?.id);
    },
  };
}

function createSqliteExecutor(db: Database.Database): DbExecutor {
  return {
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      return db.prepare(sql).all(...params) as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | undefined> {
      return db.prepare(sql).get(...params) as T | undefined;
    },
    async execute(sql: string, params: unknown[] = []): Promise<DbRunResult> {
      const info = db.prepare(sql).run(...params);
      return {
        changes: info.changes,
        lastInsertId: typeof info.lastInsertRowid === 'number' ? info.lastInsertRowid : Number(info.lastInsertRowid),
      };
    },
    async insertReturningId(sql: string, params: unknown[] = []): Promise<number> {
      const info = db.prepare(sql).run(...params);
      return Number(info.lastInsertRowid);
    },
  };
}

export function buildPgPoolConfig(rawUrl: string) {
  const useSsl =
    !rawUrl.includes('sslmode=disable') &&
    !rawUrl.includes('localhost') &&
    !rawUrl.includes('127.0.0.1');

  if (!useSsl) {
    return { connectionString: rawUrl };
  }

  let cleanUrl = rawUrl;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('uselibpqcompat');
    cleanUrl = parsed.toString();
  } catch {
    // keep rawUrl if URL parsing fails
  }

  const caPath = process.env.PG_SSL_CA_PATH
    ? path.resolve(process.env.PG_SSL_CA_PATH)
    : path.resolve(process.cwd(), 'certs', 'supabase-ca.crt');

  const ssl = fs.existsSync(caPath)
    ? { ca: fs.readFileSync(caPath, 'utf8'), rejectUnauthorized: true }
    : { rejectUnauthorized: false };

  return {
    connectionString: cleanUrl,
    ssl,
  };
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;

  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  if (databaseUrl) {
    pgPool = new Pool({
      ...buildPgPoolConfig(databaseUrl),
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });

    const schemaCheck = await pgPool.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_type = 'BASE TABLE'
         AND table_name = ANY($1)`,
      [REQUIRED_PG_TABLES]
    );
    const existingTables = new Set(schemaCheck.rows.map((r) => r.table_name));
    const missingTables = REQUIRED_PG_TABLES.filter((t) => !existingTables.has(t));
    if (missingTables.length > 0) {
      await pgPool.end().catch(() => {});
      pgPool = null;
      throw new Error(
        `PostgreSQL schema is incomplete. Missing required table(s): ${missingTables.join(', ')}. Apply server/postgres-schema.sql or run scripts/migrate-sqlite-to-pg.ts as a schema owner first.`
      );
    }

    const nowIso = new Date().toISOString();
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
        await client.query(
          'INSERT INTO website_settings (key, value, updated_at) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
          [key, value, nowIso]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
    console.log('[Website DB] Connected to Managed PostgreSQL.');
  } else {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('DATABASE_URL is required in production for the InfoVault website database.');
    }
    const dbPath = path.join(DATA_DIR, 'infovault.db');
    sqliteDb = new Database(dbPath);
    sqliteDb.pragma('journal_mode = WAL');
    sqliteDb.pragma('foreign_keys = ON');
    sqliteDb.exec(SQLITE_SCHEMA_SQL);

    // Ensure new R2 columns exist on pre-existing SQLite databases
    const cols = sqliteDb.prepare('PRAGMA table_info(apk_files)').all() as Array<{ name: string }>;
    const colNames = new Set(cols.map((c) => c.name));
    if (!colNames.has('storage_provider')) {
      sqliteDb.exec("ALTER TABLE apk_files ADD COLUMN storage_provider TEXT NOT NULL DEFAULT 'local'");
    }
    if (!colNames.has('r2_key')) {
      sqliteDb.exec('ALTER TABLE apk_files ADD COLUMN r2_key TEXT');
    }

    const insertSettingStmt = sqliteDb.prepare(
      'INSERT OR IGNORE INTO website_settings (key, value, updated_at) VALUES (?, ?, ?)'
    );
    const nowIso = new Date().toISOString();
    sqliteDb.transaction(() => {
      for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
        insertSettingStmt.run(key, value, nowIso);
      }
    })();
    console.log(`[Website DB] Using local SQLite fallback at ${dbPath}`);
  }

  initialized = true;
}

function getExecutor(): DbExecutor {
  if (pgPool) return createPgExecutor(pgPool);
  if (sqliteDb) return createSqliteExecutor(sqliteDb);
  throw new Error('Database has not been initialized. Call initDatabase() first.');
}

export const dbClient = {
  queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return getExecutor().queryAll<T>(sql, params);
  },
  queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    return getExecutor().queryOne<T>(sql, params);
  },
  execute(sql: string, params: unknown[] = []): Promise<DbRunResult> {
    return getExecutor().execute(sql, params);
  },
  insertReturningId(sql: string, params: unknown[] = []): Promise<number> {
    return getExecutor().insertReturningId(sql, params);
  },
  async transaction<T>(fn: (tx: DbExecutor) => Promise<T>): Promise<T> {
    if (pgPool) {
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');
        const result = await fn(createPgExecutor(client));
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    }
    if (sqliteDb) {
      sqliteDb.exec('BEGIN IMMEDIATE');
      try {
        const result = await fn(createSqliteExecutor(sqliteDb));
        sqliteDb.exec('COMMIT');
        return result;
      } catch (err) {
        try {
          sqliteDb.exec('ROLLBACK');
        } catch {
          // ignore rollback error
        }
        throw err;
      }
    }
    throw new Error('Database has not been initialized.');
  },
};

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await dbClient.queryAll<{ key: string; value: string }>(
    'SELECT key, value FROM website_settings'
  );
  const result: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export async function cleanupExpiredSessions(): Promise<void> {
  await dbClient.execute('DELETE FROM admin_sessions WHERE expires_at <= ?', [
    new Date().toISOString(),
  ]);
}

export async function closeDatabase(): Promise<void> {
  if (pgPool) {
    await pgPool.end();
    pgPool = null;
  }
  if (sqliteDb) {
    sqliteDb.close();
    sqliteDb = null;
  }
  initialized = false;
}

import 'dotenv/config';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import { buildPgPoolConfig } from '../server/db.ts';

const SQLITE_PATH = path.resolve(
  process.env.INFOVAULT_DATA_DIR || path.resolve(process.cwd(), 'data'),
  'infovault.db'
);

async function main() {
  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to migrate SQLite data to PostgreSQL.');
  }
  if (!fs.existsSync(SQLITE_PATH)) {
    throw new Error(`Source SQLite database not found at ${SQLITE_PATH}`);
  }

  const sqlite = new Database(SQLITE_PATH, { readonly: true });
  const pool = new Pool(buildPgPoolConfig(databaseUrl));

  const schemaSql = fs.readFileSync(path.resolve(process.cwd(), 'server', 'postgres-schema.sql'), 'utf8');
  const client = await pool.connect();

  try {
    await client.query(schemaSql);
    await client.query('BEGIN');

    const adminUsers = sqlite.prepare('SELECT * FROM admin_users').all() as Array<Record<string, unknown>>;
    for (const r of adminUsers) {
      await client.query(
        `INSERT INTO admin_users (id, username, password_hash, salt, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.username, r.password_hash, r.salt, r.created_at, r.updated_at]
      );
    }

    const sessions = sqlite.prepare('SELECT * FROM admin_sessions').all() as Array<Record<string, unknown>>;
    for (const r of sessions) {
      await client.query(
        `INSERT INTO admin_sessions (token_hash, username, expires_at, created_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (token_hash) DO NOTHING`,
        [r.token_hash, r.username, r.expires_at, r.created_at]
      );
    }

    const apkFiles = sqlite.prepare('SELECT * FROM apk_files').all() as Array<Record<string, unknown>>;
    for (const r of apkFiles) {
      await client.query(
        `INSERT INTO apk_files (id, original_filename, stored_filename, storage_provider, r2_key, file_size, sha256_hash, mime_type, uploaded_at, uploaded_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          r.original_filename,
          r.stored_filename,
          r.storage_provider || 'local',
          r.r2_key || null,
          r.file_size,
          r.sha256_hash,
          r.mime_type,
          r.uploaded_at,
          r.uploaded_by,
        ]
      );
    }

    const versions = sqlite.prepare('SELECT * FROM app_versions').all() as Array<Record<string, unknown>>;
    for (const r of versions) {
      await client.query(
        `INSERT INTO app_versions (id, version, release_notes, compatibility, is_published, is_latest, apk_file_id, created_at, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          r.version,
          r.release_notes,
          r.compatibility,
          r.is_published,
          r.is_latest,
          r.apk_file_id,
          r.created_at,
          r.published_at,
        ]
      );
    }

    const downloads = sqlite.prepare('SELECT * FROM download_records').all() as Array<Record<string, unknown>>;
    for (const r of downloads) {
      await client.query(
        `INSERT INTO download_records (id, app_version_id, downloaded_at, ip_hash, user_agent)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.app_version_id, r.downloaded_at, r.ip_hash, r.user_agent]
      );
    }

    const reviews = sqlite.prepare('SELECT * FROM user_reviews').all() as Array<Record<string, unknown>>;
    for (const r of reviews) {
      await client.query(
        `INSERT INTO user_reviews (id, user_name, rating, description, status, ip_hash, submission_fingerprint, created_at, moderated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          r.user_name,
          r.rating,
          r.description,
          r.status,
          r.ip_hash,
          r.submission_fingerprint,
          r.created_at,
          r.moderated_at,
        ]
      );
    }

    const messages = sqlite.prepare('SELECT * FROM contact_messages').all() as Array<Record<string, unknown>>;
    for (const r of messages) {
      await client.query(
        `INSERT INTO contact_messages (id, name, email, phone, subject, message, is_read, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.name, r.email, r.phone, r.subject, r.message, r.is_read, r.created_at]
      );
    }

    const settings = sqlite.prepare('SELECT * FROM website_settings').all() as Array<Record<string, unknown>>;
    for (const r of settings) {
      await client.query(
        `INSERT INTO website_settings (key, value, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
        [r.key, r.value, r.updated_at]
      );
    }

    for (const seqTable of [
      'admin_users',
      'apk_files',
      'app_versions',
      'download_records',
      'user_reviews',
      'contact_messages',
    ]) {
      await client.query(
        `SELECT setval(pg_get_serial_sequence('${seqTable}', 'id'), COALESCE((SELECT MAX(id) FROM ${seqTable}), 1), (SELECT MAX(id) IS NOT NULL FROM ${seqTable}))`
      );
    }

    await client.query('COMMIT');

    // Verify row counts
    for (const table of [
      'admin_users',
      'admin_sessions',
      'apk_files',
      'app_versions',
      'download_records',
      'user_reviews',
      'contact_messages',
      'website_settings',
    ]) {
      const srcCount = (sqlite.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number }).c;
      const dstRes = await client.query(`SELECT COUNT(*) AS c FROM ${table}`);
      const dstCount = Number(dstRes.rows[0].c);
      console.log(`${table}: sqlite=${srcCount}, postgres=${dstCount}`);
      if (dstCount < srcCount) {
        throw new Error(`Row count mismatch on ${table}: sqlite=${srcCount}, postgres=${dstCount}`);
      }
    }

    console.log('SQLite -> PostgreSQL migration completed and verified.');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
    sqlite.close();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});

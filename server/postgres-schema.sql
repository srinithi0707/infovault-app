-- InfoVault Main Website PostgreSQL Schema

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_users_username_lower
  ON admin_users (LOWER(username));

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS apk_files (
  id SERIAL PRIMARY KEY,
  original_filename TEXT NOT NULL,
  stored_filename TEXT NOT NULL UNIQUE,
  storage_provider TEXT NOT NULL DEFAULT 'local',
  r2_key TEXT,
  file_size BIGINT NOT NULL,
  sha256_hash TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  uploaded_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_versions (
  id SERIAL PRIMARY KEY,
  version TEXT NOT NULL,
  release_notes TEXT NOT NULL DEFAULT '',
  compatibility TEXT NOT NULL DEFAULT 'Android 8.0 (Oreo) or higher',
  is_published INTEGER NOT NULL DEFAULT 0,
  is_latest INTEGER NOT NULL DEFAULT 0,
  apk_file_id INTEGER NOT NULL REFERENCES apk_files(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL,
  published_at TEXT
);

CREATE TABLE IF NOT EXISTS download_records (
  id SERIAL PRIMARY KEY,
  app_version_id INTEGER NOT NULL REFERENCES app_versions(id) ON DELETE CASCADE,
  downloaded_at TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  user_agent TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS user_reviews (
  id SERIAL PRIMARY KEY,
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
  id SERIAL PRIMARY KEY,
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

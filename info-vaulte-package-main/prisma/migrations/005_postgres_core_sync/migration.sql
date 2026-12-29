-- StoreMate PostgreSQL Core Relational Schema (Neon / AWS RDS Ready)
-- Safe additive migration: never drops or deletes production data.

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

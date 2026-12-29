-- StoreMate Career Hub PostgreSQL Schema & Security Policies

CREATE TABLE IF NOT EXISTS career_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('basic', 'detail_access', 'unlimited', 'vip')),
  amount_inr INTEGER NOT NULL,
  payment_reference TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'expired', 'failed')),
  paid_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ GENERATED ALWAYS AS (
    CASE WHEN paid_at IS NOT NULL THEN paid_at + INTERVAL '1 year' ELSE NULL END
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  profession TEXT NOT NULL,
  category_filter TEXT NOT NULL,
  short_description TEXT NOT NULL,
  about_me TEXT,
  career_objective TEXT,
  qualification TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 0,
  preferred_location TEXT NOT NULL,
  district TEXT NOT NULL,
  expected_salary TEXT,
  main_skills TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  instagram TEXT,
  facebook TEXT,
  linkedin TEXT,
  resume_storage_path TEXT,
  show_contact_publicly BOOLEAN NOT NULL DEFAULT FALSE,
  show_resume_publicly BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Owner-only edit & delete enforcement (Row-Level Security)
ALTER TABLE career_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY career_profiles_select_all
  ON career_profiles FOR SELECT
  USING (TRUE);

CREATE POLICY career_profiles_owner_insert
  ON career_profiles FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY career_profiles_owner_update
  ON career_profiles FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY career_profiles_owner_delete
  ON career_profiles FOR DELETE
  USING (auth.uid() = owner_id);

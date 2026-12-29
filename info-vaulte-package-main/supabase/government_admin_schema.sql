-- StoreMate Government Services Admin & Audit Schema

CREATE TABLE IF NOT EXISTS gov_offices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name TEXT NOT NULL,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  address TEXT NOT NULL,
  district TEXT NOT NULL,
  phone TEXT,
  working_hours TEXT,
  official_website TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gov_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  short_explanation TEXT NOT NULL,
  eligibility TEXT[] NOT NULL DEFAULT '{}',
  required_documents TEXT[] NOT NULL DEFAULT '{}',
  procedure_steps TEXT[] NOT NULL DEFAULT '{}',
  official_url TEXT NOT NULL,
  instructions TEXT,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gov_announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope TEXT NOT NULL CHECK (scope IN ('Tamil Nadu', 'Central Government')),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'ALL',
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  official_source_name TEXT NOT NULL,
  official_url TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gov_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'VERIFY')),
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Admin-only write access (Row-Level Security)
ALTER TABLE gov_offices ENABLE ROW LEVEL SECURITY;
ALTER TABLE gov_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE gov_announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY gov_public_read_offices ON gov_offices FOR SELECT USING (verified = TRUE);
CREATE POLICY gov_admin_all_offices ON gov_offices FOR ALL
  USING ((auth.jwt() ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY gov_public_read_apps ON gov_applications FOR SELECT USING (TRUE);
CREATE POLICY gov_admin_all_apps ON gov_applications FOR ALL
  USING ((auth.jwt() ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY gov_public_read_announcements ON gov_announcements FOR SELECT
  USING (verified = TRUE AND (expires_at IS NULL OR expires_at > NOW()));
CREATE POLICY gov_admin_all_announcements ON gov_announcements FOR ALL
  USING ((auth.jwt() ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() ->> 'role') = 'admin');

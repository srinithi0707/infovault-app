-- StoreMate PostgreSQL + PostGIS Geospatial Nearby Schema
-- Ready for backend deployment (e.g., Supabase / RDS PostgreSQL with PostGIS)

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id TEXT NOT NULL,
  subcategory TEXT NOT NULL,
  business_name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  whatsapp_number TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location GEOGRAPHY(Point, 4326) GENERATED ALWAYS AS (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
  ) STORED,
  address TEXT NOT NULL,
  area TEXT NOT NULL,
  district TEXT NOT NULL,
  profile_image TEXT,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_providers_location
  ON providers USING GIST (location);

CREATE INDEX IF NOT EXISTS idx_providers_category_active
  ON providers (category_id, active);

-- Geospatial RPC query: returns active providers sorted nearest-first
CREATE OR REPLACE FUNCTION find_nearby_providers(
  user_lat DOUBLE PRECISION,
  user_lng DOUBLE PRECISION,
  radius_km DOUBLE PRECISION DEFAULT 10,
  filter_category TEXT DEFAULT NULL,
  only_verified BOOLEAN DEFAULT FALSE
)
RETURNS TABLE (
  id UUID,
  category_id TEXT,
  subcategory TEXT,
  business_name TEXT,
  short_description TEXT,
  contact_number TEXT,
  whatsapp_number TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  address TEXT,
  area TEXT,
  district TEXT,
  profile_image TEXT,
  verified BOOLEAN,
  distance_km DOUBLE PRECISION
)
LANGUAGE SQL
STABLE
AS $$
  SELECT
    p.id,
    p.category_id,
    p.subcategory,
    p.business_name,
    p.short_description,
    p.contact_number,
    p.whatsapp_number,
    p.latitude,
    p.longitude,
    p.address,
    p.area,
    p.district,
    p.profile_image,
    p.verified,
    ROUND(
      (ST_Distance(
        p.location,
        ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography
      ) / 1000.0)::numeric,
      2
    )::double precision AS distance_km
  FROM providers p
  WHERE p.active = TRUE
    AND (filter_category IS NULL OR p.subcategory = filter_category OR p.category_id = filter_category)
    AND (NOT only_verified OR p.verified = TRUE)
    AND (
      radius_km IS NULL
      OR ST_DWithin(
        p.location,
        ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geography,
        radius_km * 1000.0
      )
    )
  ORDER BY distance_km ASC;
$$;

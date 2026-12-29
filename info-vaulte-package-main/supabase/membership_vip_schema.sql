-- StoreMate Users, Memberships, Razorpay Verification & Support Schema

CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  profile_image TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ta')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS membership_configs (
  plan_type TEXT PRIMARY KEY CHECK (plan_type IN ('basic', 'vip')),
  price_inr INTEGER NOT NULL,
  validity_days INTEGER NOT NULL DEFAULT 365,
  benefits TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO membership_configs (plan_type, price_inr, validity_days, benefits)
VALUES
  ('basic', 300, 365, ARRAY['Personal StoreMate account', 'Personal profile creation', 'Profile image upload', 'Edit personal details']),
  ('vip', 2000, 365, ARRAY['All Basic membership features', 'VIP membership badge', 'Exclusive VIP profile', 'Access to VIP Members section', 'Priority profile visibility'])
ON CONFLICT (plan_type) DO NOTHING;

CREATE TABLE IF NOT EXISTS memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('basic', 'vip')),
  amount_paid INTEGER NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'verified', 'failed', 'cancelled')),
  activation_date TIMESTAMPTZ,
  expiry_date TIMESTAMPTZ,
  membership_status TEXT NOT NULL CHECK (membership_status IN ('pending', 'active', 'expired', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  transaction_id TEXT PRIMARY KEY,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL CHECK (plan_type IN ('basic', 'vip')),
  amount_inr INTEGER NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('pending', 'verified', 'failed', 'cancelled')),
  webhook_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payment_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id TEXT REFERENCES payments(transaction_id),
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Never allow clients to directly update memberships or payment verification status
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY memberships_read_own ON memberships FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY payments_read_own ON payments FOR SELECT USING (auth.uid() = user_id);

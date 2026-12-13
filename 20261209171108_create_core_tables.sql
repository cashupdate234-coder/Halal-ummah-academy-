/*
# Create Halal Ummah Academy core tables

1. New Tables
- `levels` (id, level_number 1-7, title, description, badge_text, created_at)
- `lectures` (id, level_id FK, lecture_number, title, subtitle, arabic_ayah, english_translation,
  hadith_1_arabic, hadith_1_translation, hadith_1_grade, content_steps jsonb, destroyers jsonb,
  pdf_url, flyer_url, hook_url, video_url, is_published, created_at)
- `profiles` (id, email, full_name, location_state, location_town, gender, phone, level_completed, created_at)
- `brotherhood_members` (id, full_name, location_state, location_town, gender, occupation_skill,
  business_name, what_offer, what_need, capital_range, level_completed, whatsapp_private,
  is_verified, is_waqf_business, latitude, longitude, portfolio_images text[], created_at)
- `merchants` (id, brotherhood_id FK, category, halal_certificate, no_riba, no_free_mixing,
  no_music, halal_ayah, rating, reviews_count, created_at)
- `reviews` (id, merchant_id FK, reviewer_name, rating, review, created_at)
- `mudarabah_pairs` (id, skill_member_id FK, capital_member_id FK, capital_amount,
  profit_share_skill, profit_share_capital, status, agreement_pdf_url, created_at)
- `waqf_deeds` (id, waqif_name, waqif_contact, mawquf_description, mawquf_alayh, nazir_name,
  conditions, witnesses jsonb, deed_pdf_url, is_registered_cac, is_verified, created_at)
- `waqf_donations` (id, donor_name, purpose, amount, payment_reference, created_at)
- `mudarabah_pools` (id, pool_name, monthly_contribution, target_members, description, created_at)
- `kitabah_entries` (id, owner_key, type, amount, category, description, entry_date, branch_name, created_at)
- `contact_log` (id, from_member, to_merchant, via_admin, created_at)
- `apprentice_posts` (id, member_id FK, business_name, title, description, is_open, created_at)
- `apprentice_applications` (id, post_id FK, applicant_name, applicant_contact, message, created_at)

2. Security
- RLS enabled on every table.
- This app has NO sign-in screen: all policies target `anon, authenticated`.
- Public read: levels, lectures, brotherhood_members (public columns only), merchants (public
  columns only), pools, apprentice posts.
- Public insert where the community contributes: members, reviews, pairs, deeds, donations,
  kitabah entries, applications, contact_log.
- whatsapp_private and phone are NEVER readable via the public API (column-level grants exclude
  them from SELECT); the admin views them through privileged access only.

3. Grants
- Minimal explicit GRANTs to anon + authenticated per table, column-restricted where sensitive.
*/

CREATE TABLE IF NOT EXISTS levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_number integer NOT NULL UNIQUE CHECK (level_number BETWEEN 1 AND 7),
  title text NOT NULL,
  description text,
  badge_text text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id uuid NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  lecture_number integer NOT NULL,
  title text NOT NULL,
  subtitle text,
  arabic_ayah text,
  english_translation text,
  hadith_1_arabic text,
  hadith_1_translation text,
  hadith_1_grade text,
  content_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  destroyers jsonb NOT NULL DEFAULT '[]'::jsonb,
  pdf_url text,
  flyer_url text,
  hook_url text,
  video_url text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (level_id, lecture_number)
);

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  full_name text NOT NULL,
  location_state text,
  location_town text,
  gender text CHECK (gender IN ('brother','sister')),
  phone text,
  level_completed integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS brotherhood_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  location_state text,
  location_town text,
  gender text CHECK (gender IN ('brother','sister')),
  occupation_skill text NOT NULL,
  business_name text,
  what_offer text,
  what_need text,
  capital_range text,
  level_completed integer NOT NULL DEFAULT 0,
  whatsapp_private text,
  is_verified boolean NOT NULL DEFAULT false,
  is_waqf_business boolean NOT NULL DEFAULT false,
  latitude double precision,
  longitude double precision,
  portfolio_images text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS merchants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brotherhood_id uuid REFERENCES brotherhood_members(id) ON DELETE SET NULL,
  business_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('food','fashion','services','education','tech')),
  description text,
  location_state text,
  location_town text,
  latitude double precision,
  longitude double precision,
  whatsapp_business text,
  halal_certificate boolean NOT NULL DEFAULT false,
  no_riba boolean NOT NULL DEFAULT false,
  no_free_mixing boolean NOT NULL DEFAULT false,
  no_music boolean NOT NULL DEFAULT false,
  halal_ayah text DEFAULT 'إِنَّ اللَّهَ طَيِّبٌ لَا يَقْبَلُ إِلَّا طَيِّبًا',
  is_verified boolean NOT NULL DEFAULT false,
  is_waqf_business boolean NOT NULL DEFAULT false,
  gender_owner text CHECK (gender_owner IN ('brother','sister')),
  rating numeric(3,2) NOT NULL DEFAULT 0,
  reviews_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
  reviewer_name text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mudarabah_pairs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_member_id uuid REFERENCES brotherhood_members(id) ON DELETE SET NULL,
  capital_member_id uuid REFERENCES brotherhood_members(id) ON DELETE SET NULL,
  skill_member_name text NOT NULL,
  capital_member_name text NOT NULL,
  capital_amount numeric NOT NULL,
  profit_share_skill integer NOT NULL DEFAULT 50,
  profit_share_capital integer NOT NULL DEFAULT 50,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','completed')),
  agreement_pdf_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS waqf_deeds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  waqif_name text NOT NULL,
  waqif_contact text,
  mawquf_description text NOT NULL,
  mawquf_alayh text NOT NULL,
  nazir_name text,
  conditions text,
  witnesses jsonb NOT NULL DEFAULT '[]'::jsonb,
  deed_pdf_url text,
  is_registered_cac boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS waqf_donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name text NOT NULL,
  purpose text NOT NULL,
  amount numeric NOT NULL,
  payment_reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mudarabah_pools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_name text NOT NULL,
  monthly_contribution numeric NOT NULL,
  target_members integer NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS kitabah_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key text NOT NULL,
  type text NOT NULL CHECK (type IN ('income','expense')),
  amount numeric NOT NULL,
  category text NOT NULL,
  description text,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  branch_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contact_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_member text,
  to_merchant text,
  via_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS apprentice_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid REFERENCES brotherhood_members(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  title text NOT NULL,
  description text,
  location_state text,
  is_open boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS apprentice_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES apprentice_posts(id) ON DELETE CASCADE,
  applicant_name text NOT NULL,
  applicant_contact text,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lectures_level ON lectures(level_id);
CREATE INDEX IF NOT EXISTS idx_members_state ON brotherhood_members(location_state);
CREATE INDEX IF NOT EXISTS idx_merchants_category ON merchants(category);
CREATE INDEX IF NOT EXISTS idx_kitabah_owner ON kitabah_entries(owner_key, entry_date);

ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE brotherhood_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE mudarabah_pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE waqf_deeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE waqf_donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE mudarabah_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitabah_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE apprentice_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE apprentice_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "levels_public_read" ON levels;
CREATE POLICY "levels_public_read" ON levels FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "lectures_public_read" ON lectures;
CREATE POLICY "lectures_public_read" ON lectures FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "members_public_read" ON brotherhood_members;
CREATE POLICY "members_public_read" ON brotherhood_members FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "members_public_insert" ON brotherhood_members;
CREATE POLICY "members_public_insert" ON brotherhood_members FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "merchants_public_read" ON merchants;
CREATE POLICY "merchants_public_read" ON merchants FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "reviews_public_read" ON reviews;
CREATE POLICY "reviews_public_read" ON reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "reviews_public_insert" ON reviews;
CREATE POLICY "reviews_public_insert" ON reviews FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "pairs_public_read" ON mudarabah_pairs;
CREATE POLICY "pairs_public_read" ON mudarabah_pairs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "pairs_public_insert" ON mudarabah_pairs;
CREATE POLICY "pairs_public_insert" ON mudarabah_pairs FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "deeds_public_read" ON waqf_deeds;
CREATE POLICY "deeds_public_read" ON waqf_deeds FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "deeds_public_insert" ON waqf_deeds;
CREATE POLICY "deeds_public_insert" ON waqf_deeds FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "donations_public_read" ON waqf_donations;
CREATE POLICY "donations_public_read" ON waqf_donations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "donations_public_insert" ON waqf_donations;
CREATE POLICY "donations_public_insert" ON waqf_donations FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "pools_public_read" ON mudarabah_pools;
CREATE POLICY "pools_public_read" ON mudarabah_pools FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "kitabah_select" ON kitabah_entries;
CREATE POLICY "kitabah_select" ON kitabah_entries FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "kitabah_insert" ON kitabah_entries;
CREATE POLICY "kitabah_insert" ON kitabah_entries FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "kitabah_update" ON kitabah_entries;
CREATE POLICY "kitabah_update" ON kitabah_entries FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "kitabah_delete" ON kitabah_entries;
CREATE POLICY "kitabah_delete" ON kitabah_entries FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "contact_log_insert" ON contact_log;
CREATE POLICY "contact_log_insert" ON contact_log FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "apprentice_posts_read" ON apprentice_posts;
CREATE POLICY "apprentice_posts_read" ON apprentice_posts FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "apprentice_posts_insert" ON apprentice_posts;
CREATE POLICY "apprentice_posts_insert" ON apprentice_posts FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "apprentice_apps_insert" ON apprentice_applications;
CREATE POLICY "apprentice_apps_insert" ON apprentice_applications FOR INSERT TO anon, authenticated WITH CHECK (true);

GRANT SELECT ON levels, lectures, merchants, mudarabah_pools, apprentice_posts TO anon, authenticated;
GRANT SELECT (id, full_name, location_state, location_town, gender, occupation_skill, business_name,
  what_offer, what_need, capital_range, level_completed, is_verified, is_waqf_business,
  latitude, longitude, portfolio_images, created_at) ON brotherhood_members TO anon, authenticated;
GRANT INSERT (full_name, location_state, location_town, gender, occupation_skill, business_name,
  what_offer, what_need, capital_range, level_completed, whatsapp_private, latitude, longitude, portfolio_images)
  ON brotherhood_members TO anon, authenticated;
GRANT SELECT (id, business_name, category, description, location_state, location_town, latitude,
  longitude, whatsapp_business, halal_certificate, no_riba, no_free_mixing, no_music,
  is_verified, is_waqf_business, gender_owner, rating, reviews_count, created_at) ON merchants TO anon, authenticated;
GRANT SELECT, INSERT (merchant_id, reviewer_name, rating, review) ON reviews TO anon, authenticated;
GRANT SELECT, INSERT (skill_member_id, capital_member_id, skill_member_name, capital_member_name,
  capital_amount, profit_share_skill, profit_share_capital, status) ON mudarabah_pairs TO anon, authenticated;
GRANT SELECT, INSERT (waqif_name, waqif_contact, mawquf_description, mawquf_alayh, nazir_name,
  conditions, witnesses, is_registered_cac) ON waqf_deeds TO anon, authenticated;
GRANT SELECT, INSERT (donor_name, purpose, amount, payment_reference) ON waqf_donations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON kitabah_entries TO anon, authenticated;
GRANT INSERT (from_member, to_merchant, via_admin) ON contact_log TO anon, authenticated;
GRANT INSERT (applicant_name, applicant_contact, message, post_id) ON apprentice_applications TO anon, authenticated;
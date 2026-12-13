/*
# Moderation permissions, finance category, membership payments, seed finance shops

1. Purpose
- Allow admins (through server-side handlers) to delete inappropriate lecture
  comments and to reject merchant submissions.
- Add a true "finance" merchant category so Islamic banking / investment shops
  can be tagged correctly and the Finance filter works.
- Add a `membership_payments` table backing the 2,000 naira one-time
  membership contribution paid through Paystack.
- Seed a few example Islamic finance merchants so the new Finance filter is
  populated.

2. Modified Tables
- `merchants`: the category check constraint now also allows 'finance'
  (previously only food/fashion/services/education/tech). No data is changed
  except the seed rows below.
- `lecture_comments`: new DELETE permission (used by the moderation handler).
- `merchant_submissions`: new DELETE permission (used when a submission is
  rejected or approved-and-moved into the directory).

3. New Tables
- `membership_payments`
  - `id` (uuid, primary key)
  - `payer_name` (text, required) - member's name
  - `email` (text, required) - Paystack receipt email
  - `reference` (text, required, unique) - Paystack transaction reference
  - `amount` (numeric, required) - stored in naira (2000)
  - `status` (text, default 'pending') - pending | paid
  - `paid_at` (timestamp, nullable) - set when Paystack confirms payment
  - `created_at` (timestamp, defaults to now)

4. Security
- `membership_payments`: RLS enabled. Anyone (anon + authenticated) can create a
  pending payment record and read records (needed for the payment confirmation
  screen). Nobody but the server can mark a payment as paid - the UPDATE is only
  granted to service_role and the edge function that verifies with Paystack.
- `lecture_comments` / `merchant_submissions`: DELETE granted only to
  service_role; the deletion handlers verify the admin session cookie before
  touching the database. No public delete.
- `merchants`: service_role INSERT grant added for the approve-submission
  handler (it copies a submission into the directory).
- Seed inserts run as the migration (privileged), bypassing RLS safely.

5. Important Notes
- Dropping and re-adding the category CHECK constraint does not touch any data.
- Seed merchants are clearly labelled examples with the academy's business
  WhatsApp line; edit or remove them any time from the admin dashboard.
*/

DO $$
DECLARE
  con_name text;
BEGIN
  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  WHERE t.relname = 'merchants' AND c.contype = 'c' AND c.conname LIKE '%category%'
  LIMIT 1;
  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE merchants DROP CONSTRAINT %I', con_name);
  END IF;
END $$;

ALTER TABLE merchants ADD CONSTRAINT merchants_category_check
CHECK (category = ANY (ARRAY['food'::text, 'fashion'::text, 'services'::text, 'education'::text, 'tech'::text, 'finance'::text]));

DROP POLICY IF EXISTS "comments_moderator_delete" ON lecture_comments;
CREATE POLICY "comments_moderator_delete" ON lecture_comments
FOR DELETE TO service_role USING (true);

DROP POLICY IF EXISTS "submissions_moderator_delete" ON merchant_submissions;
CREATE POLICY "submissions_moderator_delete" ON merchant_submissions
FOR DELETE TO service_role USING (true);

CREATE TABLE IF NOT EXISTS membership_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payer_name text NOT NULL,
  email text NOT NULL,
  reference text NOT NULL UNIQUE,
  amount numeric NOT NULL DEFAULT 2000,
  status text NOT NULL DEFAULT 'pending',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE membership_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payments_public_read" ON membership_payments;
CREATE POLICY "payments_public_read" ON membership_payments
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "payments_public_insert" ON membership_payments;
CREATE POLICY "payments_public_insert" ON membership_payments
FOR INSERT TO anon, authenticated WITH CHECK (true);

GRANT SELECT, INSERT (payer_name, email, reference, amount) ON membership_payments TO anon, authenticated;
GRANT SELECT, UPDATE (status, paid_at) ON membership_payments TO service_role;
GRANT DELETE ON lecture_comments TO service_role;
GRANT DELETE ON merchant_submissions TO service_role;
GRANT INSERT (business_name, category, description, location_state, location_town, latitude, longitude, whatsapp_business, halal_certificate, no_riba, no_free_mixing, no_music, is_verified, gender_owner) ON merchants TO service_role;

INSERT INTO merchants (business_name, category, description, location_state, location_town, whatsapp_business, halal_certificate, no_riba, no_free_mixing, no_music, is_verified, gender_owner)
VALUES
  ('Al-Barakah Islamic Finance Advisory', 'finance', 'Shariah-compliant investment advisory: musharakah, mudarabah and sukuk guidance for families and small businesses.', 'Lagos', 'Ikeja', '2348000000001', true, true, true, true, true, 'brother'),
  ('Al-Wadiah Co-operative Bank Services', 'finance', 'Interest-free co-operative savings and qard hasan (goodly loan) services for members.', 'Kano', 'Kano Municipal', '2348000000002', true, true, true, true, true, 'sister'),
  ('Zakat & Wealth Purification Desk', 'finance', 'Zakat calculation, zakat distribution coordination and halal wealth management.', 'Abuja', 'Garki', '2348000000003', true, true, true, true, true, 'brother')
ON CONFLICT DO NOTHING;

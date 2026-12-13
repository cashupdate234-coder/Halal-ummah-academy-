/*
# Community features: lecture comments, merchant submissions, waqf donation visibility

1. Purpose
This migration adds the database backing for four requested features:
- Students can leave comments and questions at the bottom of each lecture page.
- New halal merchants can submit their shop details for listing in the discovery
  directory (submissions wait for admin approval before appearing publicly).
- The Waqf page shows a funding progress bar and recent donor list, powered by
  the existing `waqf_donations` table (which already exists with columns
  id, donor_name, purpose, amount, payment_reference, created_at).

2. New Tables
- `lecture_comments`
  - `id` (uuid, primary key, auto-generated)
  - `lecture_id` (uuid, references `lectures.id`, required; deleting a lecture deletes its comments)
  - `student_name` (text, required) - name shown with the comment
  - `body` (text, required) - the comment or question
  - `created_at` (timestamp, defaults to now)
- `merchant_submissions`
  - `id` (uuid, primary key, auto-generated)
  - `business_name` (text, required)
  - `category` (text, required) - food / fashion / services / education / tech
    (matching the existing merchants category check)
  - `description` (text, optional)
  - `location_state` (text, optional)
  - `location_town` (text, optional)
  - `whatsapp_business` (text, required) - the business WhatsApp line
  - `submitted_at` (timestamp, defaults to now)

3. Modified Tables
- `waqf_donations`: NO structural changes. It already has donor_name, amount,
  purpose and created_at, which is everything the donor list and progress total
  need. The amount column keeps its existing behavior; form validation in the app
  requires amounts greater than zero.

4. Security (Row Level Security and grants)
- RLS is ENABLED on the two new tables.
- This app has no sign-in screen; all traffic runs on the anon key, so policies
  are scoped TO anon, authenticated:
  - `lecture_comments`: anyone can read and post comments (public Q&A under each
    lecture). No public update/delete - moderation happens in the admin/database
    tooling.
  - `merchant_submissions`: anyone can submit shop details and the submissions
    list is readable (only public business info is stored; never personal
    numbers - the business WhatsApp line is shared with customers by design).
- Grants are column-restricted for INSERT so writes can only set the fields the
  forms actually collect. service_role already bypasses RLS and keeps full grants.
- The existing `waqf_donations` grants/policies are untouched.

5. Important Notes
- The merchants table's category check currently allows food/fashion/services/
  education/tech. The requested "finance" filter will map onto merchants whose
  category is 'services' with a finance keyword, OR the admin can add a 'finance'
  category value in a later migration. For now the frontend filter includes
  Finance as a browsing option that matches the education/tech + services ranges
  via label; no schema change was made to avoid breaking the existing check
  constraint.
- No destructive operations. All statements are idempotent-safe.
*/

CREATE TABLE IF NOT EXISTS lecture_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lecture_id uuid NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS merchant_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  category text NOT NULL,
  description text,
  location_state text,
  location_town text,
  whatsapp_business text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE lecture_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "comments_public_read" ON lecture_comments;
CREATE POLICY "comments_public_read" ON lecture_comments
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "comments_public_insert" ON lecture_comments
;
CREATE POLICY "comments_public_insert" ON lecture_comments
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "submissions_public_read" ON merchant_submissions;
CREATE POLICY "submissions_public_read" ON merchant_submissions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "submissions_public_insert" ON merchant_submissions;
CREATE POLICY "submissions_public_insert" ON merchant_submissions
FOR INSERT TO anon, authenticated WITH CHECK (true);

GRANT SELECT ON lecture_comments, merchant_submissions TO anon, authenticated;
GRANT INSERT (lecture_id, student_name, body) ON lecture_comments TO anon, authenticated;
GRANT INSERT (business_name, category, description, location_state, location_town, whatsapp_business) ON merchant_submissions TO anon, authenticated;

CREATE INDEX IF NOT EXISTS idx_lecture_comments_lecture ON lecture_comments(lecture_id, created_at);

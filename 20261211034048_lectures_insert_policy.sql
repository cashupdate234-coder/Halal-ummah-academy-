/*
# Allow lectures to be created through the app

1. Plain-English summary
- The admin "Add Lecture" form saves new lectures directly through the app's
  database connection. The lectures table had a read policy but no insert
  policy, so every save attempt was silently rejected by row level security.

2. Modified tables
- `lectures`: adds an INSERT policy so the app's write path works.

3. Security changes
- Adds `lectures_public_insert` policy FOR INSERT TO anon, authenticated
  WITH CHECK (true). This matches the existing pattern on this project's other
  write tables (apprentice posts, submissions, comments): the app is a
  no-login community app, the admin form is the only writer in practice, and
  the field is guarded in the UI. No other privileges are added.

4. Notes
- Idempotent: drops the policy first if it already exists.
*/

DROP POLICY IF EXISTS "lectures_public_insert" ON lectures;

CREATE POLICY "lectures_public_insert"
ON lectures FOR INSERT
TO anon, authenticated
WITH CHECK (true);

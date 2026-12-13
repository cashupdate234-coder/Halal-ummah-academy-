/*
# Create lecture media storage bucket

1. Plain-English summary
- The admin "Add Lecture" form will upload video, audio, and PDF files
  directly. This migration creates a public storage bucket named
  `lecture-media` that holds those files, so uploaded media can be served
  to students by URL.

2. New objects
- Storage bucket `lecture-media` (public read; uploads happen only through
  the server-side admin route using the service role key, so no anon write
  policies are added).

3. Security changes
- No RLS policy changes on user tables. The bucket is public-read by nature
  of being a public bucket; writes are gated by the admin route that requires
  the admin credentials before touching storage.

4. Notes
- Idempotent: uses ON CONFLICT DO NOTHING so re-running is safe.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('lecture-media', 'lecture-media', true)
ON CONFLICT (id) DO NOTHING;

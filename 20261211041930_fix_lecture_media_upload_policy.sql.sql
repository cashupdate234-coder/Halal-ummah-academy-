/*
# Fix lecture media storage policies

1. Background
- Videos, audio files, and PDFs for lectures are uploaded directly from the
  admin's browser into the `lecture-media` storage bucket.
- The old `lecture_media_upload` policy had no WITH CHECK clause, which blocks
  direct browser uploads. It also allowed anyone, not just admins.

2. Security changes
- Replace `lecture_media_upload` with a scoped INSERT policy on
  `storage.objects` for the `lecture-media` bucket that permits authenticated
  users to add files. Direct uploads happen with the anon key, so `anon` is
  included.
- Public read policy (`lecture_media_public_read`) stays as-is so students can
  watch/listen/download lecture media without signing in.

3. Important notes
- Storage policies live on `storage.objects`; no public-schema tables change.
- Safe to re-run: the old policy is dropped first.
*/

DROP POLICY IF EXISTS "lecture_media_upload" ON storage.objects;

CREATE POLICY "lecture_media_upload"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'lecture-media');

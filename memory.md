# Project memory

## Product intent & audience

- Halal Ummah Academy: Next.js + Supabase platform for Islamic learning and community services.
- Core features: lectures (with student comments/questions), brotherhood registration, halal merchant discovery via map with category filters, merchant self-submission, Waqf management (progress, pledges), Kitabah ledger, Mudarabah partnership matching, admin dashboard (Members, Merchants, Submissions, Comments, Lectures, Add Lecture tabs).
- Audience: Muslim community members; admins moderate content, merchants, and lectures.

## Brand personality & voice

- Community-oriented, trustworthy, faith-grounded tone (member "brotherhood", badges).
- Islamic phrasing in copy ("Plant Your Waqf", "sadaqah", "Insha'Allah", halal declaration on forms).
- Content standard (user-mandated): all lectures grounded in authentic Qur'an and sahih hadith — Arabic ayah + English translation, hadith with translation and grade.
- Privacy emphasis; phone numbers hidden from public pages (embedded in wa.me links instead).
- No "free" pricing language anywhere for lectures — paywall applies uniformly to all levels.

## Visual design & UX direction

- Stack: Tailwind CSS, shadcn/ui, Lucide React icons; custom, non-cookie-cutter layouts expected (per `.bolt/prompt`).
- Gold accent (active nav, Register button, Waqf progress bar, submission badge); light surfaces with dark text — dark green panels rejected for the mobile menu.
- Merchant map with filter buttons above it (All, Food, Clothing, Services, Finance, Education, Tech); Finance filter shows only true Islamic finance shops; "List your shop" opens a submission form.
- Lecture pages end with a "Questions & Comments" section (name + question form, newest-first with dates).
- Waqf page: gold progress bar toward funding goal (₦500,000 placeholder), total raised, recent donors, pledge form.
- Admin dashboard: table-based with Refresh/Log out header; `pt-24` on main content to clear pinned header; red per-row Delete buttons with confirmation.
- Add Lecture form: level dropdown, lecture number, title, optional subtitle, content points, optional ayah/hadith fields, direct media file pickers with upload progress.
- Mobile-first is firm — full-width stacked cards, scrollable tables, adaptive map heights.
- **Paywall (Lectures Library):** unified pricing copy — "Unlock All Levels - ₦3,000 for Full Access" (homepage hero button, library payment panel heading, and locked lecture screens all use it). Panel has green "Pay ₦3,000 with Paystack" button (Paystack link in new tab) + "Enter Access Code" box. Locked levels show "Locked" badge; unlocked show "Open"; empty levels show "No lectures yet". Direct lecture URLs show a locked screen, no free preview or trial.
- **Post-payment WhatsApp block (on locked screens, under Pay button):** instruction text — receipt to WhatsApp, access code delivered on WhatsApp within 24 hours Insha'Allah — plus "Get My Code on WhatsApp" button linking to a wa.me URL with a pre-written Assalamu Alaikum greeting; the phone number itself is never displayed on the page.
- Exception noted: "no free mixing" in halal certificate wording is unrelated to pricing and stays untouched.

## Decisions, constraints & rationale

- Supabase provisioned — never re-setup/reconnect; new tables via migration.
- Next.js 13: no `Viewport` export (fold into `metadata`); SWC minifier disabled (Terser fallback); Supabase chat/realtime build warnings are harmless.
- Lecture media upload: browser-direct to Supabase Storage, up to ~200 MB; MP4/WebM/MOV, MP3/WAV/OGG/M4A, PDF.
- Admin auth (inline gate on /admin): no redirects, no stored session; sign-in inside dashboard page, credentials verified server-side, re-sent per API call; password via `ADMIN_PASSWORD` env var — never store credentials in memory.
- Lecture deletion is 100% local-only (useState filter + localStorage hidden ids, shared by library and dashboard); no server delete, no network call.
- Paywall: ₦3,000 via Paystack payment link only. No Secret Key, no server payment verification, no checkout rebuild — user explicitly forbade these. All Levels 1–7 are paid; earlier "free Lecture 1" concept removed per user mandate.
- Unlock flow: two access codes accepted (values intentionally not stored in memory); unlock applies to ALL levels 1–7 at once, persisted per-device in localStorage. Access codes are never rendered on the site.
- Lock is client-side only — content fetchable via direct API/link access; flagged to user, acceptable for now.
- Lecture library seeded via SQL migration across 7 levels (each with ayah, hadith, five practical steps, "destroyers of barakah" section), e.g. L1 "Halal Earning is Fard", L5 "Plant Your Waqf", L7 "The Amir is a Shepherd".
- Lectures schema supports ayah, hadith, steps, destroyers columns.
- Merchant submissions default to pending until admin approves; three seeded Islamic finance listings.
- Waqf donations are pledges only; payment handled offline by the nazir.
- Admin blank-page bug fixed: dashboard loads safely even if migrations are missing.
- User prefers no-rebuild changes when possible — type-check-only verification on request, confirm clean build after.
- Pricing copy fix was done as a text-only change without touching payment or unlock logic (no-rebuild constraint honored).

## Open questions & assumptions

- Which access code is canonical? Two currently accepted — user must confirm which to keep.
- Local-only delete is device-scoped; server-side delete may be reinstated — pending user's word.
- Whether ~200 MB browser-direct upload cap suffices, or if a YouTube-embed field should be re-added.
- Funding goal ₦500,000 is a placeholder — confirm actual Waqf target.
- `whatsapp_private` column existence assumed rather than verified.
- Mudarabah matching in scope; completion status unclear.
- Whether admin needs multiple accounts is unresolved.
- Decide if other gated areas (brotherhood?) need locks; renewal rules unresolved.
- Inline credential-per-request admin auth may need hardening before production.
- Supabase Storage bucket quotas/costs for direct media uploads unconfirmed.
- Client-side lock bypass risk — server-side gating deferred.
- Post-payment WhatsApp delivery of access codes is manual on user's side; no automation planned.
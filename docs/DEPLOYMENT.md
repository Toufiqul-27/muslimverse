# Manual deployment — written-history preview

Deploy on Render first (same-origin frontend/API); Vercel is optional, not needed for the initial launch. The app uses SQLite locally and PostgreSQL when DATABASE_URL is provided. Production refuses to start without a database URL. Audio upload/playback and public registration are disabled in the Render configuration. Existing audio code remains for future local development. No AI voice service or payments.

1. Create a Supabase Free project. In Connect choose the session pooler connection string (IPv4 compatible), require SSL, and replace the password placeholder securely. Do not paste this into GitHub or chat. Use a fresh dedicated database: schema creation is automatic; existing local SQLite rows are NOT transferred. Keep the project private: enable RLS on all application tables, and revoke anon/authenticated access (see security SQL below). The backend uses the database connection, not browser keys.
2. On Render use New Blueprint from the GitHub repository; choose the free instance. Enter DATABASE_URL, ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters in the secret fields. Do not enable any paid option. The bootstrap password only creates a new admin; changing it does not reset an existing admin.
3. Verify /api/health returns {"ok":true}. Open the root URL and sign in as admin. Keep registration disabled until email verification, anti-abuse controls and moderation policy are tested. For a private test, temporarily set INVITE_ONLY=0, register a separate reviewer/writer account, then set it back to 1. Do not solicit personal data or launch a public community before review.
4. Verify persistence after restart, reference validation, moderation, and that uploads are refused. Rotate/remove bootstrap password after successful setup; retain recovery access securely.
5. Resend verification/reset are NOT implemented yet; configure a verified sending domain only when implementing those flows. Vercel static hosting with API rewrites can be added once an actual Render URL is available; do not deploy the static frontend alone as if it were functional.

Run in Supabase SQL editor after first startup (before sharing the URL):

```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.users FROM anon, authenticated;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sessions FROM anon, authenticated;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.articles FROM anon, authenticated;
ALTER TABLE public.audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.audit FROM anon, authenticated;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tasks FROM anon, authenticated;
```

Free plans can sleep or pause. Back up the database independently. The four historical examples are not expert-verified. No public launch until security review, email verification/reset, privacy policy and editorial review are complete.

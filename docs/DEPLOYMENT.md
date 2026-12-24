# Deploy MuslimVerse on Render

Render serves the website and API together. The backend opens a direct PostgreSQL connection to Supabase. The local development database is SQLite.

1. Use a dedicated Supabase project. Copy the session pooler connection string from its Connect panel. Configure TLS with full server-certificate verification using the Supabase CA or the system CA that validates your pooler. Store the database URL in Render Environment. Keep credentials and certificate settings out of GitHub.
2. In Render, deploy the repository blueprint with `NODE_ENV=production`, `INVITE_ONLY=1` and `COOKIE_SECURE=1`. Set `ADMIN_EMAIL` and a strong, unique `ADMIN_PASSWORD` for the first startup. Bootstrap creates an admin only for a fresh email. Existing admins change their password in Account. That action revokes all of their sessions.
3. Keep the service on the Render HTTPS URL or set `PUBLIC_ORIGIN` to the canonical HTTPS address after attaching a custom domain. The application validates browser request origins and sets secure, HTTP-only session cookies.
4. Check `/api/health`, `/histories` and `/experiences`. Make a contributor invitation from Admin. Review a test visit with a separate reviewer and publish it with a separate publisher. Verify it as a guest, then withdraw the test submission. Photos are stored in PostgreSQL and remain available with their posts across Render restarts.
5. Ask the owner to sign in, change their password and register their own passkey in Account. Administration and access to the moderation queue through the admin account require a verified second factor. Separate reviewer and publisher roles continue to review public submissions.

## Local settings

Create a local `.env` or set variables in your shell. For local development you can use `NODE_ENV=development`, `HOST=127.0.0.1` and `PORT=3000`. Run `PUBLIC_SIGNUP=1 npm start` to test username signup locally. Store production secrets in the Render Environment settings, including `DATABASE_URL` and any bootstrap admin credentials.

## Public contributor accounts

Production accepts self-service username signup. The email-based path is reserved for invitations. Username accounts receive a single-use recovery code at signup and a new code each time they recover. Password recovery revokes current sessions. Keep the recovery code in a password manager. Set `PUBLIC_SIGNUP=0` in Render to pause new public accounts. Existing accounts can still sign in. Public submissions and photos go through the editorial queue, and site rules are at `/community`.

## Admin passkey

Sign in with the existing admin email and password. In Account, open Admin security, re-enter the current password, and let the browser or device create a passkey. Save the recovery code shown once after enrollment. On future sign-ins, use the passkey after entering the password. If the device is lost, enter the backup code after the passkey prompt becomes available. A successful recovery invalidates the code and all earlier sessions. Register a replacement passkey to receive a new backup code.

The passkey is scoped to the canonical HTTPS hostname. When moving to a custom domain, perform the change with the owner's access available and arrange a working second factor for the new hostname before removing the previous route.

## Optional Render-backed authenticator

When using an authenticator app instead of a passkey, the owner can generate a unique secret on their own device.

```bash
node --input-type=module -e 'import {generateSecret} from "otplib"; process.stdout.write(generateSecret({length:20})+"\n")'
```

Add the base32 secret as a time-based entry in the owner's authenticator app. Name the entry MuslimVerse. Save the same value in the Render secret environment variable `ADMIN_TOTP_SECRET`. Use six digits with a 30-second period. Keep a protected recovery copy with the account owner. Once configured, the admin must use a new authenticator code to sign in. Existing password-only admin sessions expire immediately. Confirm the owner can sign in after changing the environment. Keep the Render account protected because it controls the MFA setting.

The admin session lasts 30 minutes. Creating a contributor invitation and changing a role each require the admin password again. Invitations expire after 48 hours and are tied to a specific email. Deliver an invitation link directly to the intended person, and use Account to change a platform password. Remove the bootstrap `ADMIN_PASSWORD` from Render after the owner has working access. Keep `ADMIN_EMAIL` for the authenticator setting.

## Supabase

Startup enables row-level security on the app tables with access through the backend database role. Keep browser Data API roles without policies on these tables. The app does not use the Supabase Data API. After confirming that any other service on the project also works without the API, its owner can disable it in Supabase. Keep independent database backups and monitor space used by contributor photos.

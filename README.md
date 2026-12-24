# Muslimverse

An early full-stack prototype of a community-supported Islamic history encyclopedia with audio storytelling, references, and editorial review. Bengali-first; public reading is free.

## Editorial workflow

Contributors submit articles or audio with a transcript and references. Reviewers approve submissions, and publishers make approved work visible to readers. Server-side sessions and role checks protect unpublished material.

## Quick start

Requires Node.js 22.13+ (built-in SQLite; experimental warning expected). Run `npm ci` before starting the server.

```powershell
$env:ADMIN_EMAIL = 'admin@example.com'
$env:ADMIN_PASSWORD = 'replace-with-a-unique-long-password'
$env:PUBLIC_SIGNUP = '1'
npm start
```

Open http://127.0.0.1:3000. Open `/join` to create a username account for contributing travel diaries. Use the admin account to review and publish contributions. Admin credentials are only used to bootstrap a new account; changing the environment does not change an existing password. Never commit secrets.

On Linux/macOS use `ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='your-unique-password' npm start`. `npm test` runs an integration test against a temporary SQLite database.

## Implemented

- Responsive public encyclopedia, search, timeline, bookmarks (browser-local), audio library and four sample articles with synthetic MP3 narration and suggested references.
- Account registration/login, scrypt password hashes, server-side sessions, server-side role checks.
- Persistent community task claiming, written-only, audio-only or combined submissions with references; audio requires transcript and MP3 upload (10 MB maximum); optional narration link to a published community article, approval/publishing, published article visibility, protected unpublished media.
- Admin user role controls and audit trail; moderator can inspect queue; reviewer approves, publisher publishes. Admin cannot review own work.
- Signed-in contributors can submit written personal experiences from **অভিজ্ঞতা** using a chosen display name or leaving it blank. Publication requires consent. Reviewers can request changes with feedback, and authors can revise and resubmit. Published experiences have shareable URLs under `/experiences`.
- Donation sandbox (no money collected).

## Hosted release

The hosted site serves public reading and username registration. Contributions go through the editorial queue. The account owner sets a passkey or authenticator before performing admin operations. Payments and audio submissions are outside the hosted release.

SQLite is used for local development. The hosted service uses PostgreSQL. See [deployment](docs/DEPLOYMENT.md) for environment settings, contributor recovery and admin access.

## Contributing

Open an issue describing the historical source or technical improvement. Submit original work and audio you have permission to share; include bibliographic evidence and disclose uncertainty. Do not upload personal data, copyrighted books, or unlicensed recordings. Code and content licenses are pending owner approval; no blanket license is granted yet.

## Environment settings

Keep development settings in a local ignored `.env` file or your shell. Add production credentials in Render’s Environment settings. See the [deployment guide](docs/DEPLOYMENT.md).

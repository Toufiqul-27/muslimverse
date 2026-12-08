# TARIKHPEDIA | Software Requirements Specification
Version 1.0 · Proposed baseline · 7 December 2026

## 1. Purpose and system boundary
A Bengali-first web platform for reading, contributing to, reviewing and publishing Islamic history. This SRS defines testable MVP behavior; future capabilities are explicitly deferred. The web application, API, database, file storage and background jobs are within scope. Payment providers, email delivery and hosting are external dependencies.

## 2. Users and authorization
| Role | Permission scope |
|---|---|
| Guest | Read published content, search, view public sources and transparency; submit rate-limited reports |
| Member | Guest rights plus bookmarks, own profile, small edit/source proposals, task participation |
| Writer | Member rights plus full article drafts and submission |
| Moderator | Triage submissions/reports, request revisions, assign tasks, restrict abuse |
| Reviewer | Assess historical claims and sources; approve or reject assigned revisions |
| Editorial publisher | Publish approved revisions, resolve escalated cases, retract with reason |
| Finance custodian | Restricted transaction/reconciliation and aggregate report access |
| Super admin | Manage permissions, taxonomy and configuration; no automatic editorial or finance bypass |

Roles are additive, with separation-of-duty checks even for users holding multiple roles. Translator/narrator are contributor specialties, not security roles. Donor and premium status are entitlements, not privileged roles. Staff MFA required. Private contributor information is not publicly exposed.

## 3. Functional requirements
M = MVP mandatory; G = gated capability (live activation contingent on readiness); L = later.
| ID | Priority | Requirement and acceptance condition |
|---|---|---|
| FR-01 | M | Guests can browse paginated published articles, categories and related content without login; drafts return no public content. |
| FR-02 | M | Search titles, aliases and article text in Bengali and English; return only published results with category filters and pagination. |
| FR-03 | M | Article page displays title, summary, body, historical date/date range, calendar, citations, author credits, reviewed date, revision and correction link. |
| FR-04 | M | Members register, verify email, sign in/out, reset password and revoke sessions; disabled users cannot submit. |
| FR-05 | M | Members save/remove private bookmarks and manage their own profile visibility. |
| FR-06 | M | Members propose corrections or references linked to an article revision; submission stores proposed change, rationale and sources. |
| FR-07 | M | Approved writers create/edit private drafts, preview and submit; required source metadata and originality declaration are validated. |
| FR-08 | M | Store immutable submitted revisions; reviewer sees diff against base version; stale revisions require rebase or explicit conflict resolution. |
| FR-09 | M | Moderator triages, assigns reviewers and requests revisions with recorded reasons; cannot silently alter author submissions. |
| FR-10 | M | Reviewer records source assessment and decision; self-review prohibited server-side; sensitive/disputed content requires second independent review. |
| FR-11 | M | Publisher atomically publishes eligible approved revision; old public revision remains live until replacement; public history shows change summary. |
| FR-12 | M | Authorized publisher retracts or restores through a new audited decision; retraction displays explanation when safe. |
| FR-13 | M | Report inaccuracies, copyright concerns and abuse; reporters receive reference ID; moderator can resolve/escalate with reason. |
| FR-14 | M | Task center supports open, claimed, submitted, completed and reopened tasks; one active claimant per exclusive task; expired claims may be released. |
| FR-15 | M | Contributor dashboard shows submissions, review feedback and accepted credits; public profile is opt-in and points, if shown, are quality-weighted. |
| FR-16 | M | In-app/email notifications for review, revision and task status; preferences and unsubscribe for nonessential messages. |
| FR-17 | M | Admin manages roles, writer applications, categories, tags and account restrictions; all changes are audited. |
| FR-18 | M | Media uploads allow approved image types, enforce size limits, strip unsafe metadata, require attribution/license and use private storage until publication. |
| FR-19 | M | Timeline filters dated published events; uncertain dates explicitly labeled; date precision and original calendar retained. |
| FR-20 | M | Public transparency page displays approved aggregate receipts, expenditures, reporting period and correction notes; no donor personal data. |
| FR-21 | G | Donation checkout uses provider-hosted flow, amount/currency validation, optional anonymity and clear fund purpose; sandbox only until approved. |
| FR-22 | G | Server verifies signed provider events and amount/currency/order match; duplicate events never duplicate ledger credit; receipts only after verified settlement. |
| FR-23 | G | Finance reconciles settlements, refunds and fees; immutable ledger adjustments and dual approval for sensitive changes; monthly aggregate publication. |
| FR-24 | M | Staff audit logs record actor, action, target, time and safe metadata; sensitive credentials/payment data never logged. |
| FR-25 | M | Legal/privacy/copyright/editorial policies and account data request workflow accessible; moderation supports takedown and appeal. |
| FR-26 | L | Translation linkage, atlas, audio, course enrollment, licensed shop, institutional access and AI assistant are separately specified before implementation. |

## 4. Workflows and invariants
Article: DRAFT → SUBMITTED → TRIAGED → IN_REVIEW → APPROVED → PUBLISHED. IN_REVIEW may transition to CHANGES_REQUESTED or REJECTED. Changes create a new revision and reset approvals. APPROVED may be returned to review. PUBLISHED may be SUPERSEDED or RETRACTED. Each transition checks server-side permissions and records actor/reason. Publication is blocked for missing references, stale review, unresolved required second review or self-review. A moderator can flag urgent legal/privacy concerns for authorized temporary unpublication and editorial escalation.

Contribution: PROPOSED → TRIAGED → IN_REVIEW → ACCEPTED / CHANGES_REQUESTED / DECLINED. Accepted changes create a reviewed article revision; credit is finalized on publication. No direct public edits. Concurrent submissions use base revision IDs and optimistic locking.

Donation: CREATED → PENDING → VERIFIED_SETTLED / FAILED / EXPIRED; verified refunds or chargebacks create compensating ledger entries, not edits. Browser redirects are never proof of settlement. Recurring support is enabled only if the provider and legal structure support it, with cancellation and explicit consent.

## 5. Information model
| Entity | Main fields / relations |
|---|---|
| User, Role, UserRole | UUID, email, status, password hash or auth identity; unique role assignment |
| Profile | User FK, display name, specialties, visibility preferences |
| Article | UUID, slug, category FK, current published revision FK, lifecycle status |
| ArticleRevision | Article FK, base revision FK, author FK, title, summary, sanitized content, language, created time, immutable submitted snapshot |
| Source, RevisionCitation | Bibliographic metadata, URL/identifier, edition, page, access date, claim anchor, source type |
| Category, Tag, ArticleTag | Taxonomy and many-to-many associations |
| HistoricalEvent | Title, earliest/latest date, precision, calendar, location label, article FK, evidence |
| HistoricalPerson, Place | Names/aliases, date bounds, coordinates if verified, linked articles (expand later) |
| Contribution, Review | Base revision, proposed patch, author, reviewer, decision, rationale, timestamps |
| Task, TaskClaim | Scope, difficulty, due/expiry, state, assignee, contribution FK |
| Bookmark, Report, Notification | Owner/target, timestamps, status and preferences |
| MediaAsset | Storage key, MIME, size, attribution, license, publication state |
| Donation, PaymentEvent | Internal order, provider reference, amount in minor units, currency, event ID, status |
| LedgerEntry, FinancialReport | Immutable entry, fund, amount, reconciliation reference, reporting period, approval |
| AuditEvent | Actor, action, object, timestamp, redacted metadata |

Use UUIDs, foreign keys, unique slugs/provider event IDs, UTC timestamps, transactional publication and soft deletion where retention is required. Store financial values as integer minor units, not floating-point. Historical uncertainty must not be converted into false exact dates.

## 6. API contract (REST /api/v1)
| Method and path | Access / behavior |
|---|---|
| GET /articles, /articles/{slug}, /search | Public; published-only; pagination |
| GET /categories, /events | Public published taxonomy/timeline |
| POST /auth/register, /auth/login, /auth/logout | Auth flow; rate limited |
| GET/PATCH /me | Authenticated; own profile |
| POST /articles | Writer; draft creation |
| PATCH /articles/{id}/draft | Owner; optimistic version check |
| POST /revisions/{id}/submit | Owner; validate submission |
| POST /articles/{id}/contributions | Member; base revision + proposal |
| GET /review-queue | Assigned staff; filtered |
| POST /revisions/{id}/reviews | Reviewer; decision and rationale |
| POST /revisions/{id}/publish | Publisher; transaction and eligibility gate |
| POST /reports | Public or member; rate limited |
| GET /tasks; POST /tasks/{id}/claim | Public list; member claim |
| PUT/DELETE /me/bookmarks/{id} | Member; idempotent |
| POST /donations/checkout | Gated; server creates provider order |
| POST /payments/webhook | Gated; signature verified; idempotent |
| GET /transparency | Public approved aggregates |
| PATCH /admin/users/{id}/roles | Admin; MFA and audit |

JSON responses, standard HTTP status codes (400 validation, 401 unauthenticated, 403 unauthorized, 404 inaccessible, 409 conflict, 429 throttled). Structured errors include code, safe message and request ID. OpenAPI schema generated and tested; no secrets in URLs. Pagination limits and upload limits enforced on server.

## 7. Architecture and technical baseline
Next.js + TypeScript frontend; NestJS modular REST backend; PostgreSQL + Prisma; S3-compatible object storage; transactional email provider; Docker-based local development and CI. Start with a modular monolith: Identity, Content, Editorial, Community, Finance, Notifications and Administration. Use PostgreSQL normalized Bengali Unicode text, title/alias matching and trigram search initially; benchmark Bengali relevance before adopting a separate search engine. Use durable database job/outbox for emails and event processing; introduce Redis/queue only when load warrants it. Deployment provider selected after cost/data-residency review. Separate dev/staging/production, secrets and databases. Hosted checkout keeps card details outside application.

## 8. Nonfunctional requirements and acceptance tests
| ID | Target / verification |
|---|---|
| NFR-01 | Public page p75 LCP ≤2.5s on representative mobile test profile; measure under pilot conditions. |
| NFR-02 | Read API p95 ≤500ms with 50 concurrent simulated users and 1,000 seeded articles; document environment. |
| NFR-03 | Proposed availability 99.5% monthly after launch, measured by uptime monitoring; report maintenance transparently. |
| NFR-04 | Staff MFA; secure HttpOnly/SameSite cookies, CSRF protection for cookie sessions, password hashing with Argon2id or managed equivalent, TLS, session rotation. |
| NFR-05 | Server-side RBAC/object checks; test every privileged endpoint for denied access and cross-user access. |
| NFR-06 | Sanitize rich text, parameterized queries, rate limits, restrictive CSP, upload type/size validation and malware scanning before public release. |
| NFR-07 | Daily encrypted backups; proposed RPO 24h/RTO 8h; demonstrate restoration in staging. |
| NFR-08 | Target WCAG 2.2 AA; keyboard navigation, labels, contrast, screen reader and 360px mobile tests; validate before claiming compliance. |
| NFR-09 | Support Unicode Bengali, English and future RTL; locale-aware display, original historical dates retained. |
| NFR-10 | Data minimization; opt-in public identity; documented retention/deletion; payment and staff logs restricted; no tracking-based ads. |
| NFR-11 | CI lint, typecheck, unit, integration and end-to-end tests; migration rollback/restore plan; zero unresolved critical vulnerabilities at release. |
| NFR-12 | Monitoring for errors, review queue, storage, uptime and failed payment events; alerts without exposing private data. |

## 9. Editorial, licensing and privacy rules
Citations must identify the specific claim or paragraph, author, work, edition/page or stable URL as applicable. Prefer primary sources plus credible scholarship; disclose disputed interpretations, uncertainty and source limitations. No unsourced AI publication, copied copyrighted books, sectarian harassment or donor-directed findings. Document correction and appeal history. Proposed code license AGPL-3.0 and original content CC BY-SA 4.0; confirm compatibility, contributor terms and third-party rights before launch. Third-party media/source extracts retain their own rights. Do not assume a publicly accessible work is freely reusable.

## 10. Release test matrix
| Test | Expected result |
|---|---|
| T01 (FR-01/02) | Guest searches and reads approved article; draft inaccessible |
| T02 (FR-04/17) | Unverified/disabled user cannot submit; member cannot grant staff role |
| T03 (FR-06–12) | Proposal submitted, independently reviewed, published; old revision retained |
| T04 (FR-08/10) | Stale revision and self-review rejected; changed revision invalidates approvals |
| T05 (FR-13–16) | Report/task lifecycle and accepted contributor credit work |
| T06 (FR-18) | Disallowed upload rejected; unpublished asset inaccessible |
| T07 (FR-21–23) | Sandbox forged event rejected, duplicate event credited once, refund reconciled |
| T08 (FR-20/24/25) | Public aggregates expose no personal data; admin action audited |
| T09 (NFR-01–12) | Performance, access control, restore, accessibility and security gates recorded |

## 11. Assumptions and open decisions
Domain/trademark availability, actual provider pricing, organizational legal status, payment eligibility, tax and fundraising obligations are unverified. Live payment activation requires appropriate adult/authorized organizational oversight, legal review and provider onboarding. Actual reviewer availability, source policy details, hosting region and retention schedules must be finalized before beta. This is a design baseline, not an implemented or certified system.

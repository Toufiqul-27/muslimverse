# TARIKHPEDIA | Product Requirements Document
Version 1.0 · Proposed baseline · 7 December 2026

## 1. Product thesis
Muslimverse is a free, Bengali-first Islamic history encyclopedia with a reviewed community contribution system. Its promise is not to settle every historical disagreement, but to make evidence, context, uncertainty and corrections visible. Build the smallest useful reader-to-contributor loop first; expand educational services only when demand and editorial capacity are proven.

## 2. Target audiences and jobs to be done
| Persona | Need / desired outcome |
|---|---|
| Curious reader | Quickly understand a person, event, era or place with credible sources |
| Student / teacher | Find citable, understandable learning material and related events |
| History enthusiast | Correct errors and add sources without writing a whole article |
| Writer / researcher | Publish credible work, receive feedback and retain attribution |
| Reviewer | Evaluate clear changes and citations without excessive workload |
| Supporter | Understand how voluntary support funds the mission |

Initial discovery: interview at least 20 people across audiences; test five core journeys with a clickable prototype; document unmet needs, trust concerns, preferred languages and willingness to pay. No claim of established market demand.

## 3. Product principles
Free core knowledge; evidence before publication; respectful multi-perspective treatment of disputed history; accessible mobile experience; clear attribution; private-by-default contributor identity; no manipulative engagement; financial transparency and editorial independence. Code and original content licensing are separate. Donor influence cannot buy historical conclusions or review priority.

## 4. Product navigation and screens
| Area | MVP screens |
|---|---|
| Public | Home, Explore, Categories, Search, Article, Timeline, About, Editorial policy, Transparency, Report, Contribute |
| Member | Sign in/register, profile, bookmarks, contribution history, task details, notifications |
| Writer | Dashboard, draft editor, source editor, preview, revision history, submission feedback |
| Moderator | Queue, task management, reports, writer applications, escalation |
| Reviewer/publisher | Diff, citations checklist, review decision, publishing and retraction queue |
| Admin | Users/roles, taxonomy, content status, audit, system configuration |
| Finance | Sandbox donation records, settlement/reconciliation, aggregate report draft and approval |

Home priorities: prominent search, featured reviewed articles, chronological browse, categories, contribution invitation and transparency link. Article pages: reading mode, citation anchors, related content, revision/author credits and correction action. No forced registration for reading.

## 5. Key journeys and acceptance criteria
| Epic | User story and definition of done | SRS |
|---|---|---|
| P01 Discover | As a guest, find a Bengali article by title/alias, filter and open it without signing in; references are visible. | FR-01–03,19 |
| P02 Small contribution | As a member, suggest a correction or source with rationale and track status; published text remains unchanged pending review. | FR-04–06,08,15 |
| P03 Write | As an approved writer, save draft, add citations and submit; receive useful revision feedback. | FR-07–10,16 |
| P04 Trust | As a reviewer, see a diff and cited claims; approve only eligible work; publisher records a new public version. | FR-08–12 |
| P05 Community | As a contributor, find a small task, claim it and receive credit when the accepted change is published. | FR-14–16 |
| P06 Report | As a reader, report an error or rights issue and receive a tracking reference. | FR-13,25 |
| P07 Govern | As staff, manage roles and moderation with least privilege and audit records. | FR-17,18,24 |
| P08 Support | As a supporter, see transparent fund use; sandbox payment journey works, real checkout appears only after readiness gate. | FR-20–23 |

## 6. Prioritized roadmap
| Priority | Features |
|---|---|
| Must (MVP) | Public encyclopedia, search, references, timeline basics, membership, contribution center, author drafts, version/review workflow, moderation, admin, transparency, audit, payment sandbox |
| Should (after beta) | Bengali/English translation workflow, better search relevance, newsletter, optional contributor recognition, verified event/person pages |
| Could (validated growth) | Historical atlas with sourced boundary uncertainty, licensed audio, course quizzes, research sponsorship, institutional tools |
| Not now | Native apps, open social feed, public direct messaging, ad network, paid core history, generative AI auto-publishing, complex microservices |

## 7. Continuous contribution engine
Discovery → identify gap → choose small task → submit evidence → receive timely review → accepted change and attribution → choose next task voluntarily. Start with a weekly curated backlog: missing citations, copyediting, short biographies, translation and event/date verification. Use beginner templates and examples. Give reviewers capacity-based queues and allow contributors to release tasks. Recognize accuracy, not submission volume. Public profiles and activity summaries are opt-in; no compulsory streaks or pressure. Do not pay for unverified submissions. Research honoraria require written scope, independent acceptance and funding approval.

## 8. Editorial operations
Article template: title, scope, summary, context, chronology, evidence-backed narrative, disputed interpretations, references and review metadata. Sources evaluated for provenance, relevance, bias and corroboration. Separate religious tradition from modern historical scholarship where appropriate. Qualified reviewer required; second review for disputed high-impact claims. No copied copyrighted chapters, unsupported claims or glorification of harm. Publish corrections and clear appeals. Maintain a seed backlog across early Islamic history, caliphates, regional history including Bengal, intellectual history, heritage and culture.

## 9. Sustainability and revenue
Keep all essential historical articles and citations free. Phase 1: voluntary support and transparent operational funding, real receipts only after compliance gate. Phase 2: test paid instructor-led courses and original/licensed educational products via interviews and small pilots. Phase 3: institutional licensing for teaching tools and carefully vetted sponsorship, clearly disclosed. Do not sell personal data or editorial influence. Keep restricted donations separate from commercial income; publish aggregate expenditure and fund use. No assumption that donations are tax deductible or that a charity/foundation legally exists.

Proposed funding test: monthly pilot operating budget BDT 8,500–25,000 (excluding founder labor and several overheads). At BDT 100 net unrestricted support per supporter, 85–250 active supporters would cover that illustrative budget; actual fees, restrictions and taxes change the calculation. Measure actual willingness to support before setting paid prices. If the user base is small, reduce costs rather than compromising review quality.

## 10. Metrics and learning plan
| Metric | Definition / proposed pilot target |
|---|---|
| North star | Monthly unique readers who complete a meaningful verified-content session (e.g., read at least 50% and open a source or related article); validate instrumentation without invasive tracking |
| Content quality | 100% published articles with documented sources and completed review; sample claim accuracy audit |
| Seed coverage | 30 approved articles in five or more categories |
| Activation | First approved contribution / newly contributing members; establish baseline |
| Contributor retention | Contributors with an accepted contribution in consecutive 30-day periods; establish baseline, not a compulsory target |
| Contribution throughput | 20 accepted community contributions within 60 days of pilot launch |
| Review latency | Median first response ≤7 days; pause intake if backlog exceeds capacity |
| Trust | Correction resolution time, source audit pass rate, reader feedback |
| Sustainability | Unrestricted net income / operating expenses, monthly reconciliation and transparent reporting |

Collect privacy-preserving aggregate metrics. Avoid optimizing pageviews, donations or leaderboard rank at the expense of factual quality.

## 11. Go-to-market and rollout
Weeks 1–2: interviews, name/license checks, reviewer recruitment and prototype. Weeks 3–8: build reader and editorial workflows. Weeks 9–12: closed beta with seed content and donation sandbox. After beta: public launch only after security, editorial and recovery gates. Recruit history clubs, teachers, independent scholars and volunteer translators through direct, respectful outreach; repurpose original reviewed content into short educational posts with article links. Pilot courses only after demand validation. Bengali first, English next after editorial capacity exists.

## 12. Launch gates and unresolved decisions
Launch requires all Must epics accepted, 30 reviewed seed articles, at least two independent qualified reviewers, privacy/editorial/copyright policies, tested restore and no unresolved critical vulnerabilities. Live payments additionally require organizational and local legal eligibility, provider approval, sandbox settlement/refund/reconciliation verification and finance oversight. The proposed name, team, cost estimates, licensing, timeline and monetization model require owner validation. This PRD is not evidence of market research, fundraising approval or software completion.

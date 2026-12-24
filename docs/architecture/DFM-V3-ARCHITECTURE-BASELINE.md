# DFM Website Architecture Specification v3.0

**Document:** DFM-WAS-001  
**Status:** Proposed architecture baseline — implementation verification required  
**Approval authority:** Project Owner  
**Repository:** Digital-Franchise-Manager/Website  
**Architecture decisions:** ADR-001 through ADR-008 in the source specification  
**Operating budget:** $0 AUD, excluding authorised registration/renewal of the two approved domains only

> This is the canonical engineering interpretation of the Project Owner's DFM-WAS-001 PDF (22 December 2026). It describes the target architecture. A route, component, schema, migration, integration or workflow is not considered implemented until verified in the live repository and target environment.

## 1. Architectural objective

Provide one mobile-first DFM ecosystem shell for franchise business simulation, stadium management, Digital Rugby League, global utilities and account security. Enforce strict domain ownership, independent competition engines, isolated financial contexts, central server-side RBAC and historical preservation.

## 2. Master ecosystem — eight areas

| # | Area | Canonical route | Responsibility |
|---:|---|---|---|
| 1 | DFM Overview | `/` | Landing hub, ecosystem entry and preview status |
| 2 | Franchise HQ | `/hq/*` | Protected business, commercial, treasury, workforce and HQ administration |
| 3 | Stadium Management | `/stadium/*` | Eight venue, field, grandstand, amenity and matchday modules |
| 4 | DRL Classic Cup | `/drl/classic/*` | Independent 21-player salary-cap competition (13+4+4), with Classic Bank |
| 5 | DRL Draft Premiership | `/drl/draft/*` | Independent 17-player allocation competition (13+4), without pricing or Bank |
| 6 | Global Platform Utilities | `/notifications`, `/inbox`, `/help`, `/activity`, `/search`, `/settings`, `/audit`, `/reports` | Cross-workspace utilities, always RBAC-filtered |
| 7 | Account & Security | `/account/*` | Authentication, email confirmation, TOTP MFA, private profile and sessions |
| 8 | Future Multi-Sport Slot | `/sports/*` | Reserved namespace; must preserve five-slot mobile navigation |

## 3. Platform shell and navigation

- Mobile: five-slot bottom navigation — Overview, HQ, Stadium, DRL and Account — with Android/iOS safe-area support.
- Desktop: persistent left rail, collapsible workspace sub-navigation and sticky contextual header.
- Context preservation: retain query filters, scroll position, panel state and breadcrumbs during drill-down.
- Financial-domain changes reset financial-context breadcrumbs.
- System/legal routes: `/403`, `/404`, `/maintenance`, `/terms`, `/privacy`, `/help`.
- Route guards are UX controls only; APIs and database policies must independently enforce authorisation.
- Deep links must resolve after browser refresh. Navigation must support browser Back/Forward.

## 4. Franchise HQ — 19 sub-modules

All modules belong under `/hq/*`. The route list is a target contract; a placeholder or preview does not count as a completed module.

| # | Module | Canonical route | Scope |
|---:|---|---|---|
| 1 | Executive Dashboard | `/hq` | Confirmed, forecast and pending KPIs; attention queue |
| 2 | Identity & Onboarding | `/hq/identity` | Registration, profile linkage and onboarding |
| 3 | Governance & Compliance | `/hq/governance` | Policies, compliance logs and franchise regulations |
| 4 | Rank Progression | `/hq/progression` | Seven-rank gates; National 15k+ and Elite 25k+ confirmed thresholds |
| 5 | Memberships | `/hq/memberships` | Annual Bronze/Silver/Gold membership; published pricing and weekly memo rules require finance approval |
| 6 | Commercial Operations | `/hq/commercial` | Ticket pricing, corporate hospitality, F&B, sponsors and merchandise |
| 7 | Treasury & Ledger | `/hq/treasury` | Eight accounts, immutable ledger and weekly close |
| 8 | Approvals Queue | `/hq/treasury/approvals/:id` | Audited approve/reject workflow and reserve preview |
| 9 | Financial Reporting | `/hq/financial-reporting` | Revenue, expenses, budgets, forecasts and P&L |
| 10 | Unified Workforce | `/hq/workforce` | One Workforce domain with Directory, Recruitment, Contracts, Payroll, Rosters and Department Roles sub-routes |
| 11 | Asset Management | `/hq/assets`, `/hq/assets/:id` | Ownership, depreciation, condition and maintenance |
| 12 | Properties Portfolio | `/hq/properties/:id` | Pub, motel, HQ, leagues club and hotel paths |
| 13 | Procurement | `/hq/procurement` | Purchasing, suppliers and purchase orders |
| 14 | Document Management | `/hq/documents` | Contracts, reports and official archived records |
| 15 | Departments | `/hq/departments` | Eight departments and delegated leadership scope |
| 16 | Construction & Projects | `/hq/construction/:projectId` | Nine-stage build tracker, weekly ticks and concurrency |
| 17 | Competition Gateway | `/hq/competitions` | Read-only DRL summaries and outbound links |
| 18 | System Administration | `/hq/administration` | HQ-integrated settings, roles, integrations and health |
| 19 | Executive Strategy | `/hq/strategy` | Multi-season capital planning and rank readiness |

### 4.1 Unified Workforce — ADR-002

Workforce is one authoritative domain and one route family: `/hq/workforce`. Its six functional sub-routes are:
- Directory
- Recruitment
- Contracts
- Payroll
- Rosters
- Department Roles

Do not create a second HR/staff master domain for Stadium Management. Stadium Staff is an assignment/operational view linked to Workforce; staff identity and employment records remain owned by Workforce. Prevent duplicate staff tables and duplicate personnel identities. Payroll interfaces and records do not imply payment execution.

### 4.2 HQ-integrated System Administration — ADR-003

Administration is scoped under `/hq/administration`; it is not a separate public application or a route-level bypass. Access must be partitioned between:
- Franchise Owner — ultimate franchise authority.
- Executive / Club President — delegated franchise operations.
- Franchise Admin — franchise-level settings and roles.
- DFM Platform Admin — global platform configuration.
- DFM Security Admin — MFA, RLS, security audits and incident controls.

Every privileged API/RPC must enforce role and scope server-side. The Franchise Owner's authority over their franchise does not grant global DFM platform administration. Platform administration does not silently grant access to private franchise or personnel data. Require explicit 403 negative tests across these role boundaries.

## 5. Stadium Management — eight modules

| # | Module | Route | Scope |
|---:|---|---|---|
| 1 | Overview | `/stadium` | Verified capacity, matchday operations and condition status |
| 2 | Stadium Finances | `/stadium/finances` | Isolated venue operating expenditure and ledger |
| 3 | Playing Field | `/stadium/playing-field` | Geometry, turf, DFM NRL standard, drainage and compliance |
| 4 | Grandstand | `/stadium/grandstand` | Construction, seating capacity, accessibility and condition |
| 5 | Amenities | `/stadium/amenities` | F&B outlets, public amenities, accessible viewing and first aid |
| 6 | Facilities | `/stadium/facilities` | Medical/emergency, security, parking/vehicle capacity, teams, media and administration |
| 7 | Assets | `/stadium/assets/:assetId` | Asset register, specifications, maintenance, inspections and documents |
| 8 | Staff | `/stadium/staff` | Venue/matchday personnel assignments linked to Workforce |

Stadium capacity must be evidence-backed. Do not infer safe occupancy from seating counts alone; structural, accessible viewing, circulation, emergency and venue approvals are separate evidence requirements.

## 6. Digital Rugby League

### 6.1 Shared DRL infrastructure — read-only to competitions

- `/drl` — DRL hub.
- `/drl/shared/players/:playerId` — canonical player profile.
- `/drl/shared/matches/:matchId` — match information.
- `/drl/awards` — player/coach rankings, Team of the Week and Franchise Points Ledger.

Expose explicit Live/Provisional versus Final/Verified score states. Shared fixtures, player identity and scoring are read-only inputs to the competition contexts. Source ingestion is server-side and must retain provenance, freshness and correction history.

### 6.2 Classic Cup — independent

Namespace: `/drl/classic/*`.

- Salary-cap competition with 21-player roster: 13 + 4 + 4.
- Marketplace and player pricing.
- Classic Bank.
- Trades, leagues, head-to-head, finals, lockout and captaincy.
- Mode-scoped commissioner panel.

### 6.3 Draft Premiership — independent

Namespace: `/drl/draft/*`.

- Allocation competition with 17-player roster: 13 + 4.
- Draft Room, draft order and picks.
- Waivers and free agents.
- Trades, leagues, head-to-head, finals and mode-scoped commissioner panel.
- No player pricing and no Bank.

Do not share competition persistence, roster ownership, league governance, trade state, commissioner permissions or financial records across Classic and Draft. Shared player/match/stat primitives remain read-only. Keep independent CI suites and cross-mode leakage tests.

## 7. Global platform utilities — eight routes

| Route | Responsibility |
|---|---|
| `/notifications` | Central alerts and badges |
| `/inbox` | Internal communications |
| `/help` | Support and documentation |
| `/activity` | RBAC-filtered user action history |
| `/search` | Authorised cross-workspace search |
| `/settings` | Personal and franchise configuration |
| `/audit` | Security, financial and admin audit centre |
| `/reports` | Franchise and operational reports hub |

Search, notifications, activity and reports must enforce the same server-side scope policy as the source resource. They must not become alternate paths around RLS or role checks.

## 8. Hybrid backend architecture — ADR-001

### 8.1 Data and authentication
Supabase PostgreSQL, RLS and Supabase Auth. Require email confirmation and TOTP MFA. Posted ledger records and audit events are append-only.

### 8.2 Edge and serverless compute
Use Cloudflare Workers and/or Supabase Edge Functions for server-side validation, idempotency verification, scheduled weekly-close ticks and read-only Gateway caching. Select execution location per responsibility; do not duplicate business rules in two runtimes.

### 8.3 Zero browser secrets
Service-role keys and provider credentials are server-only. Browser clients use publishable credentials and scoped authenticated contracts/RLS. No privileged key may be embedded in frontend bundles, source maps, logs or public environment variables.

### 8.4 Domain engine isolation
Separate transaction and rules services for:
- Franchise HQ
- Stadium Operations
- DRL Classic
- DRL Draft

No cross-engine imports for financial or competition mutations. Shared packages contain only explicitly shared, mode-neutral primitives and versioned contracts.

### 8.5 Shared API contracts
`packages/contracts/` owns versioned TypeScript/JSON schemas for request/response payloads, error envelopes and Gateway freshness TTLs. Validate at trust boundaries; reject unknown or invalid inputs safely.

## 9. Central data ownership

| Entity group | Authoritative owner | Write path | External access |
|---|---|---|---|
| Franchise ledger and reserves | HQ Finance | Idempotent server RPC | Read-only reports |
| Workforce and payroll | HQ Unified Workforce | HR RPC + approval | Venue roster assignment/read projection |
| Stadium assets and capacity | Stadium Management | Stadium Operations RPC | Safe-capacity read projection |
| Classic rosters and Bank | DRL Classic Engine | Classic service only | Gateway GET only |
| Draft rosters and waivers | DRL Draft Engine | Draft service only | Gateway GET only |
| Shared fixtures and scoring | DRL Shared Feed | Ingestion worker only | Read-only |
| Auth, MFA and private profile | Platform Security | Supabase Auth/RLS | No public leak |

Each data group needs a documented owner, data classification, retention, access matrix, DTO and audit policy.

## 10. Four strictly isolated financial contexts — ADR-004

| Context | Meaning | Boundary |
|---|---|---|
| HQ Treasury | Real franchise commercial ledger, reserves and unearned-revenue memo | HQ Finance only |
| Stadium Finances | Real venue operating expenditure and upkeep | Stadium Operations only |
| Classic Bank | Fantasy salary-cap balance | Classic engine only |
| Draft Allocation | Player allocation with no Bank and no pricing | Draft engine only |

No cross-context transfers, foreign keys, shared balances or generic wallet service. UI must display an unmistakable context indicator on financial screens. Financial-domain switching resets contextual breadcrumbs. Do not treat the Draft allocation state as a monetary balance.

## 11. Global permission architecture

One central server-side RBAC policy governs routes, APIs, search, notifications and audit/report views. Supported role families:
- Owner
- Club President / Executive
- Department Director
- Department Manager
- Employee
- Franchise Admin
- DFM Platform Admin
- DFM Security Admin
- League Commissioner (competition-mode scoped)
- Read-Only Gateway
- System Worker

RBAC must be combined with resource ownership and franchise/competition scope. Deny by default. Test each role's permitted and prohibited operations. UI hiding is not authorisation.

## 12. Ten mandatory technical standards

1. Central server-enforced RBAC across all layers.
2. Consistent navigation shell, breadcrumbs and domain-reset rules.
3. Shared UI component library for KPIs, tables, pills and mobile cards.
4. Central notification infrastructure feeding `/notifications` and badges.
5. Immutable append-only financial ledger with idempotency keys.
6. Independent HQ, Stadium, Classic Bank and Draft financial contexts.
7. Strict Classic (13+4+4) versus Draft (13+4) engine separation.
8. Mobile-first responsive design with safe areas and tables collapsing to cards.
9. Immutable audit logging on every state transition.
10. Consistent Loading, Empty, Error and Permission-Denied (403) states.

## 13. Observability

Use structured JSON logs, request correlation IDs, weekly-close execution hashes, Gateway snapshot freshness metadata (`fetched_at` and `freshness_ttl`), error-rate tracking and graceful stale-data banners. Never log secrets, MFA codes, raw session tokens or unnecessary personal data. Observability tooling must remain inside the approved free-cost envelope.

## 14. Security and historical preservation

Protected-route sequence:
1. Valid session.
2. Email confirmed.
3. TOTP MFA assurance (no SMS).
4. Private profile gate (first name, last name and four-digit AU postcode, subject to approved privacy/retention policy).
5. Destination-specific server-side authorisation.

Posted financial ledger entries and audit logs are append-only. Corrections use linked reversing/adjustment entries that preserve the original event, actor, reason and timestamp. Apply UPDATE/DELETE denial to posted records through database permissions, triggers or equivalent controls and verify with negative tests.

## 15. Five-phase delivery roadmap

| Phase | Deliverables | Exit gate |
|---|---|---|
| 1 — Foundation | Auth/TOTP MFA, profile, RBAC, navigation shell, UI library and audit schema | Four-step auth gate and $0 budget verified |
| 2 — Franchise HQ | All 19 HQ modules including Unified Workforce and HQ Administration | Ledger invariants and QA tests pass |
| 3 — DRL Modes | Separate Classic (13+4+4 + Bank) and Draft (13+4, no Bank) | Zero cross-mode writes and no shared Bank |
| 4 — Stadium | Eight Stadium modules, isolated finance and capacity engine | Safe-capacity cap feeds events |
| 5 — Integration | Eight global utilities, Gateway wiring and cross-module read links | RBAC-filtered search/audit pass |

Engineering discovery, test harnesses and documentation may proceed in parallel, but phase exit gates must not be bypassed.

## 16. Development constraints

- $0 AUD operating and development budget, with only the two authorised domain registration/renewal exceptions.
- Samsung Galaxy Note20 Ultra 5G running Android 13 is the primary development and QA device. Workflows must be operable from Android-compatible apps/browser interfaces.
- TOTP authenticator apps only; no SMS/phone MFA.
- Verify free-tier quotas, billing, payment-card requirements, auto-upgrades and overage charges before enabling any service.
- Only `digitalfranchisemanager.com` and `drl.digitalfranchisemanager.com` are authorised.
- Planned, preview, unconfigured and backend-foundation modules must never masquerade as live production persistence.
- Do not apply production migrations, change DNS, alter infrastructure or deploy without a specific reviewed plan and Project Owner approval.

## 17. Governance directive

All future engineering PRs, database migrations, API contracts and UI modules must conform to DFM-WAS-001 v3.0 and ADR-001 through ADR-008. Material deviations require a new Architecture Decision Record approved by the Project Owner. This baseline supersedes earlier generic DFM v3 planning notes where they conflict with the source specification.

## Appendix — implementation status

The current repository is an M0 foundation, not a complete implementation of this specification. Existing React workspace selection is state-based; the target route hierarchy and full module inventory are not yet implemented. Existing screens may be previews or local-state foundations. Supabase migrations in the repository do not prove production application. CI, live JARVIS schema, Cloudflare bindings, domain routing, provider permissions and deployment status must be verified independently before claiming operational readiness.


## 18. Repository structure and implementation boundaries

The principal engineering domains are `backend/`, `frontend/`, `database/` and `test/`. The current repository does not yet exactly match that target: `supabase/` is the platform-specific database implementation tree, `tests/` is the existing test tree, and `packages/` contains shared contracts. `.github/`, `docs/`, root package manifests and `wrangler.jsonc` are documented tooling or governance exceptions.

This is an ownership mapping, not a claim that `database/` or `test/` currently exists. Do not move, rename or delete existing paths as part of documentation alignment. Any physical restructuring requires a separately approved plan covering imports, package scripts, CI, Supabase CLI discovery, Worker configuration, deployment paths and rollback/forward-fix verification. See `docs/architecture/repository-structure.md`.

Supabase Edge Functions and Cloudflare Workers are execution adapters, not separate owners of duplicated business rules. Assign one authoritative implementation to each operation and use versioned contracts at runtime boundaries.

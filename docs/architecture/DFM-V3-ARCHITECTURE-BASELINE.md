# DFM v3.0 Architecture Baseline

**Status:** Proposed engineering baseline — owner review required  
**Repository:** Digital-Franchise-Manager/Website  
**Baseline commit inspected:** f7f802488c305d92640624e472202bd79f71d280  
**Budget constraint:** $0 AUD operating and development spend, excluding authorised domain registration/renewal  
**Authoritative domains:** digitalfranchisemanager.com and drl.digitalfranchisemanager.com only

## 1. Purpose

This document establishes the architecture boundary and delivery controls for the next DFM engineering phase. It is not a claim that the platform is production-ready, that all listed modules exist, or that proposed contracts have been deployed.

The live repository is the source for implementation facts. Historical prompts and planning documents are inputs, not proof of current code or deployment state.

## 2. Non-negotiable constraints

1. Preserve the $0 AUD budget. Do not introduce paid hosting, APIs, software, infrastructure, subscriptions, or services with mandatory payment.
2. Check free-tier limits, payment-card requirements, automatic upgrades, overage behaviour and usage ceilings before adopting any service.
3. Support development, administration and operational use from Samsung Galaxy Note20 Ultra 5G running Android 13, including browser-based GitHub and deployment workflows.
4. Use only the two authorised domains listed above unless the Project Owner approves a change.
5. Never expose service-role keys, secrets, private endpoints, database internals, tokens, or private account information in public client code or UI.
6. Classic and Draft remain independent competition domains. Shared player/match/scoring primitives do not permit shared competition ownership, transactions, roster state, league governance or histories.
7. Franchise Treasury, Stadium Finance and DRL Classic fantasy Bank are separate financial domains.
8. Production database, DNS, infrastructure and deployment changes require an explicit change plan, impact assessment, rollback plan and owner approval.
9. Do not claim a feature is operational merely because a UI, local state model, engine or migration file exists.

## 3. Verified repository baseline

The inspected repository is `Digital-Franchise-Manager/Website`, default branch `main`.

Verified package configuration:
- React 19, TypeScript, Vite 7 and `@supabase/supabase-js` 2.120.1.
- Node.js engine requirement `>=22.6.0`.
- Root scripts include frontend/contracts/backend type checks, contract tests, engine tests, security tests and a Vite production build.
- The backend TypeScript configuration compiles `backend/core/**/*.ts` and `backend/dml/**/*.ts`.
- The app shell uses local React state for workspace selection; a complete URL-addressable route hierarchy is not yet established by the inspected shell.
- The frontend Supabase client uses a public publishable key. Never place a service-role key in a `VITE_` variable.
- Protected-route foundations include email-confirmation gating, MFA assurance checks and a private account-profile gate.
- DRL gateway has distinct Classic and Draft entry components and a shared recruitment entry.
- Stadium Management has dedicated screens for finance, field, grandstand, amenities, facilities, assets and staff, but several are explicitly design/configuration previews.
- Coaches Lounge has a migration and client module; production migration application must be verified independently.

The README describes M0 as a foundation stage and explicitly identifies major incomplete production capabilities. That remains the conservative status until current code and runtime evidence prove otherwise.

## 4. Target logical architecture

Use a modular monolith first. Keep deployable boundaries explicit, but do not split into separately hosted services unless a measured requirement and $0-compatible operating model justify it.

### 4.1 Presentation layer
- React 19 + TypeScript + Vite.
- Mobile-first, accessible workspace shell.
- URL-addressable routes, route-level loading/error/denied/not-found states.
- UI components render server-confirmed state; browser state is not an authority for permissions, money, scoring or transactions.
- Shared design tokens use only approved corporate palette colours: Lime Green, Forest Green, Pitch Black, Charcoal and Pure White. Franchise-selected palettes are scoped to franchise branding and cannot replace DFM corporate tokens.

### 4.2 Application/API layer
- Supabase Edge Functions and narrowly scoped server-side handlers where suitable.
- Validate authentication, assurance level, resource ownership, role, scope and input on the server.
- Treat every client request as untrusted.
- Return minimal DTOs; never expose internal database metadata or secrets.
- Apply idempotency to financial, transaction, scoring publication and integration-ingestion operations where duplicate execution could cause harm.
- Use explicit error codes and correlation IDs without leaking sensitive implementation details.

### 4.3 Domain layer
- TypeScript domain services and deterministic engines.
- Pure calculations separated from persistence, provider adapters and UI.
- Shared contracts versioned and tested.
- Domain modules own their state and invariants.

### 4.4 Persistence layer — JARVIS
- Supabase PostgreSQL 17 is the documented production database baseline; verify the currently connected project before any operational claim.
- RLS is defence in depth, not a replacement for server-side authorisation.
- Every table has an explicit owner, data classification, retention rule, access matrix and migration history.
- Financial and competition records use append-only/auditable history where appropriate.
- No schema change until original migration history and current live catalog are reconciled.

### 4.5 Edge, delivery and integration layer
- Cloudflare Worker/static assets may serve the frontend within the verified free tier.
- GitHub Actions performs deterministic verification and build checks.
- Deployment is gated and never inferred from a successful build.
- Provider integrations are disabled until lawful access, permission, source reliability and $0 cost are confirmed.

## 5. Domain ownership map

| Domain | Owns | Must not own |
|---|---|---|
| Account & Identity | Authentication, private profile, MFA, consent, account lifecycle | Public franchise operations |
| Franchise HQ | Franchise identity, governance, rank/progression, membership | DRL competition Bank |
| Workforce | People, positions, employment/engagement records, qualifications, rosters, leave, training, payroll interfaces | Unapproved payment execution |
| Franchise Treasury | Franchise commercial ledger, budgets, approvals, treasury reporting | Stadium operational ledger; Classic Bank |
| Stadium Management | Venue, field, grandstand, amenities, facilities, assets, stadium staff assignments and stadium finances | Franchise Treasury or fantasy Bank |
| DRL Shared | Canonical player identity, provider mappings, fixtures, source-stat snapshots, scoring primitives | Competition-specific ownership |
| DRL Classic Cup | Classic leagues, rosters, prices, Bank, captaincy, trades, standings, awards, history | Draft player ownership or Draft transactions |
| DRL Draft Premiership | Draft leagues, rosters, draft order, picks, waivers, free agents, trades, standings, awards, history | Classic pricing, break-even or Bank |
| Communications | Personal/franchise/competition messages, notifications, moderation and delivery state | Unauthorised cross-scope visibility |
| Integration Registry | Provider/system definitions, credentials references, mapping, health, sync runs, retry/dead-letter state | Public credential disclosure |
| HQ Administration | Platform configuration, role governance, audit review, operational controls | Bypassing domain-level authorisation |

## 6. Cross-domain invariants

1. Account identity is distinct from franchise identity.
2. A user can only access resources granted by an authoritative membership/role relationship.
3. Every resource operation validates tenant/franchise/competition scope server-side.
4. Classic and Draft are independent bounded contexts with independent DTOs, tables, services and permissions.
5. DRL shared score calculation is deterministic for the same player, match, source snapshot, ruleset and version.
6. Score corrections preserve original value, corrected value, reason, source, actor and timestamp.
7. Franchise Treasury, Stadium Finance and Classic Bank have distinct ledgers, permissions, reporting and reconciliation.
8. Workforce personnel records are private; public projections are minimal.
9. Integration credentials are stored only in approved server-side secret storage and never returned to clients.
10. UI success states require confirmed server success.

## 7. Security baseline

- Authentication: verified email and supported MFA assurance before protected operations.
- Authorisation: deny by default; least privilege; explicit role/resource/scope checks.
- RLS: enabled on exposed private tables, with policies tested under anon, authenticated and service contexts.
- Service role: server-side only; never in frontend bundles, logs, issues or screenshots.
- Input: schema validation, length limits, normalisation, safe error messages and rate limits where available without cost.
- Audit: record actor, action, resource, scope, timestamp, outcome and correlation ID for privileged and financial actions.
- Privacy: classify personal data; minimise collection; restrict access; define retention/deletion obligations.
- Browser security: CSP and security headers where compatible with the chosen free deployment; avoid unsafe HTML injection.
- Supply chain: pin dependencies, review lockfile changes, use supported Node version, scan dependencies with no paid dependency.
- Secrets: GitHub Actions secrets or supported server-side secret storage; never commit credentials.

## 8. Data and migration governance

The repository records nine hosted migration-ledger entries whose original SQL was not recovered in the earlier read-only inspection. The manifest is evidence of ledger versions/names, not a substitute for source SQL.

Required sequence before JARVIS changes:
1. Read-only capture of current schema objects, RLS, grants, functions, triggers, extensions and storage policies.
2. Recover original SQL from trusted authoring history or backup where possible.
3. Reconcile every migration version/name with hosted ledger.
4. Identify schema drift and data dependencies.
5. Create a disposable local test database and replay the recovered history.
6. Prepare forward migration, verification queries and rollback/forward-fix plan.
7. Obtain explicit owner approval before production application.
8. Verify production state after deployment.

Never fabricate old migration SQL or replay a reconstructed baseline against production.

## 9. Navigation and workspace target

Implement URL-addressable routes while retaining the mobile-first shell. Proposed route families:
- `/hq` — platform overview and administration entry.
- `/account/*` — identity, security and private profile.
- `/franchise/*` — franchise identity, overview, workforce, treasury, communications and operations.
- `/stadium/*` — field, grandstand, amenities, facilities, assets, staff and stadium finance.
- `/drl` — DRL gateway.
- `/drl/classic/*` — Classic Cup only.
- `/drl/draft/*` — Draft Premiership only.
- `/integrations/*` — authorised integration management.
- `/admin/*` — restricted HQ administration.

These are proposed route contracts, not a statement that they already exist. Route guards improve UX; server-side checks remain mandatory.

## 10. Integration lifecycle

Every integration must have:
- Owner and business purpose.
- Provider/system and permitted API scope.
- Lawful access and terms review.
- $0 cost verification, including quotas, billing, cards, auto-upgrades and overages.
- Secret reference (never raw credential in client).
- Data classification and minimisation.
- Mapping/version contract and validation.
- Idempotent sync, checkpoint/cursor, retry/backoff and dead-letter handling.
- Health status, last successful sync, error rate and operator-visible diagnostics.
- Disable/rotation/revocation procedure.
- Test fixtures and provider outage behaviour.

Do not activate an NRL or other data provider until the above checks pass.

## 11. Delivery and quality gates

Each change must pass applicable:
- Type checks for frontend, contracts and backend.
- Unit and domain-engine tests.
- Contract and integration tests.
- RLS and authorisation tests for positive and negative cases.
- Security tests for secrets, scope isolation and unsafe inputs.
- Build and route smoke tests.
- Mobile viewport, keyboard and accessibility checks.
- Regression tests for Classic/Draft separation.
- Migration replay and rollback/forward-fix validation for database work.

A green CI result applies only to the exact commit and workflow run inspected.

## 12. Completion definition

A module is not complete until:
- Its domain owner and boundaries are documented.
- DTOs and persistence contracts are versioned.
- Server-side authorisation is implemented and tested.
- Loading, empty, error, denied and success states are implemented.
- Audit and privacy requirements are met.
- Tests cover normal, invalid, unauthorised and failure paths.
- Mobile usability is verified.
- Operational cost and provider permissions are confirmed.
- Deployment and rollback evidence exists.

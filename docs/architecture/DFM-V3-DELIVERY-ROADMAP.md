# DFM v3.0 Delivery Roadmap

**Source baseline:** DFM-WAS-001 v3.0  
**Delivery authority:** Project Owner  
**Status:** Implementation sequence; completion must be evidenced per phase.

## Phase 1 — Foundation

**Deliverables**
- Session, email-confirmation and TOTP MFA gates (no SMS).
- Private profile gate and account/session lifecycle.
- Central server-side RBAC and resource/franchise scope enforcement.
- Five-slot mobile shell, desktop rail, contextual navigation and route foundations.
- Shared UI components for KPI, tables, status pills and mobile cards.
- Append-only audit schema and correlation identifiers.

**Exit gate**
- Four-step protected access gate works.
- TOTP-only MFA policy is enforced.
- Role and scope negative tests pass.
- $0 AUD cost and vendor free-tier conditions are verified.
- Android 13 primary-device QA is recorded.

## Phase 2 — Franchise HQ

Deliver all 19 modules under `/hq/*`, including Unified Workforce and HQ-integrated System Administration.

- Executive Dashboard.
- Identity & Onboarding.
- Governance & Compliance.
- Rank Progression.
- Memberships.
- Commercial Operations.
- Treasury & Ledger.
- Treasury Approvals.
- Financial Reporting.
- Unified Workforce: Directory, Recruitment, Contracts, Payroll, Rosters and Department Roles.
- Asset Management.
- Properties Portfolio.
- Procurement.
- Document Management.
- Departments.
- Construction & Projects.
- Competition Gateway (read-only DRL summaries).
- System Administration.

**Exit gate:** ledger invariants, append-only corrections, approvals, role separation and relevant QA tests pass. Workforce has one authoritative personnel model. HQ admin and franchise admin scopes cannot be confused.

## Phase 3 — DRL Modes

Implement two separate competition products.

**Classic Cup**
- 21-player roster (13+4+4).
- Salary cap, marketplace/pricing, Classic Bank, trades, leagues, H2H, finals, lockout/captaincy and commissioner.

**Draft Premiership**
- 17-player roster (13+4).
- Draft Room, draft order/picks, waivers, free agents, trades, leagues, H2H, finals and commissioner.
- No pricing and no Bank.

**Shared DRL infrastructure**
- Canonical player identity, fixtures, match records and versioned scoring/stat primitives.
- Read-only projections into each competition; source ingestion is performed by authorised server-side workers only.

**Exit gate:** zero cross-mode writes, no shared Bank, separate schemas/services/permissions and independent CI suites pass. Competition results are deterministic and correction history is retained.

## Phase 4 — Stadium

Implement the eight Stadium Management modules:
1. Overview.
2. Stadium Finances.
3. Playing Field.
4. Grandstand.
5. Amenities.
6. Facilities.
7. Assets.
8. Staff.

Stadium Staff links to Workforce; it does not create a duplicate staff master. Stadium Finances is separate from HQ Treasury and Classic Bank. Safe-capacity logic must use verified venue evidence, not a UI estimate.

**Exit gate:** capacity controls and event-facing safe-capacity projections are evidence-backed; stadium ledger isolation and venue QA pass.

## Phase 5 — Integration

Implement the eight global utilities:
- Notifications.
- Inbox.
- Help.
- Activity.
- Search.
- Settings.
- Audit.
- Reports.

Complete read-only Gateway wiring and authorised cross-module links. Apply the same RBAC and scope rules to search, notifications, audit and reports as to source resources.

**Exit gate:** RBAC-filtered search and audit pass. Gateway freshness and stale-data behaviour are verified. Integration permissions, secrets, quotas, retries and failure paths are tested.

## Cross-phase engineering controls

Before work in any phase:
1. Inspect current code, tests, migrations and deployed state; do not rely on historic descriptions.
2. Identify domain owner, data classification, source of truth, read/write paths and trust boundaries.
3. Define versioned contracts before wiring UI to backend.
4. Add positive and negative authorisation tests.
5. Preserve audit and historical data; never overwrite posted financial or audit records.
6. Check cost, free-tier quotas, card requirements, auto-upgrades and overages.
7. Verify Android 13 / Samsung Galaxy Note20 Ultra usability, plus iOS and desktop responsive layouts.
8. Keep Classic and Draft independent and all four financial contexts isolated.
9. Keep previews visibly labelled; no success state without server-confirmed success.
10. Obtain Project Owner approval for business-rule changes and all production database, DNS, infrastructure or deployment mutations.

## Pull request acceptance checklist

- [ ] Implements the applicable DFM-WAS-001 section and ADR.
- [ ] Domain owner and data ownership are documented.
- [ ] No duplicate Workforce/personnel model.
- [ ] No cross-domain financial references or transfers.
- [ ] No Classic/Draft state, rules or write-path coupling.
- [ ] Server-side RBAC and resource scope are tested.
- [ ] Audit, idempotency and correction history are covered where applicable.
- [ ] No secrets, private endpoints or unnecessary personal data are exposed.
- [ ] Free-tier and $0 budget implications are checked.
- [ ] Type checks, relevant tests and build pass for the exact commit.
- [ ] Loading, empty, error and 403 states are present.
- [ ] Mobile accessibility and safe-area impacts are checked.
- [ ] Database changes include reconciliation, verification and rollback/forward-fix plan.
- [ ] Deployment status is reported only with environment-specific evidence.


## Phase 1 architecture-stabilisation work

Before treating Phase 1 as complete, record evidence for the following foundation controls:

- Maintain the canonical ownership map for `backend/`, `frontend/`, `database/` and `test/`, including current transitional roots and tooling exceptions.
- Reconcile Supabase migration history by distinguishing hosted ledger entries, recovered original SQL, current repository migrations and verified deployment state.
- Do not fabricate missing historical migration SQL or infer production deployment from file presence.
- Assign one authoritative owner and execution path to each operation implemented across Cloudflare Workers and Supabase Edge Functions; do not duplicate business rules between runtimes.
- Align CI and repository governance with the documented structure without moving paths until a separate migration plan is approved.
- Verify branch protection and deployment environment controls from repository settings; do not infer enforcement from workflow YAML alone.

The canonical current-to-target path mapping is documented in `docs/architecture/repository-structure.md`. These documentation controls do not themselves constitute code migration, database reconciliation or production deployment.

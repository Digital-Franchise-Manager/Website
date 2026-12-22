# DFM v3.0 Delivery Roadmap

**Status:** Sequenced implementation plan; not a claim of completed work  
**Delivery approach:** Small reviewable pull requests, read-only discovery before mutation, no production change without approval.

## Phase 0 — Repository and operational truth
- Confirm default branch, latest commit, open PRs and current CI.
- Inspect full repository tree, dependency lockfile, scripts, environment templates and deployment config.
- Verify actual Cloudflare Worker deployment and authorised domain bindings without changing them.
- Verify connected Supabase project identity, PostgreSQL version, migration ledger and current catalog read-only.
- Record exact evidence and timestamp; do not infer production status from README or old workflow notes.

**Exit:** reproducible baseline report with no unverified production claims.

## Phase 1 — Architecture and engineering controls
- Publish v3 architecture baseline and ADR register.
- Establish module ownership, naming conventions and folder rules.
- Establish route contract, shared API response/error conventions and DTO versioning.
- Establish security, privacy, audit and migration review templates.
- Resolve conflicting design tokens against the approved corporate palette.

**Exit:** owner-approved architecture and unresolved-decision list.

## Phase 2 — Application shell and navigation
- Replace state-only top-level workspace switching with URL-addressable routing.
- Add nested route layouts for HQ, account, franchise, stadium, DRL, integrations and administration.
- Add permission-aware navigation and route-level loading, empty, denied, error and not-found states.
- Preserve existing components and URLs through redirects where needed.
- Verify responsive navigation on the designated Android device.

**Exit:** all routes resolve, deep links refresh correctly, unauthorised routes are blocked server-side.

## Phase 3 — Identity, tenancy and RBAC
- Audit account profile schema, ownership constraints, MFA and session lifecycle.
- Define roles, permissions, resource scopes and membership lifecycle.
- Implement server-side policy helpers and RLS policies.
- Add cross-franchise and cross-competition negative tests.
- Add privileged action audit trail and incident-safe error handling.

**Exit:** permission matrix implemented and tested under real database roles.

## Phase 4 — Core franchise operations
- Define franchise identity and membership contracts.
- Separate franchise treasury from stadium finance and Classic Bank.
- Implement authoritative progression and transaction services.
- Implement approvals, audit and reconciliation before enabling monetary writes.
- Replace local preview state with server-backed workflows incrementally.

**Exit:** server-authoritative franchise operations with audit and regression tests.

## Phase 5 — Workforce
- Create Workforce domain model and access policy.
- Separate person identity from employment/engagement and franchise/stadium assignments.
- Model positions, qualifications, availability, rosters, training, leave and contracts only after business rules are approved.
- Define payroll export/integration boundaries; no payment execution by default.
- Apply privacy minimisation, retention and access logging.

**Exit:** secure workforce records and role-based operational workflows.

## Phase 6 — Stadium Management
- Connect field, grandstand, amenities, facilities, assets and staff registers to authoritative contracts.
- Require verified drawings, inspections, capacity and accessibility/emergency evidence.
- Connect stadium-specific finance with ledger, approvals and reconciliation.
- Ensure stadium finance cannot read/write Franchise Treasury or Classic Bank.

**Exit:** stadium records are evidence-backed and financially isolated.

## Phase 7 — DRL Shared and competition engines
- Verify shared player identity, provider mapping, fixtures and stat snapshots.
- Verify deterministic scoring and versioned rulesets.
- Implement Classic Cup independently: roster, pricing, Bank, trades, captaincy, leagues, ladders, awards and history.
- Implement Draft Premiership independently: roster, draft order, picks, waivers, free agents, trades, leagues, ladders, awards and history.
- Add explicit architecture tests preventing cross-mode imports and data leakage.
- Keep provider ingestion disabled until lawful $0 source is confirmed.

**Exit:** reproducible competition outcomes, isolated persistence and full regression coverage.

## Phase 8 — Communications and integrations
- Verify Coaches Lounge scope, message authorisation and action-state transitions.
- Build notification delivery preferences and failure handling.
- Establish Integration Registry, server-side credentials, mappings, sync history, retry and dead-letter controls.
- Add health/monitoring within verified free-tier constraints.

**Exit:** integrations can be disabled, diagnosed and recovered without leaking credentials or corrupting domain state.

## Phase 9 — HQ administration and operational readiness
- Build restricted user/role, configuration, audit, incident and integration administration.
- Require dual control for high-impact changes where appropriate.
- Verify backup/export/restore procedures and retention.
- Run security, privacy, accessibility, performance and mobile acceptance checks.
- Verify deployment and rollback on the approved domains only.

**Exit:** evidence-backed operational readiness review; production release remains owner-controlled.

## Mandatory PR checklist
- [ ] Scope and domain owner identified.
- [ ] No cross-domain coupling introduced.
- [ ] No Classic/Draft state or rules merged.
- [ ] No financial ledger boundary crossed.
- [ ] No secrets, private endpoints or personal data exposed.
- [ ] Cost and free-tier implications checked.
- [ ] Type checks and relevant tests pass.
- [ ] Negative authorisation/RLS tests included.
- [ ] Mobile and accessibility implications checked.
- [ ] Database migration reviewed and rollback/forward-fix documented, if applicable.
- [ ] Deployment status reported only for the exact commit and environment.
- [ ] Project Owner approval obtained for business-rule or production changes.

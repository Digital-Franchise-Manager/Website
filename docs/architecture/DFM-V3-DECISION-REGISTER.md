# DFM v3.0 Architecture Decision Register

**Source of authority:** DFM-WAS-001, Appendix A (22 December 2026)  
**Approval authority:** Project Owner  
**Status:** ADR-001 through ADR-008 are recorded as Confirmed in the supplied specification. This register records their intended decisions; implementation gates remain unverified.

| ADR | Decision | Required implementation gate |
|---|---|---|
| ADR-001 | Hybrid Backend Architecture — Supabase PostgreSQL, RLS and Auth plus lightweight Edge/Server compute for RPCs, scheduled jobs and read-only Gateway caching | Verify RLS, server-side execution and zero exposed service-role secrets |
| ADR-002 | Unified Workforce Domain at `/hq/workforce` — Directory, Recruitment, Contracts, Payroll, Rosters and Department Roles | One authoritative personnel domain; no duplicate staff tables; Stadium Staff uses assignment links/projections |
| ADR-003 | HQ-Integrated System Administration at `/hq/administration` — role-separated administration in the HQ shell | Every admin RPC/API has server-side role/scope enforcement; cross-role 403 tests pass |
| ADR-004 | Four isolated financial contexts — HQ Treasury, Stadium Finances, Classic Bank and Draft Allocation (no Bank/pricing) | No cross-context transfers, foreign keys or shared balances; independent ledger and permission tests |
| ADR-005 | Classic and Draft Engine Separation — Classic 21-player (13+4+4) and Draft 17-player (13+4) | Separate schemas/services/routes and CI suites; zero cross-mode writes |
| ADR-006 | Strict $0 AUD operating budget and TOTP-only MFA; no SMS MFA | Verify all service quotas and billing conditions; no paid SMS/SaaS dependency |
| ADR-007 | Historical Preservation and Immutable Audit — posted ledger entries and audit logs are append-only; corrections are reversing/adjustment entries | UPDATE/DELETE blocked on posted rows; correction lineage and audit tests pass |
| ADR-008 | Mobile-First Primary Target — Samsung Galaxy Note20 Ultra 5G / Android 13; responsive to iOS and desktop | Mobile QA sign-off; tables collapse below 640px; safe-area and touch usability verified |

## Architecture boundaries and interpretation

- Workforce is a single domain under HQ. It is not a second franchise HR product or a second stadium staff master.
- System Administration is part of HQ, not a standalone application. Global platform privileges remain distinct from franchise authority.
- Shared DRL player, fixture and scoring primitives are read-only inputs to the two competition engines.
- Franchise Treasury, Stadium Finances, Classic Bank and Draft Allocation are separate contexts. Draft Allocation is not a financial ledger.
- The hybrid backend is a placement model, not permission to duplicate domain logic between Supabase and Worker runtimes.
- The five-slot mobile navigation remains fixed as the future multi-sport namespace expands.

## Open implementation questions (do not silently invent answers)

The source specification establishes module names and some competition roster counts, but not all detailed business rules. Obtain owner-approved contracts before implementation of:
- Workforce employment/contract types, payroll policy, pay rates, leave and retention.
- Role-to-action matrix, delegation expiry, break-glass procedure and dual-control thresholds.
- Treasury account definitions, posting rules, approval limits, close policy and reversal semantics.
- Stadium safe-capacity formula, evidence requirements and authorised sign-off.
- DRL position eligibility, lockout timing, pricing algorithm, draft/waiver priorities, tie-breaks and competition scheduling.
- Provider source permissions, sync cadence and correction policy.
- Exact sub-route names for the six Workforce areas and navigation labels for the 19 HQ modules.

## Decision change control

Any material change to an accepted ADR requires a new ADR with rationale, alternatives, security/privacy impact, $0 cost analysis, migration/rollback implications and Project Owner approval. Preserve superseded decisions in the register.


## Repository structure governance

The four principal engineering domains are `backend/`, `frontend/`, `database/` and `test/`. Existing `supabase/` and `tests/` paths are documented implementation/transitional locations; `packages/` is the shared-contracts root. Tooling and governance roots such as `.github/`, `docs/`, package manifests and `wrangler.jsonc` are explicit exceptions. The detailed current-to-target mapping is maintained in `docs/architecture/repository-structure.md`.

This section clarifies repository organisation; it does not add a ninth ADR or authorise physical path changes. File moves, database consolidation or test-tree renames require a separately reviewed change plan and Project Owner approval.

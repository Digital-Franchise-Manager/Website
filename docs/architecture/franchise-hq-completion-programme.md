# Franchise HQ Completion Programme

**Scope:** DFM v3.0 Phase 2 — all 19 Franchise HQ modules under `/hq/*`.
**Delivery status:** Active implementation programme. This document is a delivery register, not a claim that modules are complete.
**Budget:** $0 AUD.
**Production boundary:** No production Supabase, Cloudflare, DNS, Auth, Storage, or deployment mutations without separate explicit approval.

## Verified current state

The current application shell has only these HQ-adjacent routes wired:
- `/hq` — FranchiseOverview, currently local-preview onboarding/profile/progression/construction.
- `/hq/workforce` — WorkforceManagement, currently local-session sample records and preview-only hiring/promotion/payroll calculations.
- `/stadium` — a separate protected Stadium workspace.

The shell currently resolves routes by exact path matching. The 19 target HQ routes are not yet implemented as a complete route family. The current Workforce UI has five tabs (Directory, Recruitment, Payroll, Security, Building Planner), not the six canonical Workforce subdomains (Directory, Recruitment, Contracts, Payroll, Rosters, Department Roles).

The live Supabase catalogue inventory records 18 configured franchise progression catalogue entries, franchise inventory, ledger, staff and rank tables, and authenticated HQ RPCs:
- `dfm_franchise_hq_state()`
- `dfm_franchise_purchase(p_item_key text)`
- `dfm_franchise_upgrade(p_item_key text)`
- `dfm_franchise_hire_staff(p_role_key text)`
- `dfm_franchise_dismiss_staff(p_role_key text)`
- `dfm_franchise_settle_weekly_finance()`

These existing RPCs are authoritative for the catalogue items and operations they already support. Their presence does not prove that every target HQ module has a complete data model or workflow. Do not invent catalogue mappings, financial rules, role grants, or missing schema.

## 19-module delivery register

| # | Module | Canonical route | Completion requirements |
|---:|---|---|---|
| 1 | Executive Dashboard | `/hq` | Server-confirmed KPIs, forecasts, pending approvals and attention queue |
| 2 | Identity & Onboarding | `/hq/identity` | Auth/profile linkage, registration lifecycle and verified onboarding |
| 3 | Governance & Compliance | `/hq/governance` | Policies, compliance evidence, logs and franchise regulations |
| 4 | Rank Progression | `/hq/progression` | Seven-rank gates, confirmed thresholds, server-authoritative progression |
| 5 | Memberships | `/hq/memberships` | Bronze/Silver/Gold lifecycle; pricing and weekly memo rules only after finance approval |
| 6 | Commercial Operations | `/hq/commercial` | Ticketing, corporate hospitality, F&B, sponsorship and merchandise |
| 7 | Treasury & Ledger | `/hq/treasury` | Eight accounts, immutable ledger, reserves and weekly close |
| 8 | Treasury Approvals | `/hq/treasury/approvals/:id` | Audited approve/reject, authority limits and reserve preview |
| 9 | Financial Reporting | `/hq/financial-reporting` | Revenue, expenditure, budgets, forecasts and P&L |
| 10 | Unified Workforce | `/hq/workforce` | One personnel domain: Directory, Recruitment, Contracts, Payroll, Rosters and Department Roles |
| 11 | Asset Management | `/hq/assets`, `/hq/assets/:id` | Ownership, depreciation policy, condition and maintenance |
| 12 | Properties Portfolio | `/hq/properties/:id` | Property portfolio for pub, motel, HQ, leagues club and hotel |
| 13 | Procurement | `/hq/procurement` | Suppliers, purchasing and purchase orders |
| 14 | Document Management | `/hq/documents` | Contracts, reports, controlled access and official archive |
| 15 | Departments | `/hq/departments` | Eight departments and delegated leadership scope |
| 16 | Construction & Projects | `/hq/construction/:projectId` | Nine-stage tracker, weekly ticks, approvals and concurrency |
| 17 | Competition Gateway | `/hq/competitions` | Read-only DRL summaries and outbound links |
| 18 | System Administration | `/hq/administration` | HQ-integrated roles, settings, integration status and health |
| 19 | Executive Strategy | `/hq/strategy` | Multi-season capital plan, rank readiness and scenarios |

## Delivery stages

### Stage A — Route and domain foundation
- Introduce a typed HQ route registry and nested route resolver with refresh, Back/Forward and deep-link support.
- Add a single HQ navigation hierarchy for all 19 modules and the six Workforce subdomains.
- Keep module route metadata separate from module business logic.
- Add route-resolution and navigation regression tests.
- Preserve the five-slot mobile navigation and desktop rail.

### Stage B — Authoritative contracts and access control
- Map every module to a domain owner, data classification, source of truth, read/write contract and audit policy.
- Verify existing Supabase function signatures and table grants before wiring.
- Define server-side role/scope contracts; derive actor identity from the verified session.
- Add positive and negative scope tests, including franchise-owner versus platform-admin boundaries.
- Do not treat UI route guards as security controls.

### Stage C — Core HQ operating modules
Deliver Executive Dashboard, Identity & Onboarding, Governance & Compliance, Rank Progression and Memberships with loading, empty, error, denied and success states driven by verified responses.

### Stage D — Commercial and finance modules
Deliver Commercial Operations, Treasury & Ledger, Treasury Approvals and Financial Reporting.
- Preserve the existing HQ ledger and RPC authority.
- Posted financial entries remain append-only; corrections use linked reversals/adjustments.
- No duplicate treasury, wallet, ledger or browser-controlled balance.
- No new prices, posting rules, account semantics, approval limits or close policies without owner-approved finance contracts.

### Stage E — Unified Workforce
Deliver Directory, Recruitment, Contracts, Payroll, Rosters and Department Roles under one personnel domain.
- Do not create a second staff master.
- Stadium Staff remains an assignment/projection of Workforce.
- Payroll UI does not imply payment execution.
- Employment types, rates, leave, contract rules and retention need approved contracts before live writes.

### Stage F — Asset, property, procurement and document controls
Deliver Asset Management, Properties Portfolio, Procurement and Document Management with auditable ownership, supplier, lifecycle and document permissions. Valuation/depreciation requires approved accounting policy and source evidence.

### Stage G — Departments, construction and competition
Deliver Departments, Construction & Projects and the read-only Competition Gateway.
- Keep physical site layout separate from HQ commercial ownership and finance.
- Construction persistence must use authenticated franchise identity and versioned layout revisions.
- Gateway must not mutate Classic or Draft data.

### Stage H — HQ administration and executive strategy
Deliver System Administration and Executive Strategy with strict franchise/platform role separation, delegated scopes, audit and multi-season scenario controls.

### Stage I — Verification and release readiness
- Run type checks, contracts, engine, security and frontend build for every PR.
- Run isolated database integration tests only in a verified $0 test environment.
- Verify Android 13 / Samsung Galaxy Note20 Ultra 5G, iOS and desktop layouts.
- Verify no cross-domain financial writes and no Classic/Draft coupling.
- Document unresolved production dependencies and do not claim production readiness without environment evidence.

## Non-negotiable domain boundaries

1. HQ Treasury, Stadium Finances, Classic Bank and Draft Allocation remain four separate financial contexts.
2. Workforce owns personnel identity and employment; Stadium only assigns venue roles.
3. Franchise authority never implies global DFM platform administration.
4. Browser-provided user IDs, franchise IDs, balances, prices, approval status and catalogue dimensions are not authoritative.
5. Existing HQ catalogue and RPCs remain authoritative for existing supported items.
6. The Construction Studio's browser-local snapshot is not server-authoritative persistence.
7. No fabricated historical migration SQL, guessed schema, or production testing.
8. No paid Supabase branch, paid SaaS dependency, or overage exposure under the $0 AUD constraint.
9. Preview and local-only records must be visibly labelled and must never be presented as live records.
10. No production database, infrastructure, DNS or deployment changes without separate approval.

## Completion definition

Franchise HQ is complete only when all 19 modules have implemented route-level workflows, typed and validated contracts, server-enforced RBAC and franchise scope, appropriate audit/idempotency/correction behaviour, positive and negative tests, responsive loading/empty/error/403 states, and passing CI. A route, placeholder, local preview or source-level test alone does not satisfy this definition.

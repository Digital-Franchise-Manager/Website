# DFM v3.0 Architecture Decision Register

**Status:** Proposed decisions and unresolved owner approvals  
**Rule:** An entry marked proposed is not an approved business rule. No numeric competition rules or commercial authority are invented here.

| ID | Decision | Current position | Approval / evidence required |
|---|---|---|---|
| ADR-001 | Application architecture | Modular monolith with explicit domain boundaries | Accept unless a measured need justifies service separation |
| ADR-002 | Frontend | React 19, TypeScript, Vite | Verify actual installed/runtime versions in CI |
| ADR-003 | Backend | Existing TypeScript domain engines and Supabase Edge Functions | Verify handler coverage, runtime support and tests |
| ADR-004 | Database | Supabase PostgreSQL 17; JARVIS is internal project name | Reconfirm connected production version and reconcile catalog |
| ADR-005 | Competition isolation | Classic and Draft are independent bounded contexts | Non-negotiable invariant |
| ADR-006 | Financial separation | Franchise Treasury, Stadium Finance and Classic Bank are separate | Non-negotiable invariant |
| ADR-007 | Routing | Adopt URL-addressable route families documented in v3 baseline | Approve route names and redirects |
| ADR-008 | Corporate palette | Lime Green, Forest Green, Pitch Black, Charcoal, Pure White only | Replace conflicting Mint Green tokens after visual review |
| ADR-009 | Hosting | Existing Cloudflare Worker/static asset pattern | Verify free-tier limits, billing, quotas and current deployment |
| ADR-010 | CI | GitHub Actions verification before deployment | Confirm current workflow run for each commit |
| ADR-011 | Provider data | No provider activation without lawful, permitted, reliable $0 access | Source/provider approval required |
| ADR-012 | Workforce | Dedicated domain; stadium assignments are a subdomain/use case | Define jurisdiction, engagement types, privacy and record retention |
| ADR-013 | Payroll | Track payroll interfaces/records only after policy decision; no payment execution by default | Owner and legal/accounting review |
| ADR-014 | Integration credentials | Server-side secret references only | Verify secret store and rotation process |
| ADR-015 | Administration | Restricted HQ administration with server-enforced RBAC and audit | Approve role matrix and break-glass process |
| ADR-016 | Migration history | Recover original SQL; do not fabricate/replay synthetic history | Database owner and trusted backup evidence |
| ADR-017 | Mobile support | Samsung Galaxy Note20 Ultra 5G / Android 13 is primary verification device | Test evidence required |
| ADR-018 | Domain policy | Only digitalfranchisemanager.com and drl.digitalfranchisemanager.com | Owner approval for any additional domain |
| ADR-019 | Operating budget | $0 AUD excluding authorised domain registration/renewal | Verify all vendor billing conditions before adoption |
| ADR-020 | Data privacy | Private account/personnel data excluded from public franchise projections | Privacy review and RLS/API tests |

## Required business-rule decisions

The following must remain configurable or blocked until approved:
- Classic and Draft squad sizes, position eligibility, interchange/emergency rules and lockout.
- Classic salary cap, player-price formula, trade allowance and captain/vice-captain rules.
- Draft order, timer, autodraft, waiver priority, free-agent rules, trade review and roster limits.
- Competition sizes, finals formats, ladder tiebreaks, awards and publication policy.
- Franchise progression thresholds, treasury controls, spending approvals and staff authority.
- Stadium seating capacity, building/structural standards, accessibility, emergency and evacuation controls.
- Workforce employment/contract categories, pay rules, leave entitlements, qualification requirements and retention.
- Integration sync frequency, data correction policy and provider fallback.
- Platform admin role hierarchy, approval thresholds, suspension and incident response.

## Approval workflow

1. Engineering records the proposal, rationale, risks, alternatives and cost.
2. Security/privacy review is completed where relevant.
3. Project Owner approves or rejects the business decision.
4. Approved decision is marked accepted with date and evidence.
5. Implementation and tests reference the ADR ID.
6. Superseded decisions remain in history with a replacement ADR.

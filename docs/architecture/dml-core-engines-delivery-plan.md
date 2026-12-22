# DFM Core Engines — Consolidated Delivery Plan

## Purpose

This branch consolidates the backend foundations for the Digital Franchise Manager core competition engines into one reviewable pull request. It is an implementation foundation, not a production activation or deployment.

## Scope

- Shared rugby-league player, fixture, statistics and scoring domain.
- Classic-only player pricing, salary-cap bank, roster and trade validation.
- Draft-only player ownership, draft picks, franchise-to-franchise trades, restricted free-agent waivers and free-agent transactions.
- Competition standings and rankings, with separate Classic and Draft ownership and histories.
- Franchise Points and award points, including the existing DML Awards foundation.
- Versioned contracts, deterministic calculations, auditability, idempotency and tests.

## Architectural invariants

1. Backend services are authoritative. Client-provided totals, prices, ownership and permissions are never trusted.
2. Shared player identity, fixture and verified player-match score inputs may be consumed by both modes.
3. Classic and Draft retain separate competition state, roster ownership, transaction histories, standings and rules.
4. Classic pricing, Magic Number, break-even and Classic Bank do not exist in Draft.
5. Draft player ownership is exclusive per Draft league, but a player may be owned in different Draft leagues.
6. Published calculations must be reproducible from immutable source snapshots and versioned rules.
7. Corrections append revisions and audit records; published history is never silently overwritten.
8. Balance-affecting operations are atomic and idempotent. Reconciliation flags discrepancies instead of silently repairing them.
9. Franchise wealth, facilities, staff and commercial performance do not affect fantasy scoring.
10. No credentials, private provider endpoints, raw restricted payloads or privileged account data are exposed.

## Engine responsibilities

### Shared scoring and statistics

- Maintain canonical event codes and provider mappings with effective-dated, versioned rulesets.
- Validate source provenance, player/match identity, units, duplicates, missing values and ranges.
- Quarantine unknown or conflicting events; never silently score them as zero.
- Apply scoring deterministically and retain source snapshot, ruleset, components, total, status and revision.
- Keep live/provisional and final score states distinct.
- A correction creates a new score revision linked to the prior revision and reason.
- Both modes consume the same verified player-match score for a given ruleset.

The Blueprint's 2026 baseline values are a proposed DFM baseline and require confirmation of official event definitions and lawful provider mapping before production use. Running metres score one point per complete 10m; eligible in-field kick metres score one point per complete 30m. Partial blocks do not round up.

### Classic pricing and Bank

- Classic-only player prices, dated price history, Magic Number snapshots and break-even estimates.
- Pricing is deterministic after score and eligibility snapshots are frozen.
- Record the pricing configuration version and calculation trace with each price snapshot.
- The Blueprint identifies $230,000 as the minimum player value.
- The five-match weighted average and weekly price equations in the Blueprint are preliminary reconstructions, not confirmed proprietary NRL algorithms. They must be explicitly labelled provisional/configurable and must not be represented as verified NRL internals.
- Opening salary cap, trade limits, reversal conditions, price schedule, eligible Magic Number population and rounding tie convention remain owner decisions.
- Classic trade commit validates cap, funds, roster legality, trade allowance and lockout, then updates squad and Bank atomically.
- Reversals are permitted only when configured rules allow them; preserve original history and prevent replay.

### Draft roster and transaction engine

- League-specific Draft player ownership and immutable pick history.
- Pick execution validates league, current turn, timer, player availability and roster capacity atomically.
- Trade offers require both parties' consent and revalidate ownership, roster limits and deadlines at commit.
- Restricted free-agent waiver claims retain priority, submission time, processing batch, result and resulting transaction.
- Free-agent add/release operations are atomic and prevent concurrent duplicate ownership within a league.
- Draft order algorithm, timer values, trade review/veto policy, waiver cadence and free-agent restrictions remain configuration/owner decisions. No numeric defaults are invented.

### Standings and rankings

- H2H standings are separate from player and coach award ladders.
- H2H records include wins, losses, draws, points for/against and configured percentage/tie-break fields.
- Player seasonal awards and coach seasonal awards use separate ranking projections.
- Published ladder rows retain calculation version and source snapshot for rebuildability.
- Any unresolved ordering or tie-break policy remains explicitly unconfigured until approved.

### Franchise Points and awards

- Preserve the existing DML Draft and DML Fantasy award isolation and owner-approved weekly PAP/CAP-to-FP conversion rules.
- Keep award ledgers separate from H2H standings and Classic Bank.
- Annual award selection, overall franchise ladder total/order, draw FP recipient allocation and other unresolved owner rules remain unimplemented as authoritative decisions until approved.
- Ledger mutations require stable source-event references and idempotency; corrections append reversals/adjustments rather than rewriting history.

## Proposed repository layout

```text
backend/dml/
  shared/
    players/
    statistics/
    scoring/
  classic/
    pricing/
    bank/
    roster/
    trades/
    standings/
  draft/
    roster/
    draft-room/
    trades/
    waivers/
    free-agents/
    standings/
  franchise-points/
  awards/
  contracts/

tests/
  unit/dml/
  integration/dml/
  regression/dml/

docs/architecture/
  dml-awards-system.md
  dml-core-engines-delivery-plan.md
```

This is a domain-oriented target for the approved Website repository, not a claim that persistence, API routes, provider integration or deployment already exists.

## Explicitly out of scope for this PR

- Supabase schema, migrations, RLS, functions, production data or database changes.
- Cloudflare configuration, Workers, DNS, routing or deployment.
- Live provider integration or use of a data source without confirmed lawful $0 access and permission.
- Production activation, deployment or claims of production readiness.
- Inventing unresolved competition settings, pricing parameters, ranking order or tie-break rules.

## Acceptance gates

- Draft and Classic isolation tests.
- Deterministic calculation tests and edge cases.
- Duplicate/replay and idempotency tests for transaction boundaries.
- Historical revision and correction tests.
- H2H versus award-ladder separation tests.
- Type-check/build/test execution once a supported project manifest and runner are present.
- Security review for ownership checks, authorization boundaries and data disclosure.
- Documentation of every unresolved owner decision.

## Current repository verification status

The repository now has a root package manifest and backend TypeScript configuration. The backend configuration explicitly includes both `core/**/*.ts` and `dml/**/*.ts`. The root `test:engines` script compiles the backend and invokes a Node built-in test suite at `tests/engines/dml.test.mjs`; the suite covers scoring, Classic pricing and Bank, Draft validation, score revisions, standings, Franchise Points and round awards. The original Vitest-based files under `tests/unit/dml/` remain as historical tests and are not invoked by the new Node runner.

The repository does not currently contain a committed dependency lockfile. A GitHub Actions push workflow completed successfully for commit `44fdc2c049db3acc481d0aa3949c05002aee0c6d`: the `verify` job completed its dependency installation, frontend/contracts/backend type-checks, contract tests, DML and franchise progression engine tests, security tests and frontend build. The Cloudflare Worker deployment-readiness job also completed successfully, including the website asset build, deployment-credential presence check and Worker deployment on that push to `main`. The PR-only deployment dry-run was skipped for that push event.

This CI result is evidence for that exact commit and workflow run only; it does not establish that later commits have passed, that the original Vitest files under `tests/unit/dml/` were executed, or that production systems are fully secure or ready. Re-run and inspect CI for subsequent commits before reporting their verification status. A successful backend compile remains a prerequisite for the Node test suite. Frontend and contracts type-checks remain separate commands.

# DFM repository structure

## Shared DRL services
- `shared/players/`: canonical player identity and provider mapping.
- `shared/positions/`: position catalogue and effective-dated eligibility.
- `shared/dual-positions/`: single/dual active position profile resolution using shared eligibility.
- `shared/ratings/`: source-backed player rating history, distinct from fantasy points/prices.
- `shared/statistics/` and `shared/points/`: shared statistics and deterministic scoring.
- `shared/fixtures/` and `shared/bye-rounds/`: schedule source and derived bye records.

## Independent competition services
- `classic/`: Classic roster, leagues, Bank, pricing, captaincy, commissioner, standings, finals and lockout.
- `draft/`: Draft roster, leagues, Draft Room, picks, free agents, trades, commissioner, standings and finals.

## Invariants
Player identity and positions are shared. Classic and Draft league membership, governance, rosters and transactions remain independent. Captaincy is snapshotted and scored through shared scoring once only. Bye rounds derive from fixtures. These pure engines do not imply production persistence, provider access or live authorisation.

## Unresolved configuration
Position catalogue, rating scheme/provider, league sizes, captain multiplier, vice-captain fallback, commissioner permission matrix and fixture/bye schedule remain explicit configuration decisions. No numeric competition defaults are invented.


## Root-level architecture and current-state mapping

The four principal engineering domains are `backend/`, `frontend/`, `database/` and `test/`.

| Current path | Responsibility | Governance |
|---|---|---|
| `backend/` | Trusted server-side domain engines and services | Principal domain |
| `frontend/` | Browser application and presentation | Principal domain |
| `supabase/` | Supabase migrations, Edge Functions and platform-specific database implementation | Current database/platform implementation root; logical owner is the database domain |
| `tests/` | Existing automated tests | Transitional location pending separately approved reconciliation with canonical `test/` |
| `packages/` | Versioned, mode-neutral shared contracts | Shared package root; no domain transaction ownership |
| `docs/` | Architecture, decisions and operational/product specifications | Documentation root exception |
| `.github/` | CI, repository ownership and automation | GitHub-required root exception |
| `package.json`, `package-lock.json` | Root dependency and script orchestration | Tooling-required root files |
| `wrangler.jsonc` | Cloudflare Worker configuration | Tooling-required root file |

This table records current paths and intended ownership. It does not claim that `database/` or `test/` currently exists, and it does not authorise file moves, renames or deletions.

## Canonical domain boundaries

- `backend/core/franchise/` owns franchise rules and progression.
- `backend/core/sports/drl/classic/` owns Classic competition rules and services.
- `backend/core/sports/drl/draft/` owns Draft competition rules and services.
- `backend/core/sports/drl/shared/` contains mode-neutral DRL primitives only.
- `backend/edge/` contains Cloudflare Worker entry points and edge adapters.
- `frontend/core/` contains browser-facing workspace implementations.
- `packages/contracts/` owns versioned, mode-neutral request/response contracts.

Classic and Draft must not import each other's mutation services, persistence adapters, league governance or financial state. Shared DRL code must not become a path for cross-mode writes.

## Database and Supabase boundary

The logical `database/` domain owns database architecture and governance. The existing `supabase/` tree remains the platform-specific implementation location until a separately approved physical consolidation is completed. It currently contains migration source, Edge Functions and audit material.

Do not create a second authoritative schema or migration history. Moving Supabase files requires a plan covering CLI discovery, function deployment paths, imports, CI, migration discovery and operational documentation.

## Test boundary

The canonical logical test domain is `test/`. The existing `tests/` tree is a documented transitional exception, not permission to create additional test roots. Do not rename or move it until package scripts, workflow paths, imports, fixtures and developer instructions have been inventoried and an owner-approved migration plan exists.

## Placement and change control

Use lowercase kebab-case directory names and descriptive stable file names. Keep domain ownership visible. Do not duplicate business rules across Cloudflare Workers and Supabase Edge Functions. Do not add undocumented root directories.

Any structural change must identify exact current/proposed paths, owners, import/build/test/CI/deployment impacts, security implications, $0 AUD cost impact, and verification plus rollback/forward-fix steps. Documentation alignment alone does not mean a physical migration has occurred.

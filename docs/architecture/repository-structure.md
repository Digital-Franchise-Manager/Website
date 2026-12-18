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

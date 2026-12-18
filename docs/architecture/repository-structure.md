# DFM repository structure

## Engine domains
- `backend/core/franchise/rankings/`: franchise-level ranking; distinct from competition ladders.
- `backend/core/sports/drl/shared/statistics/`, `results/`, `newsroom/`, `emergency/`: shared DRL services.
- `backend/core/sports/drl/classic/`: Classic-only roster, Bank, marketplace, standings, finals and rolling lockout.
- `backend/core/sports/drl/draft/`: independent Draft roster, standings, finals, free agents, restricted free agents and trades.

## Invariants
Classic Bank is not franchise treasury. Draft has no Classic Bank or pricing. Classic and Draft roster, standings, finals and transactions remain independent. Shared player statistics and match results retain provenance and revisions. These modules are pure source-level engines; they do not create database persistence, provider connectivity, authorisation or production operations.

## Unapproved competition decisions
Squad limits, positional requirements, salary cap, standings points, tiebreak order, finals format/qualifiers, lockout timing, restricted free-agent matching terms and trade policy remain configuration decisions. No numeric competition values are approved by this implementation.

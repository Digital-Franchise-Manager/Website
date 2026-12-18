# DFM repository structure

## Purpose
This document records the initial repository foundation and current implementation boundaries. It is not a claim that all listed domains have been implemented.

## Current implementation

- `frontend/core/app/`: application bootstrap, shell and contextual navigation.
- `frontend/core/identity/`: browser Supabase client, authentication context, sign-in, registration, session assurance, protected-route handling and private account-profile completion UI.
- `frontend/core/franchise/`: Franchise HQ onboarding, identity validation, trusted API client and session-only profile preview.
- `frontend/core/sports/drl/`: DRL gateway; Classic and Draft are presented as distinct modes.
- `frontend/components/`: reusable presentation components.
- `frontend/styles/`: responsive design tokens and global styles.
- `backend/core/sports/drl/shared/players/`: canonical player identity types and effective-dated external identity mapping.
- `backend/core/sports/drl/shared/statistics/`: validated provider-statistic normalisation, deduplication, quarantine and immutable snapshot envelope preparation.
- `backend/core/sports/drl/shared/points/`: deterministic, versioned shared player-match scoring calculations.
- `backend/core/sports/drl/shared/fixtures/`: deterministic round-robin fixture generation, bye markers and result validation.
- `backend/core/sports/drl/classic/pricing/`: Classic-only player price, Magic Number and break-even calculations.
- `backend/core/sports/drl/classic/rankings/`: Classic Cup ladder calculations and configurable tiebreakers.
- `backend/core/sports/drl/draft/rankings/`: independent Draft Premiership ladder calculations.
- `backend/core/sports/drl/draft/engine/`: Draft order, snake/linear turns, pick validation and immutable draft state transitions.
- `packages/contracts/`: shared, runtime-validated API and data contracts.
- `supabase/functions/`: trusted server-side Edge Function source; deployment is separate and requires explicit approval.
- `tests/`: contract, security and deterministic engine verification.
- `docs/architecture/`: architecture decisions and ownership documentation.
- `.github/workflows/`: automated verification.

## DRL shared data flow

Provider data (when an authorised adapter is later implemented) is validated, mapped to canonical DFM player IDs and event codes, deduplicated, and packaged into a versioned source snapshot. The shared Points Engine consumes the accepted canonical statistics. Classic and Draft receive identical shared scores; their competition operations remain separate. The Classic Price Engine consumes approved score and price snapshots and remains isolated from Draft.

## Engine ownership

The DRL Points Engine and player-statistics pipeline are shared by Classic Cup and Draft Premiership. Identical player-match statistics and immutable scoring rulesets produce identical score results in both modes. The pipeline does not own provider connectivity, durable persistence or publication finalisation.

The Classic Price Engine is owned only by Classic Cup. Draft has no price engine and must not expose Classic prices, Magic Number, break-even or Classic fantasy Bank. Franchise treasury remains separate from Classic fantasy Bank.

## Architectural invariants

1. The backend is authoritative for identity, ownership, permissions, scoring, prices, balances and competition state.
2. Shared DRL player/statistic/scoring services do not own Classic or Draft competition state.
3. Classic owns its salary-cap roster, player prices, trades and fantasy Bank.
4. Draft owns its Draft Room, picks, waivers, free agents and league-specific player ownership.
5. Franchise treasury and Classic fantasy Bank are separate ledgers.
6. Private account attributes and credentials are never part of public projections.
7. Supabase migrations must have one canonical history. Existing migration state must be inspected before any migration is proposed.
8. Provider data is untrusted until validated and its permitted use is confirmed.

## Delivery sequence

M0 repository baseline; M1 contracts and data; M2 franchise vertical slice; M3 Franchise HQ; M4 shared DRL players/statistics/scoring; M5 Classic and Draft operations; M6 awards/media/economy; M7 beta and operational readiness.

## Current limitations

The Points and Classic Price engines are pure source-level calculation modules with deterministic unit tests. The statistics pipeline currently performs pure validation and normalisation only; it has no provider connector, durable history store, API runtime, scheduled ingestion or production competition integration. Proposed scoring rules and reconstructed pricing formula require authoritative mapping, historical validation and Project Owner approval before production activation. No real NRL historical data is included.

# DFM repository structure

## Purpose
This document records the initial repository foundation and current implementation boundaries. It is not a claim that all listed domains have been implemented.

## Current implementation

- `frontend/core/app/`: application bootstrap, shell and contextual navigation.
- `frontend/core/identity/`: account identity feature boundary.
- `frontend/core/franchise/`: Franchise HQ onboarding and session-only profile preview.
- `frontend/core/sports/drl/`: DRL gateway; Classic and Draft are presented as distinct modes.
- `frontend/components/`: reusable presentation components.
- `frontend/styles/`: responsive design tokens and global styles.
- `packages/contracts/`: shared, runtime-validated API and data contracts.
- `tests/`: contract and unit verification.
- `docs/architecture/`: architecture decisions and ownership documentation.
- `.github/workflows/`: automated frontend verification.

## M2 franchise vertical slice

The M2 frontend currently supports:
- franchise display-name entry;
- shared contract validation and input normalisation;
- a session-memory profile preview;
- editing the preview by returning to onboarding.

The preview is intentionally not persisted. No account identity, email, date of birth, postcode, ownership identifier, credential or franchise financial information is collected. Refreshing or leaving the page clears the preview.

There is no trusted application API in this branch yet. The frontend must not call privileged JARVIS functions directly, use a service-role key, or treat a browser-generated preview as an authoritative franchise record. Server-side authentication, ownership verification, persistence and idempotency remain integration requirements for a later approved step.

## Target backend domains

The backend will be reconciled into canonical ownership boundaries before implementation:

- `backend/core/identity/`
- `backend/core/franchise/`
- `backend/core/sports/drl/shared/`
- `backend/core/sports/drl/classic/`
- `backend/core/sports/drl/draft/`
- `backend/core/community/`
- `backend/core/media/`
- `backend/core/notifications/`
- `backend/core/history/`
- `backend/core/security/`

## Architectural invariants

1. The backend is authoritative for identity, ownership, permissions, scoring, prices, balances and competition state.
2. Shared DRL player/statistic services do not own Classic or Draft competition state.
3. Classic owns its salary-cap roster, player prices, trades and fantasy Bank.
4. Draft owns its Draft Room, picks, waivers, free agents and league-specific player ownership.
5. Franchise treasury and Classic fantasy Bank are separate ledgers.
6. Private account attributes and credentials are never part of public franchise projections.
7. Supabase migrations must have one canonical history. Existing migration state must be inspected before any migration is proposed.
8. Provider data is untrusted until validated and its permitted use is confirmed.

## Delivery sequence

M0 repository baseline; M1 contracts and data; M2 franchise vertical slice; M3 Franchise HQ; M4 shared DRL players/statistics/scoring; M5 Classic and Draft operations; M6 awards/media/economy; M7 beta and operational readiness.

## Current limitations

The frontend foundation and M2 preview do not connect to Supabase, authenticate users, persist franchise records, ingest NRL data or execute competition operations.

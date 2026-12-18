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
- `packages/contracts/`: shared, runtime-validated API and data contracts.
- `supabase/functions/`: source for trusted server-side Edge Functions, including franchise onboarding and authenticated account-profile provisioning; deployment is separate and requires explicit approval.
- `tests/`: contract and security verification.
- `docs/architecture/`: architecture decisions and ownership documentation.
- `.github/workflows/`: automated frontend verification.

## M2 franchise vertical slice and API boundary

The M2 frontend supports:
- structured primary/secondary franchise identity, abbreviation and brand colours;
- client-side input validation;
- a session-memory profile preview;
- editing the preview by returning to onboarding.

The frontend service `frontend/core/franchise/franchise.service.ts` is prepared to submit the approved identity contract using an access token from a real Supabase Auth session. The frontend now has a Supabase Auth session provider. The franchise form intentionally remains preview-only until the account-profile provisioning constraint is resolved and the Edge Function is separately deployed.

The Edge Function source at `supabase/functions/franchise-onboarding/` verifies the caller through Supabase Auth and invokes the existing `dfm_save_franchise` RPC with the caller's JWT. It does not use a service-role key or accept a client-supplied owner ID. It returns a minimal identity projection rather than the raw database row.

No production Edge Function deployment, database migration, schema change, policy change, or Cloudflare change is included in this source implementation.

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

The frontend supports email/password authentication, email confirmation handling, persisted sessions, token refresh, TOTP assurance challenges and private account-profile completion. Source for the account-profile provisioning Edge Function is present but undeployed. Its server-side service-role secret is never exposed to the browser. Franchise creation remains a local preview until profile provisioning and the franchise Edge Function are separately deployed. No competition operations or NRL data ingestion are active.

# DRL competition membership read contract

**Status:** Contract foundation only — no database query or frontend data connection is enabled.

## Purpose

Define the safe, typed response that a future authenticated read adapter can return to the DFM Competition Gateway. Classic and Draft are returned as separate mode-scoped envelopes. The client must never choose the user identity; the trusted server derives it from the verified Supabase session.

## Source-backed mode differences

| Concern | Classic | Draft |
|---|---|---|
| Membership table candidate | `dfm_drl_classic_memberships` | `dfm_drl_draft_memberships` |
| Roles | owner, commissioner, admin, member | commissioner, manager |
| Membership states | invited, active, removed | pending, active, removed |
| Active timestamp | joined_at | approved_at |
| League states | forming, active, completed, archived | setup, active, archived |

The separate role and state unions are intentional. Classic invitations are represented by the Classic membership's invited state and a separate invitation record; Draft pending membership is not silently renamed to invited.

## Security and deployment gate

The repository's 2026-12-25 verified schema baseline says the Classic league and membership tables were absent from the inspected hosted public catalog. The same baseline says repository migration candidates are not proven equivalent to deployed migrations and that the hosted migration ledger has unresolved provenance. Therefore the Classic migration in the repository is not evidence that the Classic tables are available in production.

The 2026-12-29 Stage 6 persistence audit observed the Draft league, season and membership tables in the hosted catalog. It also records that the hosted Draft league SELECT policy has an incorrect membership correlation, and that the membership SELECT policy allows a user to read their own membership or a league creator to read memberships, but does not provide ordinary active members with peer-membership visibility. The repository's later recursion-fix migration preserves that narrower policy.

No frontend direct-table query is introduced by this change. No service-role key is exposed to the browser. No production migration, policy, grant, Edge Function, Auth, Cloudflare or deployment change is authorised by this contract.

## Required adapter behaviour before wiring the UI

1. Authenticate the request and derive the subject user from the verified Supabase JWT.
2. Query Classic and Draft independently; never use a mode parameter to select a table name from untrusted input without a fixed allow-list.
3. Return only the subject user's membership projection and the minimum competition display fields.
4. Do not return email addresses, mobile numbers, dates of birth, invitation hashes, session credentials or unrelated profile fields.
5. Handle invitation/pending records without relying on a league join that RLS may hide.
6. Reject cross-mode records, duplicate membership IDs, invalid state/role combinations and invalid timestamps.
7. Return unavailable/error states without fabricating an empty competition list.
8. Do not expose removed memberships as active competition choices. Product decisions may later decide whether to display a separate history section.

## Current integration decision

The membership contract and regression checks are ready as a stable boundary. The read adapter and UI connection remain blocked until the Classic schema provenance/deployment discrepancy is resolved and Draft membership/league RLS visibility is corrected and verified in an isolated authenticated PostgreSQL/Supabase runtime. Do not point the frontend at the repository-only Classic migration or treat the Draft catalog presence as sufficient proof of safe access.

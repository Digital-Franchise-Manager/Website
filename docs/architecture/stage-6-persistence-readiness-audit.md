# Stage 6 — Persistence Readiness Audit

**Captured:** 2026-12-29  
**Repository:** `Digital-Franchise-Manager/Website`  
**Supabase project inspected:** DFM project `cohwbhtgqsyofvnhkqby` (read-only)  
**Scope:** DRL Classic/Draft transaction persistence and the prerequisites for safe isolated verification.

## Executive result

Stage 6 is **not complete**. The existing Draft trade lifecycle has database-backed operations, but the broader persistence contract is not implemented. Classic trade persistence, Draft waiver persistence, competition-settings persistence, and a common durable command receipt/event ledger were not present in the inspected public schema.

No production database write, migration, policy/grant change, Auth change, Edge Function deployment, Cloudflare change, or production deployment was performed during this audit.

## Read-only production observations

The Supabase project reported `ACTIVE_HEALTHY`. Its branch listing contained only the default `main` branch; that branch reported `MIGRATIONS_FAILED`. The hosted migration ledger returned 20 entries. This is consistent with the repository's migration reconciliation warning: 17 hosted versions have no exact local migration filename, including nine unrecovered original sources and eight version-mismatched candidates; three filename-version matches remain content-unverified. The manifest is a historical snapshot and is not a live schema or deployment record.

The inspected public schema contained these relevant DRL tables:

- Draft: `dfm_drl_draft_leagues`, `dfm_drl_draft_seasons`, `dfm_drl_draft_memberships`, `dfm_drl_draft_participation`, `dfm_drl_draft_player_ownership`, and `dfm_drl_draft_trade_proposals`.
- Shared player positions: `drl_player_positions`.

The inspected public table inventory did **not** contain the Classic league/membership tables from repository migration candidate `20261224120000_dfm_drl_classic_league_membership.sql`, nor the DPP assessment/evidence/event tables from repository candidate `20261225000100_drl_dpp_assessments.sql`. No Draft waiver claim/batch tables or competition-settings persistence tables appeared in the inspected public inventory. This is a scoped catalog observation, not proof about objects in uninspected schemas or external services.

## Existing Draft trade routines

Read-only `pg_proc` inspection found four Draft trade lifecycle routines:

- `dfm_drl_draft_accept_trade(uuid)`
- `dfm_drl_draft_cancel_trade(uuid)`
- `dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`
- `dfm_drl_draft_decline_trade(uuid)`

All four were reported as `SECURITY DEFINER`, owned by `postgres`, with an ACL showing execution for `authenticated` and the owner. The inspected definitions use `auth.uid()`, fully qualified table references, and an empty search path. Acceptance locks the proposal and season, checks active participants and ownership, serializes season ownership work with an advisory transaction lock, transfers player ownership, and updates proposal status within one database transaction.

These routines are a useful existing Draft persistence boundary. They do not, by themselves, implement the shared command envelope's durable idempotency receipt, payload-digest mismatch conflict, or immutable transaction-event contract. Counter/decline/cancel/accept semantics must remain Draft-specific. Their grants and complete behaviour still require isolated negative and concurrency tests before extending or wrapping them.

## High-priority RLS finding

The live read policy named `Draft league members and creator can read leagues` was returned with this membership predicate:

```sql
m.league_id = m.id
and m.user_id = (select auth.uid())
and m.status = 'active'
```

The predicate compares the membership row's `league_id` to that same membership row's `id`; it does not correlate the membership's `league_id` to the league row being read. As written, the active-member branch cannot correctly establish membership in the target league. The creator branch remains separate.

This is a concrete source-of-truth defect to reproduce and correct in an isolated test database. Do not patch the live policy directly as part of this audit. The original hosted migration SQL is not fully recovered, the preview branch is in a failed migration state, and no disposable authenticated Postgres runtime is currently established. A forward-fix migration must be generated and tested against a verified schema before any deployment request.

## Stage 6 implementation gates

1. Recover original migration SQL from a trusted authoring backup, or obtain a provenance-documented schema-only export and reconcile every hosted migration entry. Do not rename or fabricate historical migration files.
2. Establish a disposable, $0-cost PostgreSQL/Supabase-compatible test runtime with synthetic Auth users, repeatable reset, and the exact relevant schema. Do not use the production project as the test runtime.
3. Reproduce the Draft league RLS membership predicate finding and add positive/negative tests for member, non-member, creator, removed member, and cross-league access.
4. Security-review all existing Draft `SECURITY DEFINER` routines and their effective grants, including caller identity, role checks, search path, row locks, and concurrent ownership changes.
5. Design mode-isolated persistence for Classic trades, Draft waiver claims/batches, and competition settings. Define actor derivation, league/season scope, idempotency uniqueness, payload digest, optimistic versions, immutable audit events, locking, RLS, grants, and retention before writing migrations.
6. Implement trusted server adapters that derive the actor from a verified Supabase session and re-check membership/commissioner authority inside the database transaction. Never trust client-supplied actor, role, or membership claims.
7. Test same-key/same-payload replay, same-key/different-payload conflict, cross-account and cross-league denial, concurrent ownership races, expired/locked trades, settings version conflicts, and atomic state-plus-audit rollback.
8. Wire the frontend only after isolated integration and security tests pass. Keep Classic and Draft command paths and data ownership separate.

## Explicitly out of scope for this audit

No production migrations or SQL writes; no Supabase branch creation (the available branch is already in a failed migration state); no policy/grant modifications; no Edge Function deployment; no Cloudflare changes; no production deployment. The existing Stage 6 Edge Function remains a Draft command transport/authentication boundary, not a universal transaction persistence implementation.

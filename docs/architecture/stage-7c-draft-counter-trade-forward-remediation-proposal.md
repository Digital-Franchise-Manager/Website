# Stage 7C — Draft counter-trade forward-remediation proposal

## Decision and deployment boundary

This is a design proposal only. It is not an executable migration and is not permission to change the hosted database.

The hosted migration ledger and repository source history remain unreconciled: the latest read-only ledger query returned 20 hosted entries, while the reconciliation evidence records 9 unrecovered original SQL sources, 8 version-mismatched candidates, 3 filename-version matches whose content is unverified, and zero candidates proven equivalent to the SQL originally deployed. Do not replay or rename historical migration files, synthesize placeholders, edit the hosted ledger, or bulk-push migrations.

A future forward-only migration must be generated with `supabase migration new <descriptive_name>` in a controlled local Supabase CLI environment after the baseline/source reconciliation gate is met. Do not invent a timestamp or commit a guessed migration version. Supabase CLI v3 is local-first and changes hosted-targeting behaviour; verify the installed CLI version and command help, and explicitly target a hosted environment only under a separate Project Owner approval.

## Fresh hosted evidence — 2026-12-29

The following facts were confirmed using read-only Supabase queries:

- PostgreSQL major version: 17 (from the existing project inspection).
- Hosted migration ledger: 20 entries; latest observed version `20261222183959`.
- Live function signature: `public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`.
- Return type: `jsonb`.
- Function properties: `SECURITY DEFINER`, owner `postgres`, empty `search_path`.
- The function authenticates via `auth.uid()`, locks the original proposal `FOR UPDATE`, requires `pending`, checks the recipient membership is active, locks the active/unlocked season `FOR UPDATE`, takes a season-scoped transaction advisory lock, checks player ownership, inserts a counter proposal, marks the original `countered`, and returns JSON containing `trade_id`, `countered_trade_id`, and `status`.
- Effective EXECUTE grants previously checked: `authenticated` allowed; `anon` and `service_role` denied.

### Confirmed missing checks in the live counter RPC

1. **Array overlap:** no check rejects a player ID present in both `p_offered_player_ids` and `p_requested_player_ids`.
2. **Original expiry:** no check reads `original.expires_at` before creating the counter.
3. **Original sender status:** the sender membership is not revalidated as active at counter time.
4. **Participation:** unlike the live accept RPC, the counter RPC does not check that both memberships are registered in the same Draft season's participation table.

The recipient lookup also omits an explicit `league_id = original.league_id` predicate. The live composite foreign key ties the recipient membership ID to the proposal league, so this is not currently a demonstrated cross-league bypass; adding the explicit predicate is still appropriate defence in depth and makes the authorization condition self-contained.

### Relevant live constraints

- Proposal sender and recipient are distinct.
- Proposal has non-empty offered/requested arrays and disallows NULL array elements.
- Proposal expiry must be later than proposal creation.
- Proposal status is constrained to pending/accepted/declined/countered/cancelled/expired.
- Composite foreign keys bind proposal sender, recipient and season to the proposal's league.
- Membership has unique `(id, league_id)`; membership status is pending/active/removed.
- Ownership has composite foreign keys binding membership and season to the same league.
- Ownership release time cannot precede acquisition time.

These constraints protect relational integrity but do not replace runtime membership-status, participation-status, expiry, or array-overlap checks.

## Proposed forward-only function behaviour

The migration should replace only the existing counter RPC body while preserving its exact public signature and JSON response contract. Do not change Classic trade functions or Draft accept/cancel/decline behaviour as part of this narrow fix.

Recommended transaction flow:

1. Require non-null `auth.uid()`.
2. Validate both input arrays are non-empty, contain no duplicates, and have no intersection. Keep the existing future counter-expiry validation.
3. Lock the original proposal row `FOR UPDATE`; fail if missing or not pending.
4. Resolve and validate the recipient membership using all of: original recipient membership ID, original league ID, actor user ID, and active status.
5. Resolve and validate the original sender membership using original sender membership ID, original league ID, and active status.
6. Lock both participant membership rows in a deterministic ID order while validating them. This prevents a concurrent membership-status update from slipping between the active check and counter insertion; use a consistent lock order to reduce deadlock risk. Re-check the actor-to-recipient mapping after acquiring the locks.
7. Lock the original season row `FOR UPDATE`; require active status and `trade_locked = false`.
8. If the original proposal has expired, update it to `expired` with `responded_at = now()` and return an expired JSON result. Do not raise after writing this state, because an exception would roll the update back.
9. Verify both sender and recipient are registered in `dfm_drl_draft_participation` for the original season, matching the acceptance RPC's current eligibility rule.
10. Acquire the existing season-scoped transaction advisory lock.
11. Verify offered players are currently owned by the acting recipient membership and requested players by the original sender membership, constrained by original league and season, with `released_at IS NULL`.
12. Insert exactly one counter proposal with the existing participant direction, original league/season, player arrays, expiry, and `countered_by_trade_id = original.id`.
13. Mark the original proposal `countered` and set `responded_at`.
14. Return the existing JSON contract unchanged: `trade_id`, `countered_trade_id`, `status: pending`.

The exact order of membership and participation row locking must be checked against the full set of Draft membership/participation mutation RPCs before implementation. If those operations take locks in a different order, align the order or document and test the deadlock strategy.

## Security and compatibility requirements

- Preserve `SECURITY DEFINER` only because this existing RPC relies on privileged table access; keep `SET search_path TO ''` and schema-qualify every non-catalog object.
- Do not use user-editable Auth `user_metadata` for authorization.
- Preserve the existing explicit grants: revoke `PUBLIC` and `anon`, retain EXECUTE for `authenticated`; verify effective ACLs after local test.
- Preserve the exact function name, argument types, return type, JSON keys and existing error identifiers unless a separately reviewed API change is required.
- Keep all queries explicitly constrained to the original league and season.
- Do not change table ownership, RLS policies, default privileges, service roles, or unrelated Draft RPCs in this remediation.
- Do not introduce new tables, extensions, paid branches, or paid infrastructure.

## Required disposable PostgreSQL 17 regression matrix

The existing synthetic contract tests cover overlap, expired proposal, inactive sender, cross-league ownership, valid counter, transaction rollback, and two-session row-lock contention. They do not execute the hosted function.

Before a future migration is considered ready, expand the disposable fixture to cover the proposed complete contract:

| Case | Expected result |
|---|---|
| Empty offered/requested array | Reject; no writes |
| Duplicate within either array | Reject; no writes |
| Same player in both arrays | Reject; no writes |
| Original proposal missing | `trade_not_found` |
| Original proposal not pending | `trade_not_pending` |
| Caller is not active recipient in original league | `not_authorised` |
| Original sender removed or pending | Reject; no counter |
| Either participant not registered in season | `trade_participant_not_registered` |
| Original season missing/inactive/trade-locked | `draft_trade_lockout` |
| Original proposal expired | Mark original expired; no counter |
| Offered/requested player not owned in exact league/season | Reject; no writes |
| Valid counter | One counter row; original countered |
| Error after insert before original update | Entire transaction rolls back |
| Two concurrent counter attempts | One winner; one non-pending rejection |
| Membership removal races with counter | Locking yields a serial outcome; no counter to inactive member |
| Season trade-lock races with counter | Season row lock yields a serial outcome |
| Existing JSON response and grants | Contract and effective ACL unchanged |

Use real UUID-shaped fixture IDs and the hosted column types in the disposable schema. Add concurrency cases with independent database sessions and deterministic test-only hooks; never add artificial sleeps to production RPC code. Distinguish the fixture from hosted-RPC integration in CI names and documentation.

## Required pre-deployment gates

1. Recover or formally close out the migration-source provenance gaps without fabricating history.
2. Capture a fresh schema/function/grant/constraint snapshot and compare it to the proposal.
3. Reconcile all Draft lifecycle RPCs and membership/participation mutation lock ordering.
4. Generate a uniquely timestamped migration with the supported CLI command; do not hand-author a migration version.
5. Apply and test only in a genuinely disposable local PostgreSQL/Supabase-compatible environment first.
6. Run positive, negative, rollback, concurrency, ACL, RLS, and Supabase security-advisor checks.
7. Review migration idempotency, lock duration, expected row counts, and a recovery/containment plan.
8. Obtain separate explicit Project Owner approval before any hosted migration execution.

## Explicit non-actions

This Stage 7C document was prepared from read-only hosted evidence and repository source inspection. No hosted SQL, migration ledger, RLS policy, grant, Auth setting, Edge Function, Cloudflare configuration, or deployment was changed. No paid Supabase branch or service was created.

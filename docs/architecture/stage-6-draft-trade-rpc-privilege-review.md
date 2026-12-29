# Stage 6 Draft trade RPC and database privilege review

**Review date:** 2026-12-29  
**Scope:** Read-only inspection of the live Draft trade RPC definitions, effective grants, relevant table constraints, RLS policies, indexes and default privileges.  
**Production changes:** None. No RPCs were invoked, no rows were changed, and no grants, policies, Auth settings, migrations or deployments were modified.

## Executive summary

The four deployed Draft trade RPCs use several sound controls: they derive the actor from `auth.uid()`, run as `SECURITY DEFINER` with an empty `search_path`, schema-qualify database objects, lock the trade row, and validate membership/ownership before performing trade transitions. The acceptance path additionally locks the season, serializes season-level ownership transfer, checks both participants are registered, validates current ownership and roster limits, and rejects overlapping player arrays.

The review identified two follow-up areas:

1. **High-priority privilege configuration finding:** the `authenticated` role has effective PostgreSQL `TRUNCATE` privilege on exactly six of 36 public base tables. All six are the core Draft tables. `anon` has no effective `TRUNCATE` privilege on public base tables. PostgreSQL `TRUNCATE` is not governed by row-level security, so the six table policies do not constrain that privilege.
2. **Draft counter-offer validation gaps:** the counter RPC does not reject a player ID appearing in both counter arrays, does not check whether the original proposal has already expired, and does not explicitly require the original sender membership to remain active and registered when creating the counter. Acceptance later revalidates ownership, active memberships, registration and cross-array overlap, which limits the ability of a malformed counter to complete as a valid trade, but it does not prevent creation of an invalid or stale pending counter proposal.

These are catalog/static-inspection findings, not proof that a remote user can execute arbitrary SQL through the browser API. No destructive statement was attempted. The privilege issue requires a separate, reviewed grant-remediation change; it must not be silently changed as part of this documentation review.

## 1. Live RPC inventory and common controls

The four inspected functions are:

- `public.dfm_drl_draft_accept_trade(uuid)`
- `public.dfm_drl_draft_cancel_trade(uuid)`
- `public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`
- `public.dfm_drl_draft_decline_trade(uuid)`

All four currently report:

- `SECURITY DEFINER`
- owner `postgres`
- function configuration `search_path=""`
- EXECUTE granted to `authenticated`
- no EXECUTE grant to `anon` or `PUBLIC` in the inspected ACL

The functions derive the actor from `auth.uid()` and reject a null actor. Referenced tables and functions are schema-qualified. The current function grants are consistent with the intended authenticated application command boundary; do not revoke them merely to silence a generic security-advisor warning.

## 2. Per-RPC static review

### 2.1 Accept trade

**Positive controls observed**

- Locks the target trade proposal using `FOR UPDATE`.
- Requires pending status.
- Rejects duplicate IDs within either player array and rejects overlap between offered and requested arrays.
- Resolves both memberships against the proposal's league and requires active status.
- Requires the caller to be the recipient.
- Locks the matching season and requires active, unlocked trade state.
- Marks an expired proposal expired and returns without transferring players.
- Requires both participants to be registered for the season.
- Acquires a season-scoped transaction advisory lock before checking and transferring ownership.
- Rechecks current ownership for every offered/requested player.
- Enforces the configured maximum roster size when present.
- Releases old ownership, inserts replacement ownership, and marks the proposal accepted in the same database transaction.

**Remaining test requirement**

Run concurrent accept/cancel/decline/counter scenarios in a verified disposable database. Confirm one terminal transition at most and no duplicate active ownership. The live function was inspected, not executed as an end user.

### 2.2 Cancel trade

**Positive controls observed**

- Locks the proposal row.
- Requires pending status.
- Resolves the sender membership using the proposal's league and active status.
- Requires the caller to be the sender.
- Updates the proposal to cancelled within the transaction.

**Follow-up**

The function does not independently check season status, trade lock or proposal expiry. This appears to be a lifecycle consistency question rather than an ownership-transfer bypass: cancellation changes only proposal state. Decide and document whether cancellation should remain available after a season lock or expiry. Test competing cancel/accept/decline calls.

### 2.3 Decline trade

**Positive controls observed**

- Locks the proposal row.
- Requires pending status.
- Resolves the recipient membership using the proposal's league and active status.
- Requires the caller to be the recipient.
- Updates the proposal to declined within the transaction.

**Follow-up**

Like cancellation, decline does not independently check season status, trade lock or proposal expiry. Decide whether expired/locked proposals should be explicitly transitioned to `expired` instead of being declined. Test competing decline/accept/cancel calls.

### 2.4 Counter trade

**Positive controls observed**

- Requires an authenticated actor.
- Requires non-empty offered and requested arrays.
- Requires the new counter expiry to be in the future.
- Rejects duplicate IDs within each individual array.
- Locks the original proposal and requires pending status.
- Requires the caller to be the active recipient membership.
- Locks the matching season and requires active, unlocked trade state.
- Acquires the season-scoped transaction advisory lock.
- Checks offered players against the actor's current ownership and requested players against the original sender's ownership.
- Creates a new pending counter proposal and marks the original proposal countered atomically.

**Follow-up validation gaps**

- The live function does not reject overlap between `p_offered_player_ids` and `p_requested_player_ids`. The acceptance RPC does reject overlap, so this can create a counter proposal that later cannot be accepted.
- The live function does not compare the original proposal's `expires_at` with the current time before countering it. A stale proposal that remains pending can therefore be countered after its deadline, subject to the season still being active and unlocked.
- It checks that the actor's membership is active, but it does not explicitly require the original sender membership to remain active and registered when creating the counter. It checks the sender's current player ownership instead. The acceptance RPC later requires both memberships active and both participants registered, but a counter can be created toward a sender who is no longer eligible.
- It does not explicitly check the season's `max_roster_size` for the proposed counter. The acceptance RPC rechecks roster limits before any transfer, so this is primarily an early-validation and user-experience consistency gap, not evidence that acceptance bypasses the roster limit.
- It does not implement a durable command receipt/idempotency key. A client retry after a successful counter whose response was lost will encounter the original trade as non-pending and will not receive the already-created counter ID from this RPC.

**Recommended source-level correction for a future reviewed migration**

Before inserting a counter proposal, validate the original expiry, require both memberships to be active and registered in the target season, reject cross-array overlap, and return a deterministic conflict/expired result for invalid lifecycle states. Consider a durable idempotency receipt if clients need safe retry after ambiguous network outcomes. These changes require an isolated database integration test and a verified migration baseline before deployment.

## 3. Effective table privilege finding

A read-only effective-privilege query over all 36 public base tables returned:

| Role | Public base tables with effective TRUNCATE |
|---|---:|
| authenticated | 6 |
| anon | 0 |

The six tables are:

- `dfm_drl_draft_leagues`
- `dfm_drl_draft_memberships`
- `dfm_drl_draft_participation`
- `dfm_drl_draft_player_ownership`
- `dfm_drl_draft_seasons`
- `dfm_drl_draft_trade_proposals`

All six have RLS enabled. The effective privilege check also confirmed that `authenticated` has `TRUNCATE`, `TRIGGER` and `REFERENCES` on these tables. Ordinary row-level policies do not constrain PostgreSQL `TRUNCATE`. The direct DML grants differ by table and remain subject to RLS where applicable.

The inspected default ACL entries include a `postgres` owner rule for public tables that grants `Dxtm` to `anon`, `authenticated` and `service_role`; these privilege letters correspond to DELETE, TRUNCATE, REFERENCES and TRIGGER. Existing table ACLs show the same non-row privileges on the six Draft tables. The `supabase_admin` default ACL is broader and must be evaluated separately before any global default-privilege change.

**Interpretation:** this is a real database-role privilege exposure in the catalog. It is not proof that a normal Supabase browser client can submit arbitrary SQL or invoke `TRUNCATE` through PostgREST. However, the role has a capability that bypasses RLS if it is reachable through any SQL execution path. It should not be treated as harmless merely because no ordinary table DELETE grant is present.

**Required remediation gate**

- Do not test `TRUNCATE` against production.
- Do not issue an immediate production revoke from this review.
- First determine the intended Supabase role-grant baseline and whether any trusted SQL execution path can run arbitrary statements as `authenticated`.
- Prepare a narrowly scoped forward migration to revoke unnecessary `TRUNCATE`, `TRIGGER` and `REFERENCES` privileges from browser roles on the six Draft tables, and review the default privileges responsible for future tables.
- Check application behaviour and service-role/trusted RPC dependencies in a free isolated database before applying the migration.
- Re-run effective privilege queries across all public tables after any separately approved grant change.

## 4. Relevant constraints, policies and indexes

The live catalog confirms:

- Membership status is constrained to pending, active or removed.
- Active memberships require `approved_at`.
- Membership identity is unique by league/user and league/franchise user.
- Participation is unique by season/membership and constrained to registered or withdrawn.
- Trade proposals require distinct sender and recipient memberships, non-empty player arrays, no NULL array elements, and expiry after creation.
- Active player ownership is protected by a unique partial index on `(season_id, player_id)` where `released_at IS NULL`.
- Ownership, participation and trade proposal tables have RLS enabled.
- The trade proposal insert policy requires an active sender and recipient, registered participation for both in the same active/unlocked season, and pending initial state.
- Trade proposal read policy scopes visibility to sender/recipient membership users.
- The trade proposal table does not grant authenticated UPDATE or DELETE; state transitions are performed through the security-definer RPCs.

The unique active-owner index is an important database-level backstop for single-owner invariants. It does not replace the need for transaction and concurrency tests.

## 5. Required isolated tests

Add these cases to the existing DBSEC plan before any production remediation:

1. Verify effective table privileges for `anon`, `authenticated`, `service_role` and owner roles on all six Draft tables.
2. Verify browser-role SQL execution capabilities through the actual exposed API surface without issuing destructive statements against production.
3. Counter a proposal after its original expiry and require deterministic rejection/expiry handling.
4. Counter with the same player in both arrays and require rejection at counter creation.
5. Counter after the original sender membership becomes removed or the sender is withdrawn from the season; require rejection.
6. Retry a counter command after simulating a lost response and define the required idempotent outcome.
7. Race accept, cancel, decline and counter operations against the same proposal.
8. Race two trades involving the same player and confirm the unique active-owner index and transaction locks prevent double ownership.
9. Verify trade lockout and season status changes racing against acceptance/countering.
10. Confirm no forbidden state changes occur on any rejected call.

All database execution remains blocked until the schema provenance and free isolated runtime gates in `database-security-verification-plan.md` are satisfied.

## 6. Safety and next actions

This review is documentation-only. It does not authorise or perform:

- production grant revocations or changes to default privileges;
- production RLS policy changes;
- replacement or recreation of deployed RPCs;
- migration replay or repair against the hosted database;
- Auth, Storage, Edge Function, Cloudflare or deployment changes.

Next safe engineering steps are to add source-contract tests for the counter validation requirements, design a disposable schema fixture that models the six Draft tables and grants, and prepare (but do not apply) a proposed grant-remediation migration for review. Any live database remediation remains a separately gated action after provenance and isolated testing are established.


## 7. Live function versus repository migration discrepancy (verified 2026-12-29)

A follow-up comparison queried the deployed function definition directly from the live Supabase catalog and compared it with the repository file `supabase/migrations/20261222133000_dfm_drl_draft_trade_responses.sql`.

The repository migration source contains:
- a cross-array overlap guard using `p_offered_player_ids && p_requested_player_ids`;
- a check of `original.expires_at` that marks the original proposal expired and returns before creating a counter.

The currently deployed live function definition contains neither of those two guards. The live function still checks that the *new counter expiry* is in the future, but that is not the same as checking whether the original proposal has expired.

This means the repository's existing Node source-contract tests correctly pass against the checked-in migration file while not proving that production has those same guards. The repository migration reconciliation record also states that candidate source files are not proven equivalent to the original hosted SQL. Do not infer when or why the live function diverged, and do not apply or replay the candidate migration to production to try to repair it.

**Corrected implementation priority:** a separately reviewed forward migration should bring the live function into line with the intended checks, but only after the current live definition, function dependencies, migration ledger and a verified isolated schema have been reconciled. Until then, record the two guards as present in repository candidate source but absent from the inspected deployed function.

The live counter function also does not explicitly revalidate that the original sender membership is still active and registered before creating the counter. Acceptance performs later participant checks, but the counter-creation path should validate both parties' current eligibility.

## 8. Privilege remediation test scope

A disposable PostgreSQL regression fixture is being added to demonstrate two facts without connecting to production:
1. RLS does not prevent a role with table-level `TRUNCATE` privilege from truncating an RLS-enabled table.
2. Revoking `TRUNCATE` from a browser role and removing the corresponding owner-specific default privilege prevents that capability on subsequently created test tables.

This fixture is a PostgreSQL semantics test only. It is not a reproduction of the complete Supabase role graph, and it does not prove that the browser-facing PostgREST API exposes arbitrary SQL execution. It must not be represented as a live exploit test or as evidence that the production grants have been fixed.

# Stage 7E — Draft counter-trade concurrency and participation test plan

## Scope

This stage defines the next disposable PostgreSQL 17 regression increment. It does not implement or deploy a replacement RPC. The existing fixture is a synthetic contract model, not a hosted-function integration test.

## Verified starting point

The existing CI fixture at `tests/db/draft-counter-trade-contract-regression.sql` currently models:

- Membership identity, league, user and active/pending/removed status.
- Trade proposals and player ownership.
- Non-empty arrays, duplicate rejection and offered/requested overlap rejection.
- Recipient authorization and active original-sender validation.
- Original proposal expiry and persisted expired state.
- Exact league/season ownership checks.
- Successful counter insertion and original-proposal transition.
- Atomic rollback using a test-only trigger that fails after insert.
- A separate two-session race where both attempts contend on the same original proposal row; one wins and one receives `trade_not_pending`.

The fixture does not currently model a season table, participation rows, membership row locks, or a race against membership/season state changes.

## Required fixture additions

### 1. Season state

Add a season relation with, at minimum, a stable identifier, league identifier, status, and `trade_locked` boolean. Use the exact hosted status values and types only after retrieving the current live schema definition and relevant migration evidence. Do not invent enum values or claim fixture fidelity until compared.

Negative cases:
- Missing season.
- Season not active.
- Season trade-locked.

Each rejection must leave the original proposal pending and create no counter.

### 2. Draft participation

Add a participation relation keyed by season and membership, with the same uniqueness and foreign-key semantics as the hosted table once verified.

Negative cases:
- Sender not registered in the proposal's season.
- Recipient not registered in the proposal's season.
- Membership is registered in a different season only.
- Participation belongs to another league, where the hosted schema permits that distinction.

Expected outcome: reject the counter and perform no writes. Keep the expected error identifier aligned with the hosted acceptance RPC only after confirming its exact current implementation.

### 3. Membership locking and state transition race

The counter operation must validate and lock both participant membership rows before relying on active status. The intended invariant is serializability with the membership-removal operation:

- If the counter obtains the relevant membership locks first and commits while both memberships are active, the later removal may proceed.
- If removal commits first, the counter must observe the inactive/removed state and reject.
- No counter may commit on the basis of an active-state check that became stale before the counter's write.

Before selecting the lock order, inspect every Draft membership and participation mutation RPC and record its row-lock order. A deterministic ascending membership-ID order is a candidate only if it is compatible with the existing mutation paths. Do not assume it is safe without that comparison.

### 4. Season lock race

The counter must serialize with a concurrent season trade-lock transition:

- If the counter obtains the season row lock first, it may commit under the active/unlocked state; the subsequent lock transition then commits.
- If the season lock transition commits first, the counter must reject.
- No counter may commit against a trade-locked season state that was already committed before the counter acquired its season lock.

Use independent sessions and deterministic coordination. Avoid production sleeps or test-only hooks in production SQL. Test-only barriers may be implemented in the disposable fixture, isolated from all application migrations.

## Concurrency harness requirements

The existing proposal-row race uses a test-only trigger and two independent psql processes. Keep that regression intact.

For new races, use explicit session coordination rather than timing assumptions wherever practical. The test should prove which transaction holds which row lock before releasing the competing transaction. Record:
- Session A and B start conditions.
- Lock acquisition order.
- The state transition each session attempts.
- Which transaction commits first.
- The second transaction's observed state and outcome.
- Final row counts and final membership/season/proposal state.

For every race, assert exactly one valid serial outcome. A passing test must not rely solely on a particular process finishing first due to scheduler timing.

## Regression matrix

| Test | Expected invariant |
|---|---|
| Both participants participate in same season | Counter may proceed if all other checks pass |
| Sender participation missing | Reject; no counter row |
| Recipient participation missing | Reject; no counter row |
| Participation only in another season | Reject; no counter row |
| Season missing | Reject; no writes |
| Season inactive | Reject; no writes |
| Season trade-locked | Reject; no writes |
| Membership removal commits before counter validation | Counter rejects |
| Counter holds membership locks before removal | Counter commits; removal serializes after it |
| Season lock commits before counter validation | Counter rejects |
| Counter holds season lock before season lock transition | Counter commits; season transition serializes after it |
| Two counters on same proposal | One counter only; second is non-pending |
| Failure after counter insert | Insert and original transition both roll back |

## Schema-fidelity gate

Before calling this fixture a PostgreSQL 17 schema regression, compare its definitions with a fresh read-only snapshot of the hosted:
- `dfm_drl_draft_memberships`
- `dfm_drl_draft_seasons`
- `dfm_drl_draft_participation`
- `dfm_drl_draft_trade_proposals`
- `dfm_drl_draft_player_ownership`

Capture column types, nullability, primary/unique keys, foreign keys, checks, indexes, RLS state, function signatures and grants. The hosted schema inspection remains read-only. Do not copy secrets or user data into CI fixtures.

## Lock-order review gate

Inspect the complete set of Draft functions that mutate:
- Membership status or membership lifecycle.
- Season status or `trade_locked`.
- Participation rows.
- Proposal status and player ownership.

For each function, document the order in which it locks proposal, membership, season, participation and ownership rows, plus advisory locks. Identify any cycle before implementing a lock strategy. Do not infer that the counter RPC's current proposal → season → advisory sequence is universally safe.

## CI integration and naming

Keep the fixture job explicitly named as a disposable PostgreSQL 17 regression. The job must not be described as hosted Supabase integration. Continue using an ephemeral CI PostgreSQL service and no production credentials.

The test runner should fail on any unexpected error identifier, unexpected commit, extra counter row, or invalid final state. Preserve the existing frontend/typecheck/build and Cloudflare dry-run jobs. The production deployment gate must remain approval-controlled.

## Explicit non-actions

- No executable Supabase migration is created in this stage.
- No hosted function, schema, RLS policy, grant, migration ledger, Auth setting or Edge Function is changed.
- No Cloudflare configuration or deployment is changed.
- No paid Supabase branch or other paid infrastructure is created.
- The migration provenance hold remains: 20 hosted ledger entries, 17 without exact local source, and no recovered candidate proven equivalent to the originally deployed SQL.

A future implementation must follow the source-reconciliation gate, use a supported Supabase CLI-generated migration version, pass the expanded disposable tests, and receive separate explicit Project Owner approval before any hosted execution.

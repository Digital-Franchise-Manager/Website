# Stage 7F — Read-only Draft lifecycle lock-order audit

## Scope and safety

This document records a read-only inspection of the hosted Draft schema and public Draft RPC inventory on 2026-12-29. No hosted SQL, data, grants, RLS, migration ledger, Auth setting, Edge Function, Cloudflare configuration, or deployment was changed.

Project ref: `cohwbhtgqsyofvnhkqby`.

This is not an executable migration and does not resolve the historical migration-source provenance gap.

## Hosted Draft RPC inventory

A catalog query for public functions named `dfm_drl_draft_%` returned exactly four functions:

- `dfm_drl_draft_accept_trade(uuid)`
- `dfm_drl_draft_cancel_trade(uuid)`
- `dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`
- `dfm_drl_draft_decline_trade(uuid)`

No public function matching the inspected `dfm_drl_draft_%` naming pattern for membership mutation, participation mutation, or season mutation was returned.

This does not prove that no such mutation path exists elsewhere. Table writes may be performed through other RPC names, Edge Functions, privileged service paths, or other schemas. A complete lock-order decision therefore remains blocked pending broader mutation-path inventory.

## Confirmed live schema fields

Read-only `information_schema.columns` inspection confirmed the following relevant fields and types:

### Membership — `dfm_drl_draft_memberships`

- `id uuid NOT NULL`
- `league_id uuid NOT NULL`
- `user_id uuid NOT NULL`
- `franchise_user_id uuid NOT NULL`
- `membership_role text NOT NULL DEFAULT 'manager'`
- `status text NOT NULL DEFAULT 'pending'`
- `created_at timestamptz NOT NULL DEFAULT now()`
- `approved_at timestamptz NULL`

### Season — `dfm_drl_draft_seasons`

- `id uuid NOT NULL`
- `league_id uuid NOT NULL`
- `season_name text NOT NULL`
- `status text NOT NULL DEFAULT 'setup'`
- `starts_at timestamptz NULL`
- `ends_at timestamptz NULL`
- `started_at timestamptz NULL`
- `created_at timestamptz NOT NULL DEFAULT now()`
- `trade_locked boolean NOT NULL DEFAULT false`
- `max_roster_size integer NULL`

### Participation — `dfm_drl_draft_participation`

- `id uuid NOT NULL`
- `league_id uuid NOT NULL`
- `season_id uuid NOT NULL`
- `membership_id uuid NOT NULL`
- `status text NOT NULL DEFAULT 'registered'`
- `registered_at timestamptz NOT NULL DEFAULT now()`

### Trade proposal

The proposal table uses UUID identifiers and league, season, sender-membership and recipient-membership UUID references; offered/requested arrays are non-null text arrays; status is non-null text defaulting to pending; expiry is non-null timestamptz; response and acceptance timestamps are nullable.

### Player ownership

Ownership uses UUID identifiers and league, season and membership references; player ID is text; acquisition is non-null timestamptz defaulting to now; release time is nullable.

This list is a column-level summary, not a complete constraint/index/trigger inventory.

## Observed function lock sequence

### Accept trade

The hosted `dfm_drl_draft_accept_trade` body was inspected. Its visible sequence is:

1. Lock proposal row `FOR UPDATE`.
2. Validate pending status, arrays, and active sender/recipient membership status (membership SELECTs are not row locks).
3. Lock season row `FOR UPDATE`.
4. Check season active and not trade-locked.
5. Check both participants have `registered` participation for the season.
6. Acquire season-scoped transaction advisory lock.
7. Validate ownership and roster limit.
8. Update ownership rows, insert ownership rows, and update proposal status.

### Counter trade

The hosted `dfm_drl_draft_counter_trade` body sequence is:

1. Lock original proposal row `FOR UPDATE`.
2. Validate pending status and resolve active recipient membership (membership SELECT is not a row lock; query does not explicitly constrain league ID).
3. Lock season row `FOR UPDATE`.
4. Check season active and not trade-locked.
5. Acquire season-scoped transaction advisory lock.
6. Validate ownership.
7. Insert counter proposal and update original proposal.

The live counter function does not currently check original sender active status, participation registration, or original proposal expiry, and it does not reject offered/requested array intersection. These are previously recorded Stage 7C findings.

### Cancel and decline

Both functions lock the proposal row first, then read the relevant active membership without `FOR UPDATE`, then update the proposal. Neither acquires the season row lock or season advisory lock in the inspected body.

## Lock-order conclusion

The four inspected RPCs show proposal-first locking. Accept and counter then lock season and take a season advisory transaction lock. None of the four visibly locks membership or participation rows with `FOR UPDATE`.

Therefore:

- The current evidence does not establish a lock order for membership status mutation.
- The current evidence does not establish a lock order for participation mutation.
- The current evidence does not establish a lock order for season status/trade-lock mutation outside the accept/counter reads.
- A deterministic membership-lock sequence cannot yet be approved.
- The Stage 7E race plan must not assume that ascending membership UUID order is compatible with all mutation paths.

## Required next read-only audit

Search all public and non-public schemas for functions and triggers that can mutate these five tables:

- `dfm_drl_draft_memberships`
- `dfm_drl_draft_seasons`
- `dfm_drl_draft_participation`
- `dfm_drl_draft_trade_proposals`
- `dfm_drl_draft_player_ownership`

Inspect:
- Function definitions and security mode.
- Table triggers and trigger functions.
- RLS policies and grants.
- Foreign keys, unique constraints and check constraints.
- Edge Functions and application/service call sites that invoke mutation paths.
- Any direct authenticated or service-role write access.

Only after that inventory can the lock graph and deterministic test strategy be selected with confidence.

## Deployment guardrails

The migration provenance hold remains: the recorded hosted ledger has 20 entries; 17 have no exact local source; no recovered candidate has been proven equivalent to the original deployed SQL. No historical migration may be reconstructed, renamed, replayed, or marked applied as a shortcut.

No paid Supabase branch is to be created. Any future hosted migration requires source reconciliation, disposable local validation, independent review, and separate explicit Project Owner approval.

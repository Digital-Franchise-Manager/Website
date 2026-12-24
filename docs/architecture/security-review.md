# JARVIS security foundation review

**Review date:** 2026-12-25  
**Scope:** Read-only live catalog, function definitions and grants, Supabase security issues/advisors, and repository architecture review.  
**Production changes:** None. No SQL, grants, policies, Auth settings, Edge Functions, Storage settings, user data, or Cloudflare resources were changed.

## Current production snapshot

The latest read-only inspection reports:

- 36 public tables, all with RLS enabled.
- 20 RLS-enabled public tables with no policies.
- 16 public `SECURITY DEFINER` functions executable by the `authenticated` role.
- No `SECURITY DEFINER` functions in the inspected public-schema set executable by `anon` or the `PUBLIC` pseudo-role.
- Two multiple-permissive-policy findings.
- Eight foreign keys without covering indexes.
- 24 unused-index advisor findings.
- Leaked-password protection disabled.

These are point-in-time findings, not proof of exploitability. In particular, an RLS-enabled table with no policies denies ordinary RLS-governed access; it is not, by itself, a data exposure. The 20 tables must be evaluated against their actual grants and intended access path before any policy is added.

## Authenticated SECURITY DEFINER RPC review

Supabase's current security advisor identifies 16 public functions callable by `authenticated` while running as `SECURITY DEFINER`:

### Franchise identity and design
- `dfm_design_restart()`
- `dfm_design_save(p_brief jsonb)`
- `dfm_design_state()`
- `dfm_save_franchise(p_patch jsonb)`

### Franchise HQ operations
- `dfm_franchise_dismiss_staff(p_role_key text)`
- `dfm_franchise_hire_staff(p_role_key text)`
- `dfm_franchise_hq_state()`
- `dfm_franchise_purchase(p_item_key text)`
- `dfm_franchise_settle_weekly_finance()`
- `dfm_franchise_upgrade(p_item_key text)`

### Home-ground operations
- `dfm_home_ground_select(p_slot smallint, p_name text)`
- `dfm_home_ground_state()`

### DRL Draft trade lifecycle
- `dfm_drl_draft_accept_trade(p_trade_id uuid)`
- `dfm_drl_draft_cancel_trade(p_trade_id uuid)`
- `dfm_drl_draft_counter_trade(p_trade_id uuid, p_offered_player_ids text[], p_requested_player_ids text[], p_expires_at timestamptz)`
- `dfm_drl_draft_decline_trade(p_trade_id uuid)`

### Static code-inspection observations

The live definitions inspected for these 16 functions show the following common safeguards:

- All 16 check the caller's identity using `auth.uid()`, directly or through the franchise access helper.
- Franchise and design functions use the franchise access helper, which checks account/profile state and required assurance level.
- Franchise mutations scope database reads and writes to the authenticated user's own `user_id`.
- Draft trade functions derive the actor from `auth.uid()` and compare that actor with the active sender or recipient membership attached to the trade. They do not trust a caller-supplied actor ID.
- Trade functions check pending status, season/trade locks, player ownership and participation. The acceptance path locks the trade and season and serializes season-level ownership transfer.
- Purchase, upgrade and hiring paths use row locks around the relevant user's franchise progression and balance state.
- The weekly finance function uses a per-user/week cycle uniqueness boundary so repeat calls in the same week do not post duplicate settlements.
- The reviewed definitions set an empty `search_path`, and qualify referenced objects with schema names.

These observations support the interpretation that the authenticated functions are intentionally exposed application commands rather than automatically exploitable functions. They do **not** establish complete security: no two-user adversarial execution test or concurrency stress test was run. The advisor warning remains open until the owner-scoped behaviour is covered by repeatable integration tests.

### Grant treatment

The inspected public function privilege checks returned:
- `authenticated`: EXECUTE on the 16 application RPCs listed above.
- `anon`: no EXECUTE on those 16 functions.
- `PUBLIC`: no EXECUTE on those 16 functions.

Other SECURITY DEFINER functions in the public schema are not executable by `authenticated` in the inspected grants and appear to be internal/service-boundary helpers. Functions accepting explicit user identifiers or assurance values must remain behind their trusted server-side caller. Do not grant them to browser roles.

Do not revoke the 16 authenticated RPC grants merely to silence the advisor. Doing so would break intended application operations. Do not convert them to SECURITY INVOKER without a reviewed privilege/RLS design, because their current purpose includes controlled privileged writes to tables without client policies.

## Functions and operations requiring additional tests

The following behaviours deserve dedicated tests before production is considered hardened:

1. **Cross-account isolation:** two authenticated users attempt to read or mutate each other's franchise, design session, home-ground set, ledger, staff, inventory, trade and player ownership records.
2. **Trade membership integrity:** sender, recipient, removed member, inactive membership, wrong league and wrong season attempts are rejected.
3. **Trade concurrency:** simultaneous acceptance/counter/cancel/decline calls cannot transfer a player twice, bypass a lock, or leave duplicate active ownership.
4. **Finance replay:** repeated and concurrent weekly settlement calls create at most one finance cycle and one set of ledger entries per user/week.
5. **Progression invariants:** purchase, upgrade and staff operations cannot bypass rank, prerequisites, balance, maximum level or ownership rules.
6. **MFA assurance:** accounts with a verified factor cannot call protected franchise/design RPCs below the required assurance level.
7. **Input bounds:** malformed JSON, unknown patch fields, oversized arrays, invalid identifiers and unexpected NULL values fail safely.
8. **Side-effecting state calls:** state RPCs that persist construction completion or generate home-ground options are treated as commands, with retry and rate behaviour documented.

The current test suite contains source-contract tests, but those do not replace real database tests under two disposable user identities. Run adversarial integration tests only in a free, isolated test environment; do not create test users or alter production rows for this purpose.

## Privileged functions

The live inspection also identified internal/service-boundary functions, including the logo reserve/record/approve/launch workflow and experience-award helpers. Their arguments include explicit user identifiers and assurance context, but they were not executable by `authenticated` or `anon` in the inspected grant checks. Keep these functions behind trusted server-side callers. Never expose a service-role or secret key to a browser or mobile client.

The `pgbouncer.get_auth` function is a platform-managed PgBouncer authentication function, not a DFM application RPC. It is excluded from the DFM public API review.

## RLS-enabled tables without policies

Supabase reports 20 public tables with RLS enabled and no policies. The latest advisor snapshot includes:

- `dfm_design_sample_attempts`
- `dfm_design_sessions`
- `dfm_franchise_experience_events`
- `dfm_franchise_finance_cycles`
- `dfm_home_ground_sets`
- `dfm_logo_attempts`
- `dfm_logo_candidates`
- `dfm_postcode_ground_environment`
- `drl_matches`
- `drl_player_club_history`
- `drl_player_match_fantasy_scores`
- `drl_player_positions`
- `drl_player_price_history`
- `drl_player_provider_ids`
- `drl_player_status_history`
- `drl_players`
- `drl_provider_batches`
- `drl_provider_sources`
- `drl_rounds`
- `drl_squads`

The inspected grant summary did not show direct `anon` or `authenticated` table access for these tables. Several are intentionally server-only or are reached through narrowly scoped functions. Confirm the full grants and each application read/write path before changing policies. Never add blanket `auth.uid() = user_id` policies to catalogue or server-managed tables without confirming their data model.

## Other current findings

### Leaked-password protection

Supabase reports leaked-password protection disabled. This is an Auth configuration setting. It was not changed in this review. Enabling it requires a separate Auth configuration change and should be checked against the free-tier and user-experience requirements.

### Storage

The existing logo bucket is documented as private and client access is denied. Trusted upload/download integration remains a separate implementation dependency. Recheck Storage policies and signed URL behaviour when that integration is implemented.

### Performance

Supabase reports eight foreign keys without covering indexes and 24 unused-index findings. These are candidates for query-plan review, not automatic instructions to add or drop indexes. Index changes must be justified by query patterns, data volume and write cost.

### Account profile provisioning

The production profile table and deployed provisioning function do not yet support the repository's DOB-enabled flow. The mismatch and gated deployment sequence are documented in [account-profile-provisioning.md](./account-profile-provisioning.md). No production fix was performed during this security review.

## Implementation guardrails

1. Keep all service-role and secret credentials server-side.
2. Derive the acting user from the verified JWT; never trust a request-body user ID for ownership.
3. Preserve database-side ownership and membership checks even when the API also checks ownership.
4. Keep SECURITY DEFINER functions on an empty `search_path` and schema-qualify referenced objects.
5. Keep internal/service-only functions unavailable to browser roles.
6. Use stable idempotency boundaries for financial and other critical commands.
7. Treat side-effecting state RPCs as commands, not pure reads.
8. Return narrow response projections and safe error codes; do not disclose raw database errors or secrets.
9. Keep Classic and Draft competition data and permissions independent.
10. Re-run Supabase security/performance issues after any separately approved database change.

## Evidence and limitations

This is a read-only point-in-time review of live catalog metadata, function definitions, function privileges, and Supabase security issues/advisors. It did not execute application RPCs as real end users, run a penetration test, inspect production traffic, or change Auth/Storage/database configuration. Static inspection is not a substitute for adversarial integration testing.

The SQL diagnostics are in [read_only_security_audit.sql](../../supabase/audit/read_only_security_audit.sql). The hosted migration source-recovery limitations are recorded in [migration-reconciliation-matrix.md](./migration-reconciliation-matrix.md).

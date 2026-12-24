# JARVIS security foundation review

**Review date:** 2026-12-24  
**Scope:** Read-only PostgreSQL catalog and grants, Supabase security/performance/health advisor results, and deployed account-profile Edge Function metadata/source inspection.  
**Production changes:** None.

## Current read-only findings

The current inspection returned:

- 36 tables in the public schema; all 36 have row-level security enabled.
- 20 public tables have RLS enabled but no policies.
- 25 public RLS policies were counted by the advisor/catalog query.
- No direct `anon` table grants were returned in the inspected public table-grant summary. The authenticated role has 43 public table grants; each grant still needs to be evaluated against its table and policy.
- 26 public SECURITY DEFINER functions.
- 16 SECURITY DEFINER functions are executable by the `authenticated` role.
- Two tables have multiple permissive SELECT policies for `authenticated`.
- Eight foreign keys were reported without covering indexes.
- Leaked-password protection is disabled.
- Supabase security, performance and health advisor checks completed.

These are inspection results, not proof of exploitability. The advisor findings require context-specific review and negative authorisation tests before any remediation is selected.

## SECURITY DEFINER functions callable by authenticated users

The current advisor identified these 16 functions:

- `dfm_design_restart()`
- `dfm_design_save(p_brief jsonb)`
- `dfm_design_state()`
- `dfm_drl_draft_accept_trade(p_trade_id uuid)`
- `dfm_drl_draft_cancel_trade(p_trade_id uuid)`
- `dfm_drl_draft_counter_trade(p_trade_id uuid, p_offered_player_ids text[], p_requested_player_ids text[], p_expires_at timestamp with time zone)`
- `dfm_drl_draft_decline_trade(p_trade_id uuid)`
- `dfm_franchise_dismiss_staff(p_role_key text)`
- `dfm_franchise_hire_staff(p_role_key text)`
- `dfm_franchise_hq_state()`
- `dfm_franchise_purchase(p_item_key text)`
- `dfm_franchise_settle_weekly_finance()`
- `dfm_franchise_upgrade(p_item_key text)`
- `dfm_home_ground_select(p_slot smallint, p_name text)`
- `dfm_home_ground_state()`
- `dfm_save_franchise(p_patch jsonb)`

This is not automatically a vulnerability. Several are intentional authenticated application entry points and may enforce ownership and assurance checks internally. Review each function's implementation, argument validation, resource scope, side effects, and failure behaviour. Do not revoke EXECUTE or change SECURITY DEFINER to SECURITY INVOKER blindly.

The catalog inspection found an empty function search_path setting on the reviewed SECURITY DEFINER functions. Preserve explicit schema qualification and safe search-path controls in any future changes.

## Tables with RLS enabled and no policies

The current advisor lists these 20 tables:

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

RLS enabled with no policies is fail-closed for ordinary table access, but can also indicate an intentional server-only data model. The inspected grants did not show direct `anon` table grants. Confirm all role grants, function-mediated access, and intended public/player-catalogue read paths before adding policies. Do not add broad SELECT policies merely to clear an advisor warning.

## Multiple permissive policies

Two authenticated SELECT policy overlaps were reported:

- `public.dfm_drl_draft_participation`: "League creator manages season participation" and "Participants and league creators can read participation".
- `public.dfm_drl_draft_seasons`: "Draft league members can read seasons" and "League creator manages seasons".

Review whether these policies are logically redundant and whether their predicates can be consolidated without changing access semantics. Preserve the separation between Draft and Classic competition permissions.

## Performance findings

Eight foreign keys were reported without covering indexes. Treat these as candidates, not automatic index requests. Inspect table size, query plans and write overhead before proposing an index. The current advisor also reports unused indexes; those should not be removed without workload evidence.

## Authentication and Edge Function

Leaked-password protection is disabled in the current Auth configuration. Enabling it is an Auth configuration change and is outside this repository documentation-only batch. Prepare a separate review and approval before changing it.

The deployed `account-profile-provisioning` Edge Function is ACTIVE at version 3. Its gateway `verify_jwt` setting is currently false. The function source independently requires a bearer token and validates it through Supabase Auth `getUser()`, then checks email confirmation and MFA assurance. This is an observed configuration/source combination, not a recommendation to leave gateway verification disabled. Review gateway-level JWT verification and the function's own verification together before proposing a configuration change.

The inspected function source reads server-side publishable and secret key configuration and does not return those values. No credential values are recorded in this document. Do not expose any function secret, token, project identifier, or private endpoint in source control or diagnostic output.

## Prior review items requiring revalidation

The previous review described a private logo bucket, owner-scoped policies, finance locking, and specific franchise helper behaviour. Those observations were not all independently revalidated in this 2026-12-24 inspection. They should not be treated as newly confirmed by this document.

The current inspection also did not run requests as two real end-user identities, perform penetration testing, inspect production traffic, or verify every function's business-level authorization.

## Implementation guardrails

1. Keep privileged credentials server-side only.
2. Authenticate every request and derive user identity from the verified session, not caller-supplied user IDs.
3. Preserve database-side ownership checks even when an API also checks ownership.
4. Use stable idempotency keys for financial and other critical commands.
5. Treat state-changing RPCs as commands and document retry semantics.
6. Return narrow response projections; never expose internal IDs, credentials, or raw database errors unnecessarily.
7. Keep Classic and Draft competition data and permissions independent.
8. Reassess Supabase security and performance advisors after separately approved database changes.
9. Preserve migration history; never fabricate or rename historical SQL to bypass migration checks.
10. Require explicit approval before any production Auth, database, Storage, Edge Function, DNS, or deployment mutation.

## Evidence and limitations

Evidence was gathered through read-only Supabase migration, branch, advisor, table-grant, catalog and Edge Function inspection on 2026-12-24. The detailed SQL diagnostics remain in [read_only_security_audit.sql](../../supabase/audit/read_only_security_audit.sql). This review is a foundation assessment, not a penetration test or production security certification.

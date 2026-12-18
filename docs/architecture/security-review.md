# JARVIS security foundation review

**Review date:** 2026-12-19  
**Scope:** Read-only catalog, grants, function-definition, Storage-policy, and Supabase advisor inspection.  
**Production changes:** None.

## Confirmed controls

- All 17 inspected public tables report row-level security enabled.
- No `anon` table grants were returned for the inspected public tables.
- Owner-scoped read policies exist for account profiles, franchises, progress, inventory, ledger, and staff.
- The eight tables with RLS enabled and no policies have no direct `anon` or `authenticated` table grants in the inspected grant listing; their current access model appears to rely on privileged functions.
- The franchise access helper checks a non-anonymous, email-confirmed Auth user, an account profile, and AAL2 when the account has a verified MFA factor.
- Reviewed SECURITY DEFINER functions use an empty `search_path`.
- The `dfm-franchise-logos` Storage bucket is private, PNG-only, and has a 20 MB object limit. Its client policy denies client access to that bucket.
- Purchase and weekly finance functions use row locks and unique ledger/cycle keys to reduce duplicate transactions.

## Findings and required treatment

### Auth leaked-password protection

Supabase reports leaked-password protection disabled. This is an Auth configuration issue and cannot be safely changed through this repository-only task. Enablement needs a separate configuration review and approval.

### Authenticated SECURITY DEFINER RPCs

Supabase reports 12 SECURITY DEFINER functions executable by `authenticated`:
- `dfm_design_restart()`
- `dfm_design_save(jsonb)`
- `dfm_design_state()`
- `dfm_franchise_dismiss_staff(text)`
- `dfm_franchise_hire_staff(text)`
- `dfm_franchise_hq_state()`
- `dfm_franchise_purchase(text)`
- `dfm_franchise_settle_weekly_finance()`
- `dfm_franchise_upgrade(text)`
- `dfm_home_ground_select(smallint,text)`
- `dfm_home_ground_state()`
- `dfm_save_franchise(jsonb)`

This is not automatically a vulnerability: several are intentionally authenticated RPC entry points and perform an internal franchise-access check. They must remain narrowly scoped, and their argument validation and ownership checks must be tested. Do not revoke or change grants blindly.

### Privileged functions

The logo workflow and experience-award function accept explicit user identifiers and are not executable by `authenticated` according to the inspected grants. Their use must remain behind a trusted service boundary. Never pass a service-role credential to a browser or mobile client.

### Side-effecting state reads

`dfm_franchise_hq_state()` can promote completed construction items to operational status. `dfm_home_ground_state()` can generate and persist a home-ground option set. Treat these as commands with side effects, not pure GET/read operations, when designing application routes and retry behaviour.

### Tables with RLS but no policies

The following eight tables have RLS enabled but no policies:
- `dfm_design_sample_attempts`
- `dfm_design_sessions`
- `dfm_franchise_experience_events`
- `dfm_franchise_finance_cycles`
- `dfm_home_ground_sets`
- `dfm_logo_attempts`
- `dfm_logo_candidates`
- `dfm_postcode_ground_environment`

The inspected table grants did not show direct `anon` or `authenticated` access. This appears consistent with server-only access, but must be verified against all role grants and intended operational flows before adding policies.

### Storage workflow

The private logo bucket denies direct client operations. The database functions verify the existence of the required four logo package objects before approval/launch. The trusted upload and download pathway is not implemented in this GitHub branch and remains an integration dependency.

### Performance

Supabase reports six foreign keys without covering indexes. Treat these as performance candidates; validate query patterns and table size before adding indexes. Do not make production changes as part of this review.

## Implementation guardrails

1. Keep all service-role credentials server-side.
2. Authenticate every request and derive user identity from the verified JWT, not request-body user IDs.
3. Preserve database-side ownership checks even when the API also checks ownership.
4. Use stable idempotency keys for financial and other critical commands.
5. Treat state-changing RPCs as commands and document retry semantics.
6. Return narrow response projections; never expose internal IDs, credentials, or raw database errors unnecessarily.
7. Keep Classic and Draft competition data and permissions independent.
8. Reassess Supabase security and performance advisors after any separately approved database changes.

## Evidence and limitations

This review used catalog queries and Supabase project issue checks. It did not run as two real end-user identities, conduct a penetration test, inspect application traffic, or change Auth/Storage/database configuration. The SQL diagnostics are in [read_only_security_audit.sql](../../supabase/audit/read_only_security_audit.sql).

# Live PostgreSQL Catalog Inventory

## Purpose

This document records a read-only inventory of the live DFM Supabase `public` schema. It is a catalog-derived verification aid for migration reconciliation and the planned isolated database security tests.

**This is not a schema-only SQL dump and must not be used to recreate or migrate a database.** It does not contain full table DDL, complete function bodies, grants, sequence definitions, extension configuration, Auth/Storage schema definitions, or all dependency metadata.

## Capture scope

- Source: live Supabase PostgreSQL catalog, queried with read-only `SELECT` statements.
- Database engine: PostgreSQL 17.
- Scope: `public` schema, unless explicitly stated.
- Capture date: 2026-12-25 UTC.
- No user row contents, authentication records, credentials, tokens, project identifiers, or connection details are recorded here.
- No DDL, DML, migrations, Auth changes, Edge Function deployments, or Cloudflare changes were performed.

## Inventory totals

| Object | Count | Scope |
|---|---:|---|
| Tables | 36 | public |
| Columns | 285 | public tables |
| Constraints | 189 | constraints registered in public namespace |
| Indexes | 85 | indexes on public tables |
| RLS policies | 25 | public |
| Routines | 31 | public |
| Triggers | 5 | distinct trigger names exposed by information_schema |

All 36 public tables have row-level security enabled. None have FORCE ROW LEVEL SECURITY enabled.

The 189 constraint count is specifically the result of filtering `pg_constraint.connamespace` to `public`. It is not interchangeable with broader constraint totals reported by other catalog inventories, which may include constraints whose owning tables are in public but whose constraint namespace is different.

## Public table inventory

### DFM account, franchise and design

- `dfm_account_profiles`
- `dfm_design_sample_attempts`
- `dfm_design_sessions`
- `dfm_franchise_catalog`
- `dfm_franchise_experience_events`
- `dfm_franchise_finance_cycles`
- `dfm_franchise_inventory`
- `dfm_franchise_ledger`
- `dfm_franchise_progress`
- `dfm_franchise_rank_definitions`
- `dfm_franchise_staff`
- `dfm_franchise_staff_roles`
- `dfm_franchises`
- `dfm_home_ground_sets`
- `dfm_logo_attempts`
- `dfm_logo_candidates`
- `dfm_postcode_ground_environment`

### DRL Draft and communication

- `dfm_coaches_lounge_messages`
- `dfm_drl_draft_leagues`
- `dfm_drl_draft_memberships`
- `dfm_drl_draft_participation`
- `dfm_drl_draft_player_ownership`
- `dfm_drl_draft_seasons`
- `dfm_drl_draft_trade_proposals`

### DRL player and fixture catalogue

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

## Routine inventory

The catalog reports 31 public routines. The following list is a signature inventory, not a source-code export:

- `dfm_design_reserve(uuid,text)`
- `dfm_design_restart()`
- `dfm_design_save(jsonb)`
- `dfm_design_state()`
- `dfm_drl_draft_accept_trade(uuid)`
- `dfm_drl_draft_cancel_trade(uuid)`
- `dfm_drl_draft_counter_trade(uuid,text[],text[],timestamp with time zone)`
- `dfm_drl_draft_decline_trade(uuid)`
- `dfm_franchise_access(uuid,text)`
- `dfm_franchise_award_experience(uuid,text,text,integer)`
- `dfm_franchise_dismiss_staff(text)`
- `dfm_franchise_hire_staff(text)`
- `dfm_franchise_hq_state()`
- `dfm_franchise_opening_balance()`
- `dfm_franchise_purchase(text)`
- `dfm_franchise_settle_weekly_finance()`
- `dfm_franchise_upgrade(text)`
- `dfm_ground_guard()`
- `dfm_ground_scene(text,text)`
- `dfm_guard_drl_draft_membership_lock()`
- `dfm_guard_drl_draft_participation_lock()`
- `dfm_guard_drl_draft_season_start()`
- `dfm_home_ground_select(smallint,text)`
- `dfm_home_ground_state()`
- `dfm_logo_approve(uuid,text,uuid)`
- `dfm_logo_launch(uuid,text,uuid)`
- `dfm_logo_record(uuid,text,uuid,text,text,bit,bit)`
- `dfm_logo_reserve(uuid,text,text)`
- `dfm_save_franchise(jsonb)`
- `dfm_valid_design_brief(jsonb)`
- `rls_auto_enable()`

The catalog inspection found 16 routines with `SECURITY DEFINER` executable by the authenticated role in the current Supabase security advisor output. Their presence is not by itself proof of a vulnerability; function-body authorization, grants, and adversarial execution still require review. The catalog metadata showed an explicitly empty `search_path` configuration on the application routines inspected, and `pg_catalog` for `rls_auto_enable()`.

## Known production mismatch

The live `public.dfm_account_profiles` table still contains:

- `user_id`
- `first_name`
- `last_name`
- `postcode`
- `completed_at`

It does **not** contain `date_of_birth`. The live deployed account-profile provisioning function remains version 3 and its current validation/insert path does not accept or persist date of birth. The repository DOB implementation therefore remains unreconciled with production. Do not represent this inventory as evidence that DOB registration is fixed.

## What this inventory does and does not establish

It establishes the current public catalog object counts and names listed above, and the existence of the recorded public routines, policies, constraints and indexes at capture time.

It does not establish:

- that the repository migration chain can recreate this database;
- that any repository migration is byte-for-byte or semantically equivalent to a hosted migration;
- that the live schema can be restored from this document;
- that RLS policies are safe under cross-account or concurrent adversarial execution;
- that every grant, trigger dependency, sequence, extension object, or non-public schema object has been captured;
- that production is safe to use as a test environment.

## Required path to a real schema-only export

Use the official Supabase CLI export workflow from an owner-controlled, trusted environment:

1. Obtain the database connection string privately from the Supabase dashboard. Never paste it into chat, GitHub, issue comments, logs, or repository files.
2. Use a trusted workstation with the Supabase CLI and Docker installed.
3. Run the CLI schema dump command against the remote project, directing output to a private local file. Do not run a data dump.
4. Inspect the dump for accidental sensitive material before storing or sharing it.
5. Compare the exported DDL with repository migration candidates only after the dump is securely available.
6. Do not replay any migration or apply any schema changes to production as part of this process.
7. Create an isolated test database only when its zero-cost availability is positively established. Do not create a paid Supabase branch or project.

Official reference: [Supabase backup and restore / schema dump documentation](https://supabase.com/docs/guides/self-hosting/restore-from-platform).

## DBSEC test gate

DBSEC-01 through DBSEC-10 remain **blocked / not executed** until a reproducible isolated PostgreSQL/Supabase test environment is available. Source-level CI success does not count as database integration evidence.

The next acceptable test-environment input is either:
- a trusted schema-only SQL export produced privately by the project owner, or
- an owner-confirmed, zero-cost isolated database with an authoritative schema baseline.

Do not use production users or production franchise records as test fixtures.

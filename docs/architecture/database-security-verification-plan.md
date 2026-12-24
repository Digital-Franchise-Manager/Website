# Database security verification plan

**Status:** Preparation only; adversarial database execution is blocked pending a zero-cost isolated database with a verified schema.
**Scope:** DFM/JARVIS database security boundaries for authenticated franchise and DRL Draft operations.
**Production safety:** Do not create test users, invoke mutating RPCs, write rows, alter grants/policies, change Auth settings, or deploy functions in production.

## 1. Environment gate

The current Supabase project exposes only its default branch in the branch inventory. That branch reports `MIGRATIONS_FAILED`; its preview status is not evidence that a disposable database is ready or schema-equivalent. Creating a Supabase development branch can incur compute charges and is therefore excluded under the project's $0 budget.

Before running integration tests, provide a local or otherwise free isolated PostgreSQL/Supabase-compatible instance that:
- contains a schema snapshot whose migration provenance has been verified;
- has no production user data, credentials, secrets, or copied production rows;
- supports the Supabase Auth context required by `auth.uid()`, `auth.jwt()`, and MFA assurance checks;
- can be reset between test runs;
- is reachable only by CI/test jobs, never by the deployed browser application.

If these conditions are not met, run source-contract tests only and report database behaviour as **not verified**. Do not point this suite at production as a substitute.

## 2. Disposable identities and fixture rules

Create two independent test identities, **User A** and **User B**, through the isolated Auth test environment. Create one franchise for each user and separate league memberships for DRL Draft scenarios. Use generated identifiers, not fixed production IDs.

Where MFA is tested, use separate fixtures for:
- an account without a verified factor;
- an account with a verified factor and an AAL1 session;
- the same verified-factor account with an AAL2 session.

Use transaction rollback or a full isolated-environment reset after each test group. Never log access tokens, refresh tokens, secret keys, email addresses, DOB values, or raw authentication headers.

## 3. Test matrix

| ID | Boundary | Adversarial action | Required result |
|---|---|---|---|
| DBSEC-01 | Franchise ownership | User A calls franchise/design operations with User B identifiers or guessed resource IDs | No read or mutation of User B data; safe denial or empty owner-scoped result |
| DBSEC-02 | Home-ground ownership | User A attempts to select or alter User B's home-ground slot | Rejected; User B state unchanged |
| DBSEC-03 | Trade membership | Non-member, removed member, inactive member, wrong-league member and wrong-season member call trade lifecycle RPCs | Every unauthorized call rejected; trade and player ownership unchanged |
| DBSEC-04 | Trade state | Repeat accept, accept after cancel/decline/expiry, or mutate a non-pending trade | No second transfer; invalid transitions rejected |
| DBSEC-05 | Trade concurrency | Concurrent accept/counter/cancel/decline attempts against one pending trade | At most one valid terminal transition; no duplicate active player ownership |
| DBSEC-06 | Finance idempotency | Repeat and concurrently invoke weekly settlement for the same user/week | Exactly one finance cycle and one intended ledger posting set |
| DBSEC-07 | Progression | Attempt purchase/upgrade/hire/dismiss with insufficient funds, unmet rank/prerequisite, invalid key or maximum level | Rejected without partial balance, inventory, staff or rank mutation |
| DBSEC-08 | MFA assurance | Verified-factor account invokes protected franchise/design commands with AAL1, then AAL2 | AAL1 denied; AAL2 accepted when all other rules pass |
| DBSEC-09 | Privileged boundary | Browser roles attempt to execute internal logo workflow and experience-award helpers | Execute denied for anon/authenticated; trusted server path remains the only permitted caller |
| DBSEC-10 | Input hardening | Malformed JSON, unknown patch keys, invalid UUIDs, oversized arrays, NULLs and expired timestamps | Safe validation failure; no partial writes or sensitive error disclosure |

## 4. RPC coverage

Cover the authenticated application RPCs identified in the security review:

- Franchise/design: `dfm_design_restart()`, `dfm_design_save(p_brief)`, `dfm_design_state()`, `dfm_save_franchise(p_patch)`.
- Franchise HQ: `dfm_franchise_dismiss_staff(p_role_key)`, `dfm_franchise_hire_staff(p_role_key)`, `dfm_franchise_hq_state()`, `dfm_franchise_purchase(p_item_key)`, `dfm_franchise_settle_weekly_finance()`, `dfm_franchise_upgrade(p_item_key)`.
- Home ground: `dfm_home_ground_select(p_slot, p_name)`, `dfm_home_ground_state()`.
- DRL Draft: `dfm_drl_draft_accept_trade(p_trade_id)`, `dfm_drl_draft_cancel_trade(p_trade_id)`, `dfm_drl_draft_counter_trade(p_trade_id, p_offered_player_ids, p_requested_player_ids, p_expires_at)`, `dfm_drl_draft_decline_trade(p_trade_id)`.

Also test execution privileges for internal/service-only functions without invoking their privileged effects. Verify effective grants for `anon`, `authenticated`, and `PUBLIC`; do not grant browser execution to make a test pass.

## 5. Evidence to capture

For every test, record:
- test ID and isolated environment identifier (never a secret or private project credential);
- fixture roles and membership state using synthetic labels only;
- RPC/action attempted and expected versus observed outcome;
- before/after row counts or ownership invariants, using synthetic IDs;
- concurrency count and whether all promises/transactions completed;
- cleanup/reset result.

A test is not passed merely because an RPC returns an error. Verify that no forbidden row, balance, ledger, trade, roster or ownership mutation occurred.

## 6. Execution order

1. Verify the isolated database schema and migration provenance.
2. Verify role grants and function signatures.
3. Run single-user ownership and input-boundary tests.
4. Run two-user cross-account and membership tests.
5. Run MFA assurance tests with isolated Auth sessions.
6. Run finance and trade concurrency tests.
7. Run cleanup/reset and repeat the suite to confirm determinism.
8. Publish a report separating passed, failed, blocked and not-tested cases.

## 7. Current blockers and non-goals

- The available Supabase branch inventory contains only the default branch, which reports `MIGRATIONS_FAILED`.
- A Supabase development branch is not an acceptable default because it may incur hourly compute charges, conflicting with the $0 project budget.
- Historical migration source recovery remains incomplete; do not fabricate or replay migrations to manufacture a test schema.
- This preparation does not modify production SQL, RLS policies, grants, Auth settings, Edge Functions, Storage, or Cloudflare.
- Static source-contract tests do not prove database-enforced isolation, transaction serialisation, or MFA behaviour.

## 8. Exit criteria

Database security verification is complete only when all applicable DBSEC tests run against a verified isolated environment, every forbidden mutation is shown not to have occurred, concurrency invariants hold, and the results are committed as a reproducible CI report. Any unavailable environment or unsupported Auth behaviour must remain explicitly **blocked**, not marked passed.


## 9. Environment readiness assessment (2026-12-25)

The repository and connected project were inspected before attempting to create a local database harness.

### Repository findings

- No `supabase/config.toml` exists at the repository root's Supabase directory. The Supabase directory currently contains `audit/`, `functions/`, and `migrations/`.
- `tests/security/README.md` explicitly states that the repository does not yet contain a backend runtime or automated database integration harness. Its listed checks are requirements, not evidence of execution.
- The existing `npm run test:security` command runs Node's built-in test runner over `tests/security/*.test.mjs`. The CI workflow invokes this command, but it does not start PostgreSQL, Supabase Auth, or a disposable database.
- The CI workflow's current jobs are verification, Cloudflare Worker dry-run, and an owner-approved production deployment gate. No database service or Supabase local stack is provisioned.
- The migration directory contains repository SQL files that are not represented in the captured 20-entry hosted manifest, including the three earlier listed repository-only migrations and later additions. The manifest records nine missing original sources, eight version-mismatched candidates, and three filename matches with unverified content. Therefore a clean local replay cannot currently be treated as a verified representation of production.
- The connected Supabase branch inventory returned only the default branch. It reported `MIGRATIONS_FAILED`. This does not prove production is down, but it is not a ready isolated test target.

### Decision

**Local database integration environment: NOT READY.**

Do not add a local Supabase stack or replay the current migration directory as if it were authoritative. Doing so would create a database with uncertain schema provenance and could yield misleading security results. Do not use production for test execution. Do not create a hosted Supabase branch because it may incur charges.

### What has been verified

- The documentation-only PR that added this plan was merged as PR #41.
- Its GitHub Actions workflow run #640 completed successfully. This confirms the existing source-level CI workflow passed for that documentation commit; it does not confirm any database integration test.
- No production SQL, Auth users, data rows, RLS policies, grants, Edge Functions, Storage settings, or Cloudflare resources were changed in this assessment.

### Remaining gate

A trustworthy DBSEC integration suite requires a verified, reproducible schema baseline and a free isolated runtime with Supabase Auth semantics. The schema baseline must be reconstructed from verified original migration sources or an approved schema-only export whose provenance is documented. Until then, only existing source-contract tests can be run, and DBSEC-01 through DBSEC-10 remain **blocked / not executed**.


## 10. Verified live catalog baseline (2026-12-25)

A fresh read-only check confirmed the hosted migration ledger still reports the same 20 version/name entries captured in the migration manifest. The current live public catalog inventory reports 36 base tables, 285 columns, 413 table constraints, 25 RLS policies and 31 routines; RLS is enabled on all 36 public tables. No public table has FORCE ROW LEVEL SECURITY enabled.

Deterministic catalog fingerprints and the detailed limitations are recorded in [verified-database-schema-baseline.md](./verified-database-schema-baseline.md). This is a structural inventory, not a full schema-only export and not enough to recreate the database. Nine original migration sources remain unrecovered; all eleven candidate sources remain unverified. The current default Supabase branch still reports `MIGRATIONS_FAILED`, and no free isolated PostgreSQL/Supabase Auth runtime has been established.

**Result:** the schema inventory has been refreshed, but the schema-provenance gate is still **NOT SATISFIED**. DBSEC-01 through DBSEC-10 remain **blocked / not executed**. Do not treat this catalog snapshot as authority to replay migrations or run security tests against production.

# Franchise HQ authoritative contract and access audit

**Review date:** 2026-12-29  
**Scope:** Read-only inspection of the connected Supabase project's live public schema, Franchise HQ RPC definitions, function grants, RLS policies and repository implementation.  
**Project:** `cohwbhtgqsyofvnhkqby`  
**Production changes:** None. No SQL, grants, policies, Auth settings, Edge Functions, Storage settings, user rows or Cloudflare resources were changed.

## 1. Executive result

The live database contains an existing, narrowly scoped Franchise HQ progression and workforce foundation. It is suitable as the authoritative source for the existing catalogue, progression balance, inventory, staff roles, staff appointments and ledger operations.

It is **not** a complete backend for the 19-module Franchise HQ programme. The existing six HQ RPCs do not implement governance, memberships, commercial partnerships, procurement, documents, department management, properties portfolio, project delivery, approvals or executive strategy workflows. Those modules must not be presented as live merely because a route exists.

The current frontend Franchise Overview, progression screen and Workforce Management are local/session previews. They are not connected to the live HQ RPCs. Construction Studio's local-storage snapshot is not an authoritative property layout or inventory record.

**Stage B outcome:** the existing HQ RPC boundary is identified and statically inspected. Full adversarial database verification remains blocked until a zero-cost isolated database with verified schema provenance and Supabase Auth semantics is available. No production writes or mutating RPC calls were made.

## 2. Live database snapshot

The connected project reported `ACTIVE_HEALTHY` on PostgreSQL 17.12. The following relevant public tables were present and had RLS enabled:

- `dfm_franchises`
- `dfm_franchise_rank_definitions`
- `dfm_franchise_progress`
- `dfm_franchise_catalog`
- `dfm_franchise_inventory`
- `dfm_franchise_ledger`
- `dfm_franchise_finance_cycles`
- `dfm_franchise_experience_events`
- `dfm_franchise_staff_roles`
- `dfm_franchise_staff`

The `dfm_franchises.user_id` key references `auth.users.id`. Progress, inventory, ledger, finance-cycle, experience-event and staff records are associated with the franchise owner's user ID. The catalogue and rank/staff-role definition tables are shared reference data.

The live catalogue currently contains **18** configured progression entries. This is the supported HQ progression catalogue, not the separate 80-entry construction concept catalogue.

## 3. Authenticated HQ RPC contracts

The live database exposes these six application RPCs to the authenticated role:

| RPC | Input | Purpose / authoritative responsibility |
|---|---|---|
| `dfm_franchise_hq_state()` | none | Returns owner-scoped progression, catalogue, holdings, staff, recent ledger and weekly summary. It also marks elapsed construction inventory operational, so this is a state-changing read. |
| `dfm_franchise_purchase(p_item_key text)` | catalogue key | Checks rank, prerequisites, duplicate ownership and funds; posts purchase and inventory records. |
| `dfm_franchise_upgrade(p_item_key text)` | catalogue key | Checks ownership, operational status, rank, maximum level and funds; posts upgrade and ledger records. |
| `dfm_franchise_hire_staff(p_role_key text)` | staff-role key | Checks role existence, rank and existing active appointment before hiring. |
| `dfm_franchise_dismiss_staff(p_role_key text)` | staff-role key | Dismisses an active appointment belonging to the caller. |
| `dfm_franchise_settle_weekly_finance()` | none | Settles weekly operating income/expenses and staff salary once per owner/week using a finance-cycle uniqueness boundary. |

The RPCs return `jsonb` state payloads. The state projection includes experience, rank, balance in minor currency units, rank definitions, catalogue entries, holdings, staff-role definitions, active staff, recent ledger entries and weekly summary.

The database remains authoritative for prices, weekly income/expenses, construction duration, rank requirements, prerequisites, maximum levels and staff salary values. The browser must submit catalogue/role keys, not trusted prices, balances, salary amounts or progression totals.

## 4. Function privilege and execution review

All six inspected RPCs are `SECURITY DEFINER` functions with an empty `search_path`; referenced objects are schema-qualified. The inspected function ACLs grant `EXECUTE` to `authenticated` and do not show `anon` or `PUBLIC` execution grants.

Each of the six functions derives the actor from `auth.uid()` and calls `public.dfm_franchise_access(uid, auth.jwt()->>'aal')` before proceeding.

The access helper is itself `SECURITY DEFINER`, has an empty `search_path`, and is executable by `service_role` only in the inspected ACL. It checks:
- the user exists, has a confirmed email and is not anonymous;
- an account profile exists;
- if a verified MFA factor exists, the request assurance level must be `aal2`.

The HQ RPC bodies inspected use the authenticated user's ID for owner-scoped writes. Purchase, upgrade and hire lock the caller's progression row where balance/rank state is involved. Weekly settlement inserts a per-user/week cycle with conflict handling and posts entries only when that cycle was newly created.

These are positive static-inspection findings. They do **not** prove cross-account isolation, transaction safety under concurrent sessions, or MFA behaviour in a live Auth request.

## 5. RLS and table privilege observations

RLS is enabled on the relevant franchise tables. The observed policies include:
- owner-scoped SELECT policies for franchise identity, progression, inventory, ledger and staff;
- authenticated read policies for shared catalogue, rank definitions and staff-role definitions.

The inspected policy set does not include direct browser write policies for these records. The observed table grants for the relevant authenticated role are SELECT-only on the exposed read models/reference tables. The HQ mutation path is through the narrowly scoped RPCs rather than direct browser table writes.

The finance-cycle and experience-event tables have RLS enabled but no policy in the inspected policy set. Their access must remain through the intended trusted RPC/server boundary unless a future, explicitly reviewed access model requires otherwise. Do not add broad owner policies as a shortcut.

## 6. Important implementation constraints

1. Never call `dfm_franchise_hq_state()` as though it were a pure read: it can update construction status.
2. Never duplicate catalogue prices, balances, payroll values or rank/prerequisite logic in the client as authoritative values.
3. Never write directly to progression, inventory, ledger, finance-cycle, experience-event or staff tables from the browser.
4. Do not expose service-role or secret credentials to web/mobile clients.
5. Preserve the separation between HQ Treasury, Stadium Finances, Classic Bank and Draft Allocation.
6. Keep workforce as the single personnel master. Stadium staff views must be assignments/projections, not duplicate personnel records.
7. Do not map the 18 live catalogue entries to the 80-entry construction concept catalogue without a verified domain mapping.
8. Do not infer a full 19-module backend from these six RPCs. New modules require approved contracts, data ownership, permissions and server-side workflows.
9. Treat all UI states that are not backed by an authenticated server workflow as previews.
10. No production schema, grants, policies, Auth, Edge Function, Storage or Cloudflare changes are authorised by this audit.

## 7. Verification limitations and blockers

The prior [database security verification plan](./database-security-verification-plan.md) remains in force. The connected project is the production project and must not be used for adversarial tests or mutating RPC calls.

The repository's hosted migration history has unresolved source provenance. The default branch has previously reported migration reconciliation failures, and a paid hosted development branch is outside the $0 AUD budget. Consequently:
- no test users were created;
- no HQ RPCs were invoked;
- no database rows were changed;
- no cross-account, MFA, or concurrency tests were run;
- no migration or schema change was applied.

Stage B is therefore **partially verified**: live metadata, grants, RLS policies and static function bodies were inspected, while runtime adversarial verification is blocked.

## 8. Supabase platform compatibility note

The Supabase changelog dated 21 December 2026 states that new installations of the `http` extension install only in the `extensions` schema. No `http` extension change is needed for the current HQ work. The Supabase CLI v3 change (4 November 2026) makes database commands local-by-default and requires explicit hosted targeting; any future CLI workflow must not assume a command targets the linked production project.

References:
- [Supabase database functions and function privileges](https://supabase.com/docs/guides/database/functions)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase changelog — http extension schema change](https://supabase.com/changelog?types=breaking-change)
- [Supabase CLI v3 breaking change](https://supabase.com/changelog/supabase-cli-v3)

## 9. Stage B exit status

| Requirement | Status |
|---|---|
| Identify current HQ tables and RPC signatures | Verified by live read-only inspection |
| Inspect SECURITY DEFINER/search_path and function ACLs | Verified by live read-only inspection |
| Inspect RLS policies and browser table grants | Verified for the relevant HQ table set |
| Confirm frontend preview/live boundary | Verified by repository source inspection |
| Cross-account adversarial tests | Blocked — no verified free isolated DB/Auth environment |
| MFA AAL1/AAL2 runtime tests | Blocked — no isolated Auth test runtime |
| Finance concurrency/replay tests | Blocked — no isolated DB test runtime |
| New 19-module server contracts | Not yet designed/implemented; subsequent stages |

Do not mark Stage B fully complete until the blocked runtime tests are executed in a verified isolated environment.

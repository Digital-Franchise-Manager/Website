# Stage 7 — Draft privilege and trade-RPC remediation proposal

**Captured:** 2026-12-29  
**Repository:** `Digital-Franchise-Manager/Website`  
**Supabase project inspected:** `cohwbhtgqsyofvnhkqby` (read-only)  
**Scope:** Draft browser-role table privileges and counter-trade routine drift.  
**Status:** Findings and proposed changes only. No production changes are authorised or performed by this document.

## Executive result

Two concrete issues were confirmed in the live catalog:

1. The `authenticated` role has effective `TRUNCATE` privilege on all six inspected Draft tables. Row Level Security does not constrain `TRUNCATE`.
2. The live `dfm_drl_draft_counter_trade(uuid,text[],text[],timestamptz)` definition lacks two guards present in repository migration candidate `20261222133000_dfm_drl_draft_trade_responses.sql`: cross-array player overlap rejection and original-proposal expiry handling.

The live project remains the source of truth for current behaviour. The repository migration is a candidate source, not proof of deployed SQL equivalence.

## Live privilege evidence

Read-only catalog and effective-privilege queries against the active project reported:

| Draft table | RLS enabled | authenticated TRUNCATE |
|---|---:|---:|
| `dfm_drl_draft_leagues` | yes | yes |
| `dfm_drl_draft_seasons` | yes | yes |
| `dfm_drl_draft_memberships` | yes | yes |
| `dfm_drl_draft_participation` | yes | yes |
| `dfm_drl_draft_player_ownership` | yes | yes |
| `dfm_drl_draft_trade_proposals` | yes | yes |

All six tables are owned by `postgres`. The `anon` role did not have effective TRUNCATE on these six tables. The `authenticated` role did not have DELETE on any of the six in the inspected effective privilege results.

The live `pg_default_acl` catalog also reports a `postgres` default-privilege entry for tables in `public` that includes `D` (TRUNCATE) for `anon`, `authenticated`, and `service_role`. A separate `supabase_admin` default-privilege entry is present for `public`; this proposal does not recommend changing Supabase-managed owner defaults.

PostgreSQL 17 is running on the project. The role catalog reported `authenticated` and `anon` are neither superusers nor BYPASSRLS roles; `service_role` and `postgres` are BYPASSRLS, and `supabase_admin` is a superuser. These distinctions matter when assessing effective permissions.

## Proposed privilege remediation — not executed

The narrow first remediation to test is:

- Revoke `TRUNCATE` from `authenticated` on the six named Draft tables only.
- Review and, if confirmed to be the intended owner-specific policy, remove the `TRUNCATE` component from future-table defaults granted by `postgres` to `anon` and `authenticated` in `public`.
- Preserve the existing SELECT/INSERT/UPDATE grants required by each table's application access model.
- Do not revoke from `service_role` without a separately evidenced need.
- Do not alter `supabase_admin` defaults, global role attributes, schema-wide ownership, or unrelated tables.
- Re-query both direct ACLs and effective privileges after the isolated test. Include a newly created table owned by `postgres` to verify the default-privilege change.

Illustrative SQL for a future, reviewed migration (not run):

```sql
revoke truncate on table
  public.dfm_drl_draft_leagues,
  public.dfm_drl_draft_seasons,
  public.dfm_drl_draft_memberships,
  public.dfm_drl_draft_participation,
  public.dfm_drl_draft_player_ownership,
  public.dfm_drl_draft_trade_proposals
from authenticated;

alter default privileges for role postgres in schema public
  revoke truncate on tables from anon, authenticated;
```

This SQL is intentionally not a production-ready migration yet. Before adoption, verify whether any supported administrative/browser workflow legitimately relies on TRUNCATE, inspect grants inherited through role membership, and reproduce the exact owner/default-ACL behaviour in an isolated PostgreSQL 17 fixture. The current CI regression uses disposable PostgreSQL 16 and proves the general RLS/TRUNCATE semantics, not full production-schema parity.

## Counter-trade routine drift

The live function was read from `pg_proc` and compared with the repository migration candidate.

| Guard / behaviour | Repository migration | Live function |
|---|---:|---:|
| Non-empty arrays and future requested expiry | present | present |
| Duplicate values within each array rejected | present | present |
| Player overlap between offered/requested arrays rejected | present | **missing** |
| Original proposal expiry checked and expired status returned | present | **missing** |
| Original proposal row locked and pending status checked | present | present |
| Actor must be active recipient membership | present | present |
| Season must be active and unlocked | present | present |
| Season advisory transaction lock | present | present |
| Offered/requested ownership checked | present | present |
| Counter inserted and original marked countered atomically | present | present |

The live function is owned by `postgres`, is `SECURITY DEFINER`, sets an empty search path, and its inspected function ACL grants EXECUTE to `authenticated` and the owner. The other three inspected Draft trade lifecycle routines were also reported as `SECURITY DEFINER`, with empty search path and authenticated EXECUTE.

### Additional review questions

These are not established as fixes by the repository migration and require separate tests/design decisions:

- The counter routine checks the acting recipient membership but does not explicitly revalidate the original sender membership as active and registered at counter time.
- The ownership checks should be verified against league scope and the actual unique constraints on the ownership table.
- All four SECURITY DEFINER routines need a negative test matrix for caller identity, cross-league identifiers, expired/locked seasons, role grants, and concurrency.
- Durable idempotency receipts and immutable transaction-event records remain outside the existing routine contract.

Do not assume a repository migration replay is safe. The hosted migration ledger still has unreconciled entries and does not prove byte-for-byte equivalence with local source.

## Required isolated tests before a forward migration

1. Run the existing browser-role privilege regression against the disposable PostgreSQL service.
2. Extend the fixture to assert that authenticated cannot TRUNCATE each of the six Draft table shapes after remediation.
3. Verify the owner-specific default ACL change against a newly created table owned by `postgres`; assert that anon/authenticated lack TRUNCATE and that unrelated grants remain unchanged.
4. Test the counter routine for overlapping arrays, an expired original proposal, an expired new expiry, duplicate values, inactive sender/recipient membership, wrong actor, cross-league ownership, locked season, and concurrent counter attempts.
5. Test successful and failed operations for atomicity: no orphan counter proposal and no partial original status transition.
6. Run the full repository CI suite and inspect the exact live routine/grants again before considering any production deployment.

## Safety boundary

This stage is documentation and proposal only. No production SQL, migration, grant, RLS policy, Auth, Edge Function, Cloudflare, or deployment change was performed. Do not execute the illustrative SQL against production. A future forward migration requires a verified isolated schema, passing negative/concurrency tests, and a separate explicit production-change authorisation.

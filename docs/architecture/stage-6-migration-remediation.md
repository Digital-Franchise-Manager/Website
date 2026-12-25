# Stage 6 migration remediation — evidence and controls

**Status:** Root cause identified; safe source-control safeguards prepared. Hosted branch recovery remains blocked by missing historical SQL.  
**Scope:** Read-only Supabase inspection and source-controlled validation only.  
**Budget:** $0 AUD.  
**Production:** No SQL, ledger, Auth, Storage, Edge Function, RLS, grant, or data changes.

## Confirmed hosted state

A fresh read-only inspection returned the same 20 hosted migration version/name entries recorded in the reconciliation manifest. The connected Supabase branch inventory contains only the default branch, and that branch reports `MIGRATIONS_FAILED`. Its preview project status is `ACTIVE_HEALTHY`.

The branch status is not a PostgreSQL DDL error and does not establish that production is unavailable.

## Root cause identified from Supabase workflow logs

The read-only `workflow_run_logs` stream contains the migration runner error:

`Remote migration versions not found in local migrations directory.`

The log sequence confirms that Supabase cloned the connected GitHub repository's `main` branch, read the project configuration, connected to the database, skipped `hosted-manifest.json` and `README.md` because they are not timestamped SQL migration files, and then failed because remote migration versions were missing locally.

The migration manifest accounts for the mismatch:

- 20 versions are recorded in the hosted ledger.
- 9 original SQL sources are unrecovered.
- 8 repository candidates have different version prefixes and cannot satisfy the hosted version lookup.
- 3 candidates have filename-version matches but their content remains unverified.
- Therefore, 17 hosted versions have no exact local migration-version source available in the current repository.

This is a migration source-provenance mismatch, not a demonstrated SQL syntax failure. The exact original SQL for those 17 versions is not available to reconstruct safely.

## Why no automatic database repair was performed

The following actions would hide the symptom while damaging migration provenance or risking schema integrity, so none was attempted:

- Creating empty/stub SQL files under missing hosted versions.
- Renaming candidate SQL files to match hosted timestamps.
- Reconstructing historical SQL from the current catalog.
- Marking hosted migrations reverted or changing the hosted ledger.
- Resetting, rebasing or recreating the Supabase branch.
- Bulk-pushing the current migration directory.

The three filename-version-matched candidates are still not proven equivalent to the original deployed SQL. Matching names alone does not establish byte-level or semantic equivalence.

## Repository reconciliation correction

The manifest previously listed three repository-only migrations, while the reconciliation matrix separately described the date-of-birth migration as a repository-only candidate. The manifest now explicitly lists all four:

- `20261219000100_drl_player_registry.sql`
- `20261219000200_drl_roster_persistence.sql`
- `20261221000100_drl_recruitment.sql`
- `20261222020000_dfm_account_profile_date_of_birth.sql`

All four remain absent from the observed hosted ledger. Listing them is documentation only; it does not mark them applied or authorise their execution.

## Automated safeguards

`tests/security/migration-reconciliation.test.mjs` validates:

1. The manifest retains the 20-entry hosted migration ledger snapshot.
2. Hosted migration versions and names are unique and correctly formatted.
3. The 9 / 8 / 3 source-status counts remain consistent.
4. The manifest records 17 hosted versions without exact local migration-version sources.
5. All four repository-only candidates remain separately classified as absent from the hosted ledger.
6. The manifest does not claim production migration repair or source recovery.

The existing `npm run test:security` script discovers this test automatically through its `tests/security/*.test.mjs` glob. These are manifest-integrity tests; they are not database integration tests and do not prove migration equivalence.

## Remaining blockers — not silently marked fixed

- Nine original migration SQL sources remain unrecovered.
- Eight candidates have version mismatches and three filename-version matches remain content-unverified.
- The failed branch cannot be reconciled until trustworthy SQL for the 17 missing hosted versions is recovered or an owner-approved, provenance-documented baseline strategy is separately designed for future environments.
- No verified free isolated PostgreSQL + Supabase Auth test runtime is available.
- DBSEC-01 through DBSEC-10 remain blocked / not executed.

## Required next evidence

To close the historical-source blocker, provide original migration SQL from a trusted backup or authoring archive, unchanged and with provenance. If those sources cannot be recovered, a separately approved schema-only baseline can support future environments, but it must be labelled as a reconstructed point-in-time baseline—not historical migration source—and must not be pushed to the existing production ledger as a shortcut.

A disposable local PostgreSQL environment may be used for syntax checks only when its schema provenance is explicitly labelled incomplete. It must not be described as production-equivalent or used to certify RLS/Auth behaviour without the required Supabase Auth semantics.

## Safety decision

Do not rename migrations, alter the hosted migration ledger, synthesize historical SQL, bulk-push the migration directory, reset the failed branch, or test against production. Any later production migration, branch reset, baseline adoption, or Cloudflare deployment requires its own explicit approval.

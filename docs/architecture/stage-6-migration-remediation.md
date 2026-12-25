# Stage 6 migration remediation — evidence and controls

**Status:** Repository-side safeguards prepared; hosted migration diagnosis and database integration remain blocked.  
**Scope:** Read-only Supabase inspection and source-controlled validation only.  
**Budget:** $0 AUD.  
**Production:** No SQL, ledger, Auth, Storage, Edge Function, RLS, grant, or data changes.

## Confirmed hosted state

A fresh read-only inspection returned the same 20 hosted migration version/name entries recorded in the reconciliation manifest. The connected Supabase branch inventory contains only the default branch, and that branch reports `MIGRATIONS_FAILED`. Its preview project status is `ACTIVE_HEALTHY`.

The branch status is not a PostgreSQL error message and does not identify the failed migration. It must not be treated as proof that production is unavailable.

## Log investigation

A read-only query against the available recent PostgreSQL log stream returned routine checkpoint messages and a client connection reset. It did not return a migration execution error or identify a failed migration. The available log window therefore does not provide enough evidence to repair the branch.

No reset, rebase, branch recreation, migration replay, or production operation was attempted. Supabase's branch reset operation warns that untracked data and schema changes are lost; it is not an acceptable diagnostic shortcut.

## Repository reconciliation correction

The manifest previously listed three repository-only migrations, while the reconciliation matrix separately described the date-of-birth migration as a repository-only candidate. The manifest now explicitly lists all four:

- `20261219000100_drl_player_registry.sql`
- `20261219000200_drl_roster_persistence.sql`
- `20261221000100_drl_recruitment.sql`
- `20261222020000_dfm_account_profile_date_of_birth.sql`

All four remain absent from the observed hosted ledger. Listing them is documentation only; it does not mark them applied or authorise their execution.

## Automated safeguards

`tests/security/migration-reconciliation.test.mjs` validates:

1. The manifest retains the 20-entry hosted ledger snapshot.
2. Hosted migration versions and names are unique and correctly formatted.
3. The 9 / 8 / 3 source-status counts remain consistent.
4. All four repository-only candidates remain separately classified as absent from the hosted ledger.
5. The manifest does not claim production migration repair or source recovery.

The existing `npm run test:security` script discovers this test automatically through its `tests/security/*.test.mjs` glob. These are manifest-integrity tests; they are not database integration tests and do not prove migration equivalence.

## Remaining blockers — not silently marked fixed

- Nine original migration SQL sources remain unrecovered.
- Eight candidates have version mismatches and three filename-version matches remain content-unverified.
- The exact cause of `MIGRATIONS_FAILED` is not present in the available recent PostgreSQL log evidence.
- No verified free isolated PostgreSQL + Supabase Auth test runtime is available.
- DBSEC-01 through DBSEC-10 remain blocked / not executed.

## Required next evidence

To close the historical-source blocker, provide original migration SQL from a trusted backup or authoring archive, unchanged and with provenance. To close the branch failure, obtain the branch migration runner's detailed error output or a Supabase support diagnostic that identifies the migration and SQLSTATE. A normal PostgreSQL log excerpt is not a substitute.

A disposable local PostgreSQL environment may be used for syntax checks only when its schema provenance is explicitly labelled incomplete. It must not be described as production-equivalent or used to certify RLS/Auth behaviour without the required Supabase Auth semantics.

## Safety decision

Do not rename migrations, alter the hosted migration ledger, synthesize historical SQL, bulk-push the migration directory, reset the failed branch, or test against production. Any later production migration, branch reset, or Cloudflare deployment requires its own explicit approval.

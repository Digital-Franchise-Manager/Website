# Supabase migration source reconciliation

## Production safety

This directory records the hosted migration ledger and repository source evidence. It does not claim that the original SQL for every hosted migration has been recovered. Production was inspected read-only for this assessment. No migration was applied, repaired, replayed, or modified.

## Recovery outcome — 2026-12-24

The original authoring environment and original backups for the first nine hosted migrations are not available. Those nine original SQL files were not found in the six repository branches inspected.

The hosted ledger contains 20 entries:
- 9 entries have no recovered original SQL;
- 8 entries have version-mismatched repository candidates;
- 3 entries have filename-version-matched candidates, but their relevant Git commits are later than the hosted ledger timestamps;
- 0 candidate files have been proven equivalent to the SQL originally applied in production.
- 4 repository-only SQL candidates are explicitly recorded in the manifest; none is represented as applied.

Do not treat a filename match, migration name, or nearby Git timestamp as proof of SQL equivalence. Do not synthesize historical SQL from the current schema or rename candidates to force migration-ledger alignment.

## DOB migration hold — 2026-12-25

The repository contains `20261222020000_dfm_account_profile_date_of_birth.sql`, but the live hosted migration ledger does not contain version `20261222020000`. The live account-profile table also does not contain `date_of_birth`. The file is therefore an un-applied repository candidate, not a deployed migration.

Its timestamp sorts before the latest hosted migration version (`20261222183959`). Do not apply it or run a bulk migration push while the existing hosted/repository migration inventory remains unresolved. Do not rename the file or alter the hosted ledger to make it appear applied. See [account-profile-provisioning.md](../../docs/architecture/account-profile-provisioning.md) for the current source/production mismatch and the gated deployment sequence.

## Evidence documents

- Detailed per-entry evidence: [migration-reconciliation-matrix.md](../../docs/architecture/migration-reconciliation-matrix.md)
- Recovery and validation controls: [migration-validation-procedure.md](../../docs/architecture/migration-validation-procedure.md)
- Account-profile DOB deployment gate: [account-profile-provisioning.md](../../docs/architecture/account-profile-provisioning.md)
- Machine-readable hosted ledger and evidence counts: [hosted-manifest.json](./hosted-manifest.json). The manifest also records all four repository-only candidates, including the date-of-birth candidate.

## Evidence categories

Keep these evidence types distinct:

1. **Hosted ledger evidence** — a version/name entry reported by the Supabase migration ledger at a stated capture time.
2. **Recovered source evidence** — original SQL recovered from its authoring environment or a trusted backup and matched to the ledger version and name.
3. **Repository migration evidence** — SQL committed under `supabase/migrations/`; file presence does not prove application to any environment.
4. **Live schema evidence** — a separately captured read-only catalog/schema inspection with its own timestamp and scope.
5. **Deployment evidence** — a separately verified migration execution record for a named environment.

The manifest is a historical snapshot captured on 2026-12-24, not a live status feed. Candidate source availability is not proof of historical equivalence or checksum verification.

## Safe reconciliation procedure

1. Preserve recovered originals unchanged and document provenance and cryptographic checksums if trustworthy source becomes available.
2. Compare candidate SQL with original deployed SQL; record differences and reviewer decisions.
3. Review SQL against separately obtained live catalog and object-definition evidence.
4. Identify dependencies, grants, RLS policies, triggers, functions, data transformations and ordering assumptions.
5. Validate only in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
6. Do not change the hosted migration ledger or production schema as a documentation task.
7. Require a separate reviewed plan and explicit Project Owner approval before any production migration, baseline, or ledger operation.

Do not create synthetic historical migrations from current schema definitions. Do not replay recovered historical migrations against production as part of reconciliation.

## Future migration requirements

Every new migration must use a unique timestamped version and descriptive lowercase name; be reviewed for ownership, RLS, grants, indexes, constraints, triggers and retention; include relevant positive and negative security tests; preserve posted financial and audit history; include a forward-fix/rollback or containment plan; and be checked against the $0 AUD budget and free-tier constraints.

Production application requires a separate, explicit Project Owner approval and a verified deployment plan. This documentation update does not connect to or modify Supabase.

## Branch integration

This reconciliation is prepared on a fresh branch from the current `main` branch. It does not authorise production changes, deployment, Cloudflare changes, Supabase changes, or pull-request merging.


## Supabase branch failure — root cause identified

A read-only query of the Supabase `workflow_run_logs` stream returned the branch migration runner error:

`Remote migration versions not found in local migrations directory.`

The runner cloned the connected repository's `main` branch and skipped the non-migration `hosted-manifest.json` and `README.md` files as expected. The root cause is the missing exact local SQL filenames for 17 hosted ledger versions: nine original sources are unrecovered and eight available candidates use different version prefixes. The three filename-version matches remain content-unverified.

This is a source-provenance mismatch, not a PostgreSQL DDL syntax error. Do not create placeholder/stub migrations, rename candidates, or mark hosted versions reverted to make the branch green. Those actions would misrepresent historical schema and could make later migration operations unsafe.

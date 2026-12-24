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

Do not treat a filename match, migration name, or nearby Git timestamp as proof of SQL equivalence. Do not synthesize historical SQL from the current schema or rename candidates to force migration-ledger alignment.

## Evidence documents

- Detailed per-entry evidence: [migration-reconciliation-matrix.md](../../docs/architecture/migration-reconciliation-matrix.md)
- Recovery and validation controls: [migration-validation-procedure.md](../../docs/architecture/migration-validation-procedure.md)
- Machine-readable hosted ledger and evidence counts: [hosted-manifest.json](./hosted-manifest.json)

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

## Evidence categories and reconciliation controls

Keep the following evidence types distinct:

1. **Hosted ledger evidence** — a version/name entry reported by the Supabase migration ledger at a stated capture time.
2. **Recovered source evidence** — original SQL recovered from its authoring environment or a trusted backup and matched to the ledger version and name.
3. **Repository migration evidence** — SQL committed under `supabase/migrations/`; file presence does not prove application to any environment.
4. **Live schema evidence** — a separately captured read-only catalog/schema inspection with its own timestamp and scope.
5. **Deployment evidence** — a separately verified migration execution record for a named environment.

The manifest is a historical snapshot captured on 2026-12-19, not a live status feed. The nine recorded hosted entries had original SQL marked as not recovered in this repository at capture time. Migrations added later must be independently reconciled with their target environments.

## Reconciliation procedure

For each unrecovered hosted entry:

1. Recover the original SQL from the original authoring environment or a trusted backup.
2. Preserve the original version and name; record provenance and a cryptographic checksum.
3. Compare the recovered file with the hosted ledger entry.
4. Review the SQL against separately obtained live catalog and object-definition evidence.
5. Identify dependencies, grants, RLS policies, triggers, functions, data transformations and ordering assumptions.
6. Validate replay only in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
7. Document discrepancies and obtain Project Owner approval for a forward migration or other remediation.
8. Update the manifest only when the evidence state actually changes.

Do not create synthetic historical migrations from current schema definitions. Do not replay recovered historical migrations against production as part of reconciliation.

## Future migration requirements

Every new migration must use a unique timestamped version and descriptive lowercase name; be reviewed for ownership, RLS, grants, indexes, constraints, triggers and retention; include relevant positive and negative security tests; preserve posted financial and audit history; include a forward-fix/rollback or containment plan; and be checked against the $0 AUD budget and free-tier constraints.

Production application requires a separate, explicit Project Owner approval and a verified deployment plan. This documentation update does not connect to or modify Supabase.

## Future migration requirements

Every new migration must use a unique timestamped version and descriptive lowercase name; be reviewed for ownership, RLS, grants, indexes, constraints, triggers and retention; include relevant positive and negative security tests; preserve posted financial and audit history; include a forward-fix/rollback or containment plan; and be checked against the $0 AUD budget and free-tier constraints.

## Branch integration

This reconciliation preserves the evidence captured in the migration recovery matrix and validation procedure. It does not authorise production changes, deployment, Cloudflare changes, Supabase changes, or pull-request merging.

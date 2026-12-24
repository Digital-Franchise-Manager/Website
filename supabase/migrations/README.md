# Supabase migration source reconciliation

## Production safety

This directory records the hosted migration ledger and repository source evidence. It does not claim that the original SQL for every hosted migration has been recovered. The production project was inspected read-only for this recovery work. No migration was applied, repaired, replayed, or modified.

## Recovery outcome — 2026-12-24

The user confirmed that the original authoring environment and original backups for the first nine hosted migrations are not available. Those nine original SQL files were not found in the six current repository branches inspected.

The hosted ledger contains 20 entries:
- 9 entries have no recovered original SQL;
- 8 entries have version-mismatched repository candidates;
- 3 entries have filename-version-matched candidates, but their Git commits are later than the hosted ledger timestamps;
- 0 candidate files have been proven equivalent to the SQL originally applied in production.

Do not treat a filename match, migration name, or nearby Git timestamp as proof of SQL equivalence. Do not synthesize historical SQL from the current schema or rename candidates to force migration-ledger alignment.

## Evidence documents

- Detailed per-entry evidence: [migration-reconciliation-matrix.md](../../docs/architecture/migration-reconciliation-matrix.md)
- Recovery and validation controls: [migration-validation-procedure.md](../../docs/architecture/migration-validation-procedure.md)
- Machine-readable hosted ledger and evidence counts: [hosted-manifest.json](./hosted-manifest.json)

## Safe reconciliation rule

1. Preserve recovered originals unchanged and document provenance/checksums if trustworthy source becomes available.
2. Compare candidate SQL with original deployed SQL; record differences and reviewer decisions.
3. Validate only in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
4. Do not change the hosted migration ledger or production schema as a documentation task.
5. Require a separate reviewed plan and explicit approval before any production migration, baseline, or ledger operation.

## Branch integration

The earlier `stage-1/batch-1-documentation-reconciliation` branch diverged from current `main`. Do not merge or rebase it without a separate branch comparison and explicit approval. This recovery documentation is prepared from current `main` on a separate branch.

Production remains read-only. This documentation does not authorize deployment, Cloudflare changes, Supabase changes, or pull-request merging.

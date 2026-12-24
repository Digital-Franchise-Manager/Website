# Migration source recovery and validation procedure

## Current recovery outcome

The original authoring environment and original backups for the first nine hosted migrations are not available to the user. The nine original SQL files were not found in the six current GitHub branches inspected during the recovery assessment.

The repository also contains candidate files for eight later hosted migrations whose version prefixes differ, plus three candidates whose filename versions match the hosted ledger. Git history shows that candidate files may have changed after the hosted migration timestamps. None of the eleven candidates has been proven equivalent to the SQL originally applied in production.

Accordingly:
- do not claim the original SQL has been recovered;
- do not create replacement SQL and label it as historical source;
- do not rename files to force migration-ledger alignment;
- do not apply, repair, delete, or baseline production migrations as part of documentation reconciliation.

See [the migration reconciliation matrix](./migration-reconciliation-matrix.md) for the per-entry evidence.

## Evidence classification

Use only these classifications:

1. **Original source recovered** — trusted original SQL is available and its provenance is documented.
2. **Candidate source, unverified** — a repository file appears related by name, timestamp, or Git history, but equivalence to deployed SQL is not established.
3. **Original source not recovered** — no trusted original SQL is available.
4. **Validated equivalent** — only after a documented comparison establishes that the candidate is equivalent to the deployed original. Do not use this classification based on filename or timestamp alone.

## Future recovery workflow

If a trusted source becomes available:
1. Preserve the supplied original files unchanged and record provenance, source location, retrieval date, and cryptographic checksums.
2. Match each file to the hosted ledger by version and migration name.
3. Compare original SQL with any repository candidate, including all historical revisions that may have been deployed.
4. Review schema objects, data transformations, grants, policies, triggers, functions, extensions, and execution ordering.
5. Record differences and reviewer decisions in the reconciliation matrix.
6. Validate replay only in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
7. Have the migration owner review the proposed source-control baseline and rollback/forward-recovery plan.
8. Obtain separate explicit approval before any production operation.

## Current repository branch safety

The earlier documentation branch `stage-1/batch-1-documentation-reconciliation` diverged from the current `main` branch during the assessment. Do not merge, rebase, force-update, or cherry-pick that branch without a separate comparison and explicit approval. The current recovery documentation should be prepared from the latest `main` branch on its own branch.

## Production boundary

This procedure is documentation and validation guidance only. It does not authorize Supabase production changes, Cloudflare changes, deployment, migration execution, migration-ledger edits, or a pull request merge.

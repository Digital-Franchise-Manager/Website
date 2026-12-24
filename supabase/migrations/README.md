# Supabase migration source reconciliation

## Production safety

This directory records the hosted migration ledger and the repository's available SQL sources. The connected production project was inspected read-only. No production migration was applied, repaired, replayed, or modified during this reconciliation.

## Hosted migration ledger

The connected production ledger contains 20 entries, listed in ascending version order in [hosted-manifest.json](./hosted-manifest.json).

- **9 hosted migrations:** original SQL is not present in this repository.
- **11 hosted migrations:** a correspondingly named SQL source is present in this repository.
- **3 additional repository migration files:** their names do not appear in the hosted ledger and they are recorded separately as not present in the hosted ledger.

A matching name is not proof that the repository file is byte-for-byte identical to the SQL applied in production. The manifest therefore records source availability, not historical equivalence or checksum verification.

## Reconciliation rule

Do not create synthetic migration files from current schema definitions and label them as original migrations. A schema snapshot is not equivalent to the historical sequence: it can omit migration-time data transformations, grants, trigger ordering, extension assumptions, and intermediate states.

For each hosted migration whose original SQL is missing:
1. recover the original SQL from its authoring environment or a trusted backup;
2. compare the version and name with the hosted ledger;
3. review the SQL against the live catalog and object definitions;
4. checksum and preserve the recovered original;
5. validate replay in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment;
6. establish a source-controlled baseline only after the preceding checks.

For files already present, verify the exact applied SQL using a trusted deployment artifact or checksum before treating them as canonical history.

Production remains read-only until a separately approved migration plan exists.

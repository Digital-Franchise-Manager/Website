# Supabase migration source reconciliation

## Production safety

This directory is a source-control record of the hosted migration ledger, not a claim that the original SQL has been recovered. The production project was inspected read-only. No migration was applied, repaired, replayed, or modified as part of this work.

## Hosted migration ledger

The following nine migrations were reported by the connected production project's migration ledger, in ascending order:

| Version | Migration name | Source status |
|---|---|---|
| 20261215181715 | dfm_account_profiles | Original SQL not present in this repository |
| 20261215181723 | restrict_automatic_rls_function_execution | Original SQL not present in this repository |
| 20261216012346 | dfm_franchise_onboarding | Original SQL not present in this repository |
| 20261216012350 | dfm_logo_storage | Original SQL not present in this repository |
| 20261216012354 | dfm_franchise_security_optional | Original SQL not present in this repository |
| 20261216012359 | dfm_home_ground_selection | Original SQL not present in this repository |
| 20261216012736 | dfm_logo_design_engine | Original SQL not present in this repository |
| 20261216023015 | dfm_logo_design_questionnaire_v2 | Original SQL not present in this repository |
| 20261216084843 | dfm_franchise_hq_gameplay_20261216 | Original SQL not present in this repository |

Machine-readable ledger: [hosted-manifest.json](./hosted-manifest.json).

## Reconciliation rule

Do not create synthetic migration files using current schema definitions and label them as the original migrations. A schema snapshot is not equivalent to the historical sequence: it can omit migration-time data transformations, grants, trigger ordering, extension assumptions, and intermediate states.

Recover the original SQL from the original authoring environment or a trusted backup, then:
1. compare each file's version and name with the hosted ledger;
2. review its SQL against the live catalog and object definitions;
3. checksum and preserve the recovered originals;
4. validate replay on a disposable, $0-cost local PostgreSQL/Supabase-compatible environment;
5. only then establish a source-controlled baseline strategy.

Production remains read-only until a separately approved migration plan exists.

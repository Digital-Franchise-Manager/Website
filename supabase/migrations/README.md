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

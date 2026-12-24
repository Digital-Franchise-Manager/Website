# Supabase migration source reconciliation

## Production safety

This directory records the hosted migration ledger observed during a read-only inspection on 2026-12-24. It does not claim that every original migration SQL file has been recovered. No production migration was applied, repaired, replayed, or modified during this inspection.

The connected hosted ledger contains 20 entries. The source repository has three migration files whose filename versions match the hosted ledger, eight files whose version prefixes do not match the corresponding hosted ledger entries, and nine historical entries for which the original SQL is not present. A filename match alone is not proof that a file's contents are byte-for-byte or semantically identical to the hosted migration.

## Hosted migration ledger

The following entries were returned by the connected production project's migration ledger, in ascending order.

| Version | Migration name | Repository source status |
|---|---|---|
| 20261215181715 | dfm_account_profiles | Original SQL not recovered |
| 20261215181723 | restrict_automatic_rls_function_execution | Original SQL not recovered |
| 20261216012346 | dfm_franchise_onboarding | Original SQL not recovered |
| 20261216012350 | dfm_logo_storage | Original SQL not recovered |
| 20261216012354 | dfm_franchise_security_optional | Original SQL not recovered |
| 20261216012359 | dfm_home_ground_selection | Original SQL not recovered |
| 20261216012736 | dfm_logo_design_engine | Original SQL not recovered |
| 20261216023015 | dfm_logo_design_questionnaire_v2 | Original SQL not recovered |
| 20261216084843 | dfm_franchise_hq_gameplay_20261216 | Original SQL not recovered |
| 20261221134019 | dfm_coaches_lounge_messages | Candidate file has a different version prefix; equivalence unverified |
| 20261221134218 | dfm_coaches_lounge_auth_user_fk | Candidate file has a different version prefix; equivalence unverified |
| 20261221233208 | dfm_drl_draft_league_membership | Candidate file has a different version prefix; equivalence unverified |
| 20261221233219 | dfm_drl_draft_membership_rls_recursion_fix | Candidate file has a different version prefix; equivalence unverified |
| 20261221233605 | dfm_drl_draft_trades | Candidate file has a different version prefix; equivalence unverified |
| 20261221233635 | dfm_drl_draft_trade_responses | Candidate file has a different version prefix; equivalence unverified |
| 20261221233721 | dfm_drl_draft_trade_lifecycle_hardening | Candidate file has a different version prefix; equivalence unverified |
| 20261222045359 | dfm_drl_draft_delete_lock_guard_and_indexes | Candidate file has a different version prefix; equivalence unverified |
| 20261222182746 | drl_player_catalogue_match_scores | Filename version matches hosted ledger; content equivalence not independently proven |
| 20261222182754 | drl_public_player_fixture_catalogue_v2 | Filename version matches hosted ledger; content equivalence not independently proven |
| 20261222183959 | drl_player_photo_metadata | Filename version matches hosted ledger; content equivalence not independently proven |

Machine-readable ledger: [hosted-manifest.json](./hosted-manifest.json).

Detailed evidence and classification for every hosted entry: [migration reconciliation matrix](../../docs/architecture/migration-reconciliation-matrix.md).

Validation evidence requirements and isolated replay procedure: [migration validation procedure](../../docs/architecture/migration-validation-procedure.md).

## Reconciliation rules

Do not create synthetic migration files using current schema definitions and label them as original migrations. Do not rename a candidate file to a hosted version merely to make the migration checker pass. A schema snapshot or similarly named file is not equivalent to the historical sequence: it can omit migration-time data transformations, grants, trigger ordering, extension assumptions, and intermediate states.

For each unresolved entry:

1. Recover the original SQL from the original authoring environment or a trusted backup.
2. Compare its version and name with the hosted ledger.
3. Review the SQL against the live catalog and object definitions.
4. Check provenance and preserve a checksum of the recovered original.
5. Validate replay in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
6. Record any remaining uncertainty explicitly before proposing a source-controlled baseline strategy.

For the eight version-mismatched candidate files, establish whether each file is the actual source of the hosted migration using provenance and SQL comparison. Until that is done, they must not be treated as reconciled originals.

## Current gate

The hosted ledger has been recorded, but migration source reconciliation is incomplete. Supabase Preview migration checks may continue to fail until the missing and mismatched source history is resolved. Do not suppress or bypass migration safeguards as a substitute for reconciliation.

Production remains read-only. Any production migration, baseline operation, history repair, or deployment requires a separate explicit approval and a reviewed migration plan.

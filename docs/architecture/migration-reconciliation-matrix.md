# Hosted migration source recovery and reconciliation matrix

## Scope and evidence status

This matrix records the 20 entries observed in the hosted Supabase migration ledger and the repository evidence available during the read-only recovery assessment on 2026-12-24.

The user confirmed that the original authoring environment and original backups are not available. The nine original SQL files therefore remain unrecovered. No reconstructed SQL is represented as historical source, and no candidate file is treated as equivalent without a direct content comparison against the original deployed SQL.

This assessment did not modify Supabase production, apply or repair migrations, change Cloudflare, deploy the website, or merge a pull request.

## Hosted ledger reconciliation

| Hosted version | Hosted migration name | Repository candidate | Assessment |
|---|---|---|---|
| 20261215181715 | dfm_account_profiles | None found | Original SQL unrecovered |
| 20261215181723 | restrict_automatic_rls_function_execution | None found | Original SQL unrecovered |
| 20261216012346 | dfm_franchise_onboarding | None found | Original SQL unrecovered |
| 20261216012350 | dfm_logo_storage | None found | Original SQL unrecovered |
| 20261216012354 | dfm_franchise_security_optional | None found | Original SQL unrecovered |
| 20261216012359 | dfm_home_ground_selection | None found | Original SQL unrecovered |
| 20261216012736 | dfm_logo_design_engine | None found | Original SQL unrecovered |
| 20261216023015 | dfm_logo_design_questionnaire_v2 | None found | Original SQL unrecovered |
| 20261216084843 | dfm_franchise_hq_gameplay_20261216 | None found | Original SQL unrecovered |
| 20261221134019 | dfm_coaches_lounge_messages | 20261222003400_dfm_coaches_lounge_messages.sql | Version mismatch; history shows a later FK change to auth.users; equivalence unproven |
| 20261221134218 | dfm_coaches_lounge_auth_user_fk | 20261222010000_dfm_coaches_lounge_auth_user_fk.sql | Version mismatch; commit is close to ledger timestamp; equivalence unproven |
| 20261221233208 | dfm_drl_draft_league_membership | 20261222120000_dfm_drl_draft_league_membership.sql | Version mismatch; candidate history exists; equivalence unproven |
| 20261221233219 | dfm_drl_draft_membership_rls_recursion_fix | 20261222121500_dfm_drl_draft_membership_rls_recursion_fix.sql | Version mismatch; recursion-policy changes visible in history; equivalence unproven |
| 20261221233605 | dfm_drl_draft_trades | 20261222130000_dfm_drl_draft_trades.sql | Version mismatch; later constraint and policy changes visible; equivalence unproven |
| 20261221233635 | dfm_drl_draft_trade_responses | 20261222133000_dfm_drl_draft_trade_responses.sql | Version mismatch; later counter-offer validation and expiry behaviour visible; equivalence unproven |
| 20261221233721 | dfm_drl_draft_trade_lifecycle_hardening | 20261222134500_dfm_drl_draft_trade_lifecycle_hardening.sql | Version mismatch; substantial lifecycle/security hardening visible in history; equivalence unproven |
| 20261222045359 | dfm_drl_draft_delete_lock_guard_and_indexes | 20261222160000_dfm_drl_draft_delete_lock_guard_and_indexes.sql | Version mismatch; candidate commit is shortly after hosted timestamp; equivalence unproven |
| 20261222182746 | drl_player_catalogue_match_scores | 20261222182746_drl_player_catalogue_match_scores.sql | Filename version matches; relevant commit is later than hosted timestamp; equivalence unproven |
| 20261222182754 | drl_public_player_fixture_catalogue_v2 | 20261222182754_drl_public_player_fixture_catalogue_v2.sql | Filename version matches; relevant commit is later than hosted timestamp; equivalence unproven |
| 20261222183959 | drl_player_photo_metadata | 20261222183959_drl_player_photo_metadata.sql | Filename version matches; relevant commits are later than hosted timestamp; equivalence unproven |

## Evidence notes

### Nine original SQL files not recovered

The nine earliest hosted ledger entries have no corresponding original SQL file in the six current repository branches inspected during the assessment. The user has confirmed that the original authoring environment and backups are not available to them.

This is a bounded finding: it establishes that the source was not found in the inspected current branch trees and that the user has no access to the stated original sources. It does not prove that no external archive, provider-side backup, or other historical source could ever exist.

### Eight version-mismatched candidates

Git history was inspected for each candidate. The history shows that several candidates evolved after the hosted ledger timestamps. In particular:
- Coaches Lounge history includes a change to the user ownership foreign key.
- Draft membership history includes recursion-related policy changes.
- Draft trade history includes constraint and policy qualification changes.
- Trade response history includes later counter-offer validation and expiry behaviour.
- Trade lifecycle hardening includes membership/participation locking, active-season ownership policy changes, and a hardened trade-acceptance function with authentication, season, ownership and roster checks, locking, ownership transfers, and execute-privilege controls.
- The delete-lock/index candidate's relevant commit is recorded shortly after its hosted ledger timestamp.

These are reasons not to infer equivalence from migration names or approximate timestamps. The original deployed SQL is unavailable for a definitive comparison.

### Three filename-version matches

The three catalogue/photo migration filenames contain versions matching the hosted ledger. Their relevant Git commits are later than the hosted ledger timestamps:
- Match scores candidate: commit 9e1423a31108fb12911f1705a9f0d0ff4454c8c6, 2026-12-22 18:40:56Z.
- Public player fixture catalogue candidate: commit a5437a14b632fc877e0b99ba3e6e53cf1f1c4f7b, 2026-12-22 18:40:58Z.
- Player photo metadata candidate: initial commit 2c787fe732d4acf76e4576c3791d55277f16e7e2, 2026-12-22 18:41:01Z; later documentation change 53175e069e7c9d39e8eaca3f028c4bfa2845d86a, 2026-12-22 18:41:43Z.

A matching filename version is not proof that the current file bytes are identical to the SQL applied in production.

### Separate date-of-birth migration candidate

The repository contains `supabase/migrations/20261222020000_dfm_account_profile_date_of_birth.sql`, but this version is not present in the 20-entry hosted ledger observed during the assessment. A read-only production schema inspection did not show a `date_of_birth` column on `public.dfm_account_profiles`. Keep this candidate separate; do not mark it as applied or use it to infer production state.

## Reconciliation totals

- Hosted ledger entries observed: 20
- Original SQL not recovered: 9
- Version-mismatched candidate files: 8
- Filename-version-matched candidate files: 3
- Candidate SQL files proven byte-for-byte or semantically equivalent to deployed SQL: 0
- Production migrations applied or repaired during this assessment: 0

## Safe handling

1. Preserve the hosted ledger record and the current evidence without inventing original source.
2. Do not rename candidate files to imitate hosted versions or make the migration tool appear reconciled.
3. Do not synthesize historical migrations from the current schema.
4. Keep candidate SQL clearly marked as unverified until trustworthy original content is available.
5. Validate any future baseline/reconciliation approach in a disposable, $0-cost PostgreSQL/Supabase-compatible environment.
6. Require a separate reviewed and explicitly approved plan before any production migration, baseline, or migration-ledger operation.
7. Review the current main branch and its changes before any attempt to integrate prior documentation work. The previously used documentation branch diverged from main and must not be merged or rebased as part of this recovery assessment.

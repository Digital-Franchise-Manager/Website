# Hosted migration reconciliation matrix

**Evidence capture:** 2026-12-24  
**Scope:** GitHub repository history and read-only Supabase hosted migration ledger/catalogue inspection.  
**Production changes:** None.

## Purpose and decision rule

This matrix records the evidence available for each of the 20 hosted migration ledger entries. It distinguishes file existence, filename/version alignment, Git history and proof of SQL equivalence.

A candidate is **not verified** merely because its filename resembles the hosted migration name or its version prefix matches. Git history establishes when a repository revision was committed, not necessarily what exact SQL was executed in the hosted project. Verification requires trusted original SQL or equivalent immutable deployment evidence and a content comparison.

## Summary

| Classification | Count | Meaning |
|---|---:|---|
| Original SQL unrecovered | 9 | No corresponding historical SQL file found in the inspected repository branches. |
| Version-mismatched candidate | 8 | A plausible source file exists, but its filename version differs from the hosted ledger version. |
| Filename-version match; content unverified | 3 | Filename prefix matches, but available Git evidence shows later commits and does not establish the exact SQL deployed. |
| **Total hosted entries** | **20** | No entry is independently proven equivalent by this investigation. |

## Detailed matrix

| Hosted version | Hosted migration | Repository candidate | Git evidence / observation | Classification | Required next evidence |
|---|---|---|---|---|---|
| 20261215181715 | dfm_account_profiles | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original migration from authoring environment or trusted backup. |
| 20261215181723 | restrict_automatic_rls_function_execution | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and any associated function/grant definitions. |
| 20261216012346 | dfm_franchise_onboarding | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and any onboarding trigger/function dependencies. |
| 20261216012350 | dfm_logo_storage | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL, storage bucket/policy definitions and trusted backup. |
| 20261216012354 | dfm_franchise_security_optional | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and exact grants/policies/functions. |
| 20261216012359 | dfm_home_ground_selection | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and any associated constraints/policies. |
| 20261216012736 | dfm_logo_design_engine | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and related function/trigger definitions. |
| 20261216023015 | dfm_logo_design_questionnaire_v2 | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and schema dependencies. |
| 20261216084843 | dfm_franchise_hq_gameplay_20261216 | None recovered | No file at the hosted-version path in inspected branches. | Unrecovered | Original SQL and any data transformation or seed statements. |
| 20261221134019 | dfm_coaches_lounge_messages | `supabase/migrations/20261222003400_dfm_coaches_lounge_messages.sql` | Git commit `3bacee05acb483fbf90bece5e7737af95ca18021` at 2026-12-21 13:42:09Z is later than the hosted ledger timestamp. Its diff changes the owner FK from franchises to auth.users. | Version mismatch; history changed after hosted timestamp | Original deployed SQL and comparison against the exact historical file revision. |
| 20261221134218 | dfm_coaches_lounge_auth_user_fk | `supabase/migrations/20261222010000_dfm_coaches_lounge_auth_user_fk.sql` | Git commit `cf9a656bfdca442b1a09de3ce2d19ab2473c71f4` at 2026-12-21 13:42:14Z; hosted ledger timestamp is 13:42:18Z. Four-second proximity is not proof of identity. | Version mismatch; close timestamp, unverified | Original deployed SQL or immutable deployment record, then exact comparison. |
| 20261221233208 | dfm_drl_draft_league_membership | `supabase/migrations/20261222120000_dfm_drl_draft_league_membership.sql` | Git commit `4f241993aa43c79e330bc2429b9e8226755375fe` at 2026-12-21 23:31:58Z, ten seconds before hosted timestamp. | Version mismatch; close timestamp, unverified | Verify the deployed SQL against the commit's complete file content and any subsequent edits. |
| 20261221233219 | dfm_drl_draft_membership_rls_recursion_fix | `supabase/migrations/20261222121500_dfm_drl_draft_membership_rls_recursion_fix.sql` | Git commit `fb2dfd6bb875d3f35169aabfa11d4dc5754c230f` at 2026-12-21 23:32:16Z, three seconds before hosted timestamp. | Version mismatch; close timestamp, unverified | Original deployed SQL or immutable deployment record and exact comparison. |
| 20261221233605 | dfm_drl_draft_trades | `supabase/migrations/20261222130000_dfm_drl_draft_trades.sql` | Initial commit `3c6d56684edc91fe69531711966663a566eba8ce` at 23:35:31Z; later commits corrected constraints and policy qualification, with latest relevant commit `0e27186084e47397e2a5d14f034eef7008be0d90` at 23:36:02Z. | Version mismatch; multiple historical revisions | Identify which exact revision was executed and compare with original deployed SQL. |
| 20261221233635 | dfm_drl_draft_trade_responses | `supabase/migrations/20261222133000_dfm_drl_draft_trade_responses.sql` | Initial commit `d8055cccd148ebeafd0ed3094a366789ec4d57cb` at 2026-12-21 23:36:26Z; later commit `7e21cbc8467e6ad8b5a1d13269e5d059221e3fe4` at 2026-12-22 11:11:39Z added validation/expiry behaviour. | Version mismatch; later substantive edit | Recover exact deployed revision; do not assume the current file matches. |
| 20261221233721 | dfm_drl_draft_trade_lifecycle_hardening | `supabase/migrations/20261222134500_dfm_drl_draft_trade_lifecycle_hardening.sql` | Git commit `3c5fe84227f204260a4d55d2efac3af94fd6464d` at 2026-12-21 23:37:18Z, three seconds before hosted timestamp. | Version mismatch; close timestamp, unverified | Compare complete committed SQL with trusted deployed SQL. |
| 20261222045359 | dfm_drl_draft_delete_lock_guard_and_indexes | `supabase/migrations/20261222160000_dfm_drl_draft_delete_lock_guard_and_indexes.sql` | Git commit `88fe8246ce97e52f50d7c490509237dd1f47ae58` at 2026-12-22 04:54:06Z, seven seconds after hosted timestamp. | Version mismatch; close timestamp, unverified | Establish exact deployed revision and compare with trusted original SQL. |
| 20261222182746 | drl_player_catalogue_match_scores | `supabase/migrations/20261222182746_drl_player_catalogue_match_scores.sql` | Matching filename version. Git commit `9e1423a31108fb12911f1705a9f0d0ff4454c8c6` at 18:40:56Z, after the hosted timestamp. Commit message says version was aligned with the ledger. | Filename match; content unverified | Recover deployment SQL or immutable execution artifact and compare. |
| 20261222182754 | drl_public_player_fixture_catalogue_v2 | `supabase/migrations/20261222182754_drl_public_player_fixture_catalogue_v2.sql` | Matching filename version. Git commit `a5437a14b632fc877e0b99ba3e6e53cf1f4c7b` at 18:40:58Z, after the hosted timestamp. | Filename match; content unverified | Recover deployment SQL or immutable execution artifact and compare. |
| 20261222183959 | drl_player_photo_metadata | `supabase/migrations/20261222183959_drl_player_photo_metadata.sql` | Matching filename version. Initial commit `2c787fe732d4acf76e4576c3791d55277f16e7e2` at 18:41:01Z; later documentation edit `53175e069e7c9d39e8eaca3f028c4bfa2845d86a` at 18:41:43Z. Both are after the hosted timestamp. | Filename match; content unverified | Recover deployed SQL or prove the exact deployed revision and subsequent change was comment-only. |

## Related out-of-ledger candidate: account DOB

The repository also contains:

`supabase/migrations/20261222020000_dfm_account_profile_date_of_birth.sql`

Its Git history includes commit `3566019a8e0d9c3c696dd32c73ef6ce58fdacdab` at 2026-12-22 06:02:15Z. It is not one of the 20 entries returned by the hosted migration ledger. A read-only production catalogue query did not return `date_of_birth` on `public.dfm_account_profiles`.

This candidate must remain separate from the 20-entry ledger reconciliation. Do not mark it deployed or apply it as part of this work.

## Validation procedure

The evidence requirements, static SQL review, isolated replay protocol, live-catalog comparison limits and approval boundaries are defined in the [migration validation procedure](./migration-validation-procedure.md).

## Safe reconciliation sequence

1. Obtain original SQL or trusted immutable deployment evidence for each missing/mismatched entry.
2. Preserve each recovered artifact unchanged and calculate a SHA-256 checksum.
3. Compare exact SQL and relevant historical revisions against the candidate file.
4. Compare resulting definitions with the live catalog (tables, columns, constraints, indexes, triggers, policies, functions, grants and storage configuration).
5. Record differences and unresolved uncertainty. A live schema match alone cannot prove historical migration equivalence.
6. Validate any proposed source baseline in a disposable, $0-cost local PostgreSQL/Supabase-compatible environment.
7. Present a separate implementation plan for approval before any migration history repair, baseline, production migration, deployment or merge.

## Current gate

No original migration SQL was applied, reconstructed, renamed, replayed or marked verified by this investigation. No production Supabase, Cloudflare or deployment settings were changed. Migration safeguards must not be bypassed to force a green check.

Any later production operation requires a separately reviewed plan and explicit approval.

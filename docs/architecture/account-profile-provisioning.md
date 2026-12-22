# DFM account profile provisioning

## Status and scope
The signup source flow collects full name, Australian postcode, date of birth, email address and password. This source change adds a nullable date_of_birth column to the existing profile schema and passes DOB through the trusted profile-provisioning function. The migration and function remain source-only until separately approved deployment. No production database or Cloudflare change is included.

## Profile storage
The canonical DOB field is public.dfm_account_profiles.date_of_birth with PostgreSQL DATE type. It is associated with the authenticated user's profile row through user_id. Existing rows remain NULL until their owners complete the updated profile flow. The database check rejects dates before 1900; server validation also rejects future dates.

The existing table has Row Level Security enabled with authenticated owner-scoped SELECT and INSERT policies. The new column inherits the table's existing row access boundary; no public read policy or additional client grant is introduced. DOB must not be copied into franchise, competition, public profile, leaderboard or other public-facing records.

## Source implementation and security boundary
The browser sends first_name, last_name, postcode and date_of_birth to the account-profile provisioning Edge Function. The function validates the bearer token, confirmed email and MFA assurance, derives user_id from the verified Auth user, rejects unknown fields and writes only to that user's profile. The browser never supplies an owner ID or privileged database key. The service secret remains server-side only.

Date of birth is also included in Supabase Auth signup metadata as onboarding transport so it survives email confirmation. It is not used for authorization. Auth user metadata is user-editable; the private profile row is the canonical stored profile record.

## Validation
DOB must be an exact YYYY-MM-DD calendar date, must not be in the future and must be on or after 1900-01-01. Client validation is for usability; the Edge Function and database constraint enforce the rule server-side.

## Deployment prerequisites
The migration and Edge Function source must be reviewed and tested before deployment. Production migration history includes original SQL that has not been recovered; do not replay, replace or fabricate the missing baseline. Apply only this additive migration after confirming the live schema and hosted ledger remain compatible. Deploy the updated Edge Function after the migration, then verify a new registration, email confirmation, profile provisioning, owner-only access and cross-account denial. No deployment is part of this change.

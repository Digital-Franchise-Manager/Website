# DFM account profile provisioning

## Status and scope

**Assessment date:** 2026-12-25  
**Repository source:** current `main` implementation, reviewed read-only.  
**Production status:** the live schema and deployed Edge Function are behind the repository source for date-of-birth persistence.  
**Changes made by this reconciliation:** repository documentation and client-side validation only. No production SQL, Edge Function deployment, Supabase configuration, Cloudflare configuration, user transaction or account data was changed.

## Confirmed production state

The live `public.dfm_account_profiles` table currently contains:
- `user_id` (UUID primary key and Auth user foreign key)
- `first_name` (text, NOT NULL)
- `last_name` (text, NOT NULL)
- `postcode` (text, NOT NULL)
- `completed_at` (timestamp with time zone)

The live table does **not** contain `date_of_birth`. The current hosted migration ledger contains 20 entries and does **not** contain the repository file `20261222020000_dfm_account_profile_date_of_birth.sql`.

The deployed `account-profile-provisioning` Edge Function is ACTIVE at version 3 with gateway JWT verification disabled. Its deployed source performs its own bearer-token validation, but its request validator permits only `first_name`, `last_name` and `postcode`, and its insert payload does not write `date_of_birth`.

No live user request was made to test the failure mode. The code-level incompatibility is confirmed: the current browser sends `date_of_birth`, while the deployed function rejects unsupported request fields; the live table also has no column to store DOB. Therefore the current profile-completion request is expected to fail for the repository's DOB-enabled browser flow until both production dependencies are updated.

## Current repository source state

The current repository source is ahead of production:
- `SignUp.tsx` collects full name, postcode, date of birth, email, password and password confirmation. Password minimum remains eight characters.
- `AuthProvider.tsx` transports DOB in Auth user metadata for onboarding only. User-editable metadata is not an authorization source.
- `AccountProfileForm.tsx` sends `first_name`, `last_name`, `postcode` and `date_of_birth` to the provisioning function.
- `_shared/account-profile-validation.mjs` requires a real calendar date in YYYY-MM-DD format, on or after 1900-01-01 and not in the future.
- `account-profile-provisioning/index.ts` derives `user_id` from the verified Auth user and includes DOB in its server-side insert payload.
- `20261222020000_dfm_account_profile_date_of_birth.sql` adds a nullable PostgreSQL `DATE` column and a lower-bound check constraint. Existing profiles would remain NULL until their owners complete the updated profile flow.

The DOB field is private account-profile data. It must not be copied into franchise, competition, public profile, leaderboard or other public-facing records.

## Provisioning security boundary

The Edge Function must continue to:
1. Accept POST only and enforce a bounded JSON request body.
2. Validate the bearer token independently with Supabase Auth `getUser()`.
3. Reject anonymous accounts and accounts without confirmed email.
4. Enforce AAL2 when the account has a verified MFA factor.
5. Reject unknown request fields, including caller-supplied `user_id`.
6. Derive `user_id` only from the verified Auth user.
7. Use the server-side secret key only within the Edge Function runtime.
8. Keep provisioning insert-only; duplicate requests must not overwrite an existing profile.
9. Return only a narrow status projection and safe error codes.

The gateway currently has `verify_jwt=false`; the function body independently validates the bearer token. Preserve that exact security design unless a separately reviewed change demonstrates compatibility with the current browser flow. Never expose secret keys, tokens, project identifiers or internal API endpoints in frontend code, logs or public documentation.

## Migration-history constraint

The DOB migration is present in GitHub but absent from the hosted ledger. Its filename timestamp is earlier than the latest hosted migration version. The hosted migration history also has nine unrecovered original SQL files and eleven unverified repository candidates. Consequently:
- Do not apply the DOB migration directly.
- Do not rename or replay historical migrations to force ledger alignment.
- Do not run a bulk migration push while unresolved pending migration files remain.
- Do not edit the hosted migration ledger or fabricate a baseline.
- First complete the documented migration reconciliation and prove which repository migrations are genuinely pending, already applied or unverified.

A safe future migration must be created with a new version greater than the latest verified hosted migration only after the migration inventory is reconciled. It should add the nullable DOB column and check constraint in a forward-only, additive change. The existing repository DOB migration should be treated as an un-applied candidate until its disposition is formally recorded; it is not evidence of production deployment.

## Required deployment sequence — not authorised or performed

After migration-history reconciliation and a separate Project Owner approval:

1. **Preflight:** capture the current hosted ledger, table definition, constraints, grants, RLS policies and deployed function version again.
2. **Migration:** apply only the approved additive DOB migration using a verified migration version and an approved deployment route. Confirm the column and constraint exist, RLS and grants are unchanged, and existing rows remain intact.
3. **Function:** deploy the repository function source and its required shared files. Keep gateway JWT setting and server-side secrets unchanged. Confirm the deployed function's validator accepts the four expected profile fields and writes DOB.
4. **Verification:** use disposable non-production accounts first. Test confirmed-email and unconfirmed-email accounts, accounts with and without verified MFA, valid and invalid DOB values, duplicate submission, missing DOB, unsupported fields, and cross-account attempts.
5. **Production smoke test:** only after explicit approval, verify a test account's profile completion and confirm that DOB is stored as a DATE while not appearing in public-facing data.
6. **Rollback/containment:** if function deployment fails after the additive migration, the nullable column is backward-compatible with the old function. If function behaviour fails, restore the previous function version while leaving the additive nullable column in place; do not drop data or reverse the column during incident response.

No step above has been executed.

## Zero-cost and mobile requirements

The implementation must remain within the project's $0 AUD budget. Do not add paid SMS/WhatsApp delivery or paid services. The signup and profile forms must remain responsive and usable on Android and Apple devices. The current browser challenge supports verified TOTP authenticator-app factors; a verified phone/SMS factor without a supported TOTP path must fail closed rather than bypass MFA.

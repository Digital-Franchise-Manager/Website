# DFM account profile provisioning

## Status and scope

M2.2 source implementation only, committed to the repository's `main` branch. JARVIS production remains read-only: no SQL was executed, no migration was applied, no database object or grant was changed, and no Edge Function was deployed. Cloudflare was not changed.

## Existing production schema constraints

The read-only catalog inspection confirmed that public.dfm_account_profiles requires:
- user_id (UUID, NOT NULL)
- first_name (text, NOT NULL)
- last_name (text, NOT NULL)
- postcode (text, NOT NULL)
- completed_at (timestamp with time zone, default now())

The table has RLS enabled and owner-scoped SELECT and INSERT policies. The authenticated role has SELECT only; it has no INSERT grant. Therefore the browser must not attempt a direct insert. No auth.users trigger or profile provisioning RPC was found in the inspected production catalog.

## Source implementation

The new account-profile-provisioning Edge Function:
1. Accepts POST only, enforces a bounded JSON body and exact configured browser origin.
2. Requires a bearer access token and independently validates it with Supabase Auth getUser().
3. Rejects anonymous accounts and accounts whose email is not confirmed.
4. Inspects MFA assurance and verified factors; if a verified factor exists, AAL2 is required. The current browser challenge supports verified TOTP authenticator-app factors only. A verified phone/SMS factor without a usable TOTP factor remains blocked; the UI explains this rather than silently bypassing MFA.
5. Validates only first_name, last_name and postcode. It rejects unknown fields, including any caller-supplied user_id.
6. Derives user_id exclusively from the verified Auth user.
7. Uses SUPABASE_SERVICE_ROLE_KEY only inside the Edge Function runtime to insert the profile row. It never returns the key or accepts it from the browser.
8. Never updates an existing profile through this endpoint. Duplicate submission is handled idempotently by confirming that the authenticated user's profile already exists.
9. Returns only a small status projection, not the profile row or database error details.

The service-role key bypasses RLS and is a privileged credential. It must be configured only as a server-side Supabase Function secret. It must never be added to frontend environment variables, GitHub source, browser bundles, client requests, logs or response bodies.

## Browser flow

The Account page displays the profile completion form only for a signed-in, email-confirmed user whose current session satisfies any verified MFA requirement. The form sends first name, last name and a four-digit Australian postcode to the trusted Edge Function. It does not send a user ID. The backend determines ownership from the validated access token.

Franchise HQ independently checks that the authenticated account has a profile row before rendering the workspace.

## MFA support and zero-cost constraint

The current DFM sign-in challenge supports verified TOTP authenticator-app factors. Phone/SMS MFA is not implemented in the browser flow because messaging delivery can introduce provider charges and the project has a strict $0 AUD operating budget. If an account has only a verified phone factor, the protected route fails closed and instructs the user that the factor is unsupported. Do not enable paid SMS/WhatsApp MFA delivery without a separate project-owner decision and a verified $0-cost delivery arrangement.

## Validation

Names accept Unicode letters and combining marks, spaces, apostrophes and hyphens; each is limited to 60 characters. Postcode is restricted to four digits. This is a client-side usability check and is repeated by the server before the database insert.

## Deployment prerequisites (not performed)

Before this source can operate:
- Recover and reconcile the original hosted migration SQL before establishing any new database migration history.
- Confirm the existing table constraints and grants remain as inspected.
- Configure the function's SUPABASE_SERVICE_ROLE_KEY secret in the Supabase Function environment.
- Configure DFM_ALLOWED_ORIGIN to the exact approved DFM web origin.
- Keep the Supabase function gateway JWT verification enabled.
- Deploy the function only after a separate explicit approval.
- Test registration, email confirmation, existing-account profile completion, MFA-required and non-MFA accounts, duplicate submissions and cross-account attempts in a non-production environment.

## Security boundary

No direct browser INSERT privilege is added. No SECURITY DEFINER function or new database grant is introduced. The privileged insert is isolated behind a server-side function that verifies the caller and derives ownership from Auth. This design still requires a separate deployment approval and production configuration review before use.


## Date of birth persistence update

The signup source flow collects full name, Australian postcode, date of birth, email address and password. The canonical DOB field is `public.dfm_account_profiles.date_of_birth` with PostgreSQL `DATE` type. Existing rows remain NULL until their owners complete the updated profile flow. New profile provisioning requires a valid DOB.

DOB must be an exact YYYY-MM-DD calendar date, must not be in the future and must be on or after 1900-01-01. Client validation is for usability; the Edge Function and database constraint enforce the rule server-side.

The browser passes DOB to the trusted provisioning Edge Function after email confirmation. The function derives `user_id` from the verified Auth user and writes DOB only to that user's profile. Auth user metadata is user-editable and is onboarding transport only; it must never be used for authorization. The profile row is the canonical stored record.

The existing table has RLS enabled with authenticated owner-scoped SELECT and INSERT policies. The additive migration adds no public read policy or client grant. DOB must not be copied into franchise, competition, public profile, leaderboard or other public-facing records.

The migration and Edge Function remain source-only until separately approved deployment. Production migration history includes original SQL that has not been recovered; do not replay, replace or fabricate that missing baseline. Apply only the additive migration after confirming the live schema and hosted ledger remain compatible.

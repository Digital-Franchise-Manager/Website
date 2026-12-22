# DFM identity and authentication foundation

## Status
M2.1 authentication foundation with six-field signup and profile DOB persistence source implementation. This source update does not deploy Supabase functions, change JARVIS, apply SQL, or change Cloudflare.

## Registration fields
The registration form collects full name, Australian postcode, date of birth, email address, password and confirm password. Registration password policy is 8–128 characters. Existing sign-in validation remains compatible with previously established passwords and does not impose the new-registration minimum on existing accounts. Password confirmation is checked in the browser and is never sent to the authentication provider.

Full name, postcode and date of birth are included in Supabase Auth signup metadata for the post-confirmation profile provisioning flow. Auth user metadata is user-editable and must never be used for authorization. The canonical DOB is stored in the private DFM account profile after the authenticated profile provisioning function validates the account and request.

## Browser client
The Vite React application uses one browser-side Supabase client. Configure the public build-time variables VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. These are public client configuration, not privileged credentials. Never place a service-role key, secret API key or database password in a VITE_ variable.

## Authentication flow
- Email/password registration and sign-in.
- Email confirmation redirect to the current application origin.
- Auth state subscription and sign-out.
- Generic user-facing errors to avoid returning raw provider diagnostics.
- Client-side credential format validation.
- MFA assurance inspection and TOTP challenge where required.

The app does not assume that email registration automatically creates a complete DFM account profile.

## Profile privacy
DOB is stored as a PostgreSQL DATE in public.dfm_account_profiles.date_of_birth. The table's existing owner-scoped Row Level Security policies protect the row. DOB must not be included in public-facing profile projections, franchise records, competition data or leaderboard responses. Signup metadata is onboarding transport only and is not an authorization source.

## Tests and deployment boundary
Automated tests cover registration validation, the 8-character password minimum, existing sign-in compatibility, DOB validation, unsupported fields and profile request validation. These do not prove live Auth provider configuration, email delivery, MFA, database provisioning or deployed Edge Function behaviour.

No Supabase or Cloudflare deployment is part of this change.

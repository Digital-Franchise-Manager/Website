# DFM identity and authentication foundation

## Status
M2.1 authentication foundation with expanded six-field signup source implementation. This source update does not deploy Supabase functions, change JARVIS, apply SQL, or change Cloudflare.

## Registration fields
The registration form collects six fields: full name, Australian postcode, date of birth, email address, password and confirm password.

Registration password policy is 8–128 characters. Existing sign-in validation remains compatible with previously established passwords and does not impose the new-registration minimum on existing accounts. Password confirmation is checked in the browser and is never sent to the authentication provider.

Full name and postcode are included in Supabase Auth signup metadata so the post-confirmation profile form can prefill those values. Date of birth is deliberately not written to Auth metadata or the DFM profile because the inspected production profile schema has no date-of-birth field. The date is validated during signup but is not persisted. Do not describe it as stored.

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

## Current JARVIS account-profile constraint
The inspected production public.dfm_account_profiles schema has required user_id, first_name, last_name, postcode and completed_at fields. No date-of-birth column was confirmed. The account-profile provisioning function is source-only and undeployed. JARVIS has not been changed by this signup update.

## Tests and deployment boundary
Automated tests cover registration validation, the 8-character password minimum, existing sign-in compatibility and field validation. These do not prove live Auth provider configuration, email delivery, MFA, database provisioning or deployed Edge Function behaviour.

No Supabase or Cloudflare deployment is part of this change.

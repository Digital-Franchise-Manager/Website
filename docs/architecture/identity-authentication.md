# DFM identity and authentication foundation

## Status

M2.1 source implementation committed to the repository's `main` branch. This code has not been deployed. No production JARVIS changes, Edge Function deployment or Cloudflare changes are included.

## Browser client

The Vite React application uses one browser-side Supabase client. Configure these public build-time variables in the deployment environment:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

These values are public client configuration and are visible to browser users. They are not credentials. Never place a service-role key, secret API key, database password or other privileged value in a `VITE_` variable.

The client enables Supabase Auth session persistence, automatic token refresh, URL session detection and PKCE flow. Browser sessions are stored by the Supabase client in browser storage. Any script executing in the origin can potentially access browser-held tokens; protect against XSS, avoid unsafe HTML injection, keep dependencies current and apply a restrictive content security policy at the eventual hosting layer.

## Authentication flow

- Email/password registration.
- Email/password sign-in.
- Email confirmation redirect to the current application origin.
- Auth state subscription for initial session, sign-in, sign-out and token refresh.
- Sign-out through Supabase Auth.
- Generic user-facing errors to avoid returning raw provider diagnostics.
- Client-side credential format validation.
- MFA assurance inspection using Supabase Auth AAL.
- TOTP challenge and verification when the session must advance from AAL1 to AAL2.

The app does not assume that email registration automatically creates a complete DFM account profile.

## Current JARVIS account-profile constraint

A read-only inspection of the production schema and grants found:

- `public.dfm_account_profiles` has required `user_id`, `first_name`, `last_name`, `postcode` and `completed_at` fields.
- An authenticated-user-owned INSERT RLS policy exists.
- The `authenticated` role currently has SELECT but not INSERT table privilege.
- No trigger on `auth.users` or public profile-provisioning RPC was found in the inspected catalog.

The M2.2 source implementation adds a trusted account-profile provisioning Edge Function and a browser profile-completion form. The function validates the bearer token, confirmed email and MFA assurance, derives the owner ID from the verified Auth user, and performs an insert-only write using a server-side service-role secret. The browser never receives this secret. The function is source-only and undeployed; JARVIS remains read-only, so profile provisioning is not operational until separately approved deployment and configuration.

## Account profile provisioning

See [account-profile-provisioning.md](./account-profile-provisioning.md) for the source design, schema constraints, privileged server-side boundary and deployment prerequisites. The service-role key is permitted only as a server-side Function secret; it must never be present in browser code, VITE variables or source control.

## Franchise API boundary

The existing franchise Edge Function source remains separate and undeployed. The frontend franchise service uses the shared authenticated Supabase client to invoke it, so the SDK supplies the active session token. No direct browser call to a privileged database function is introduced.

Franchise HQ is protected by authentication and an AAL2 challenge when the account has a verified MFA factor. Database-side ownership, email confirmation and MFA checks remain authoritative.

## Test boundaries

The pure credential validator has automated tests. These do not prove live Auth provider configuration, email delivery, session persistence in supported browsers, MFA factor enrollment, database profile provisioning or the deployed Edge Function.

Before production use, configure the Supabase Auth site URL and allowed redirect URLs for the approved DFM domain, verify email delivery and confirmation settings, configure the browser public environment values, and run end-to-end tests in a disposable non-production environment.


## Date of birth profile storage

Date of birth is collected as part of the six-field registration form and passed through Supabase Auth signup metadata as onboarding transport so it survives email confirmation. Auth user metadata is user-editable and must never be used for authorization. The canonical DOB is saved as a PostgreSQL `DATE` in the private `public.dfm_account_profiles.date_of_birth` field by the authenticated profile-provisioning function.

The account profile table's existing owner-scoped Row Level Security policies protect the row. DOB must not be included in public-facing profile projections, franchise records, competition data or leaderboard responses. Existing profiles remain NULL until their owners provide DOB. See [account-profile-provisioning.md](./account-profile-provisioning.md) for validation and deployment boundaries.

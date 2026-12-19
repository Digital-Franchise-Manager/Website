# Franchise onboarding API

## Status and deployment boundary

This source implementation is intended for the approved GitHub feature branch only. It has not been deployed. No JARVIS schema, migration, table, policy or database function is changed by these files.

## Request flow

1. The authenticated frontend supplies its current Supabase access token.
2. The Edge Function requires a bearer token and independently resolves the user with Supabase Auth.
3. The request body is allow-listed and validated before any database call.
4. The function calls the existing `public.dfm_save_franchise(p_patch jsonb)` RPC using the user's JWT and the public anon key.
5. The existing database function remains responsible for account-profile, email-confirmation, MFA and ownership checks.
6. The Edge Function returns only the approved franchise identity projection. It never returns the raw database row or database error text.

## Request contract

Required JSON fields:
- `primary_name`: 1–60 characters; must contain an ASCII letter or digit.
- `secondary_name`: 1–60 characters; must contain an ASCII letter or digit.
- `abbreviation`: 3–4 uppercase ASCII letters.
- `primary_colour` and `secondary_colour`: six-digit hexadecimal colours; they must differ.

Optional fields:
- `tertiary_colour`
- `accent_colour`

No client-supplied user ID, ownership ID, launch state, approved logo ID, security choice, finance value or internal metadata is accepted. The database function determines the authenticated owner and its own security-choice default.

## Runtime configuration

The Supabase Edge Function runtime supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY`. No service-role key is used. `DFM_ALLOWED_ORIGIN` is an optional deployment configuration value; configure it to the exact approved DFM web origin before deployment. Without it, browser-origin requests are rejected. Requests without an Origin header remain subject to bearer-token verification.

The Supabase function gateway must be deployed with JWT verification enabled. The function additionally calls `auth.getUser(accessToken)`; it does not trust decoded JWT claims supplied by the browser.

## Frontend integration boundary

The frontend now has a shared Supabase authentication provider in `frontend/core/identity/AuthProvider.tsx`. The franchise service in `frontend/core/franchise/franchise.service.ts` invokes the `franchise-onboarding` Edge Function through that shared Supabase client, allowing the SDK to use the active authenticated session. It does not accept a caller-supplied user ID or privileged key.

The current `FranchiseOnboarding` screen remains an explicitly labelled local identity preview. It does not call the franchise service or persist franchise data. Therefore, the presence of the authentication provider and service implementation does not mean franchise onboarding is operational. The trusted Edge Function remains undeployed, and the UI-to-service workflow is not complete.

The project URL and publishable key are public client configuration, not secrets. They cannot be hidden from a browser user. The service-role key and privileged database credentials must never be placed in frontend code or build variables.

## Security controls and limitations

- POST only; bounded JSON request; strict request field allow-list.
- Bearer token required; Auth user lookup performed server-side.
- Uses the caller's JWT for RPC execution; no service-role privilege escalation.
- CORS allows only the configured exact origin when set; no wildcard origin.
- No-store response, generic database failure response, and minimal response projection.
- Existing RPC enforces email confirmation, profile existence, MFA rules, and authenticated user ownership.
- The existing RPC does not accept a caller-provided owner ID, and its row lock makes initial creation idempotent per authenticated user.
- A future production deployment must configure the exact DFM origin and verify the function's gateway JWT setting. Deployment and production configuration are not part of this source-only task.

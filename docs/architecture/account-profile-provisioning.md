# DFM account profile provisioning

## Status and scope

The browser and Edge Function implementation is present in the repository. The connected Supabase Edge Function named `account-profile-provisioning` was observed as ACTIVE at version 3 during the 2026-12-24 read-only inspection.

This document distinguishes repository source from deployed configuration. No production SQL, migration, Auth setting, Edge Function, secret, or database grant was changed during the inspection. No deployment was performed.

## Observed deployed function configuration

- Function status: ACTIVE.
- Deployed version observed: 3.
- Gateway `verify_jwt`: false.
- The function source independently requires a bearer access token and validates it with Supabase Auth `getUser()`.
- The source reads server-side Supabase URL, publishable-key and secret-key configuration. Credential values are not documented here.
- The function applies an exact configured browser-origin check when an Origin header is supplied.
- The function accepts POST and OPTIONS requests only.

The gateway setting and application-level token verification are separate controls. The observed `verify_jwt=false` setting is a review item; this documentation update does not change it. Evaluate enabling gateway JWT verification alongside the function's own verification before making a separately approved production configuration change.

## Current provisioning request contract

The inspected function source validates only these request fields:

- `first_name`
- `last_name`
- `postcode`

Unknown fields are rejected, including caller-supplied `user_id`. The function derives the profile owner from the verified Auth user. It rejects anonymous users and users whose email is not confirmed. If a verified MFA factor exists, the function requires an AAL2 session.

The function inserts first name, last name, postcode and the verified user's ID. It does not overwrite an existing profile. On a duplicate submission, it checks whether the authenticated user's profile already exists and returns a narrow status response.

The server-side secret is used only within the Edge Function runtime for the privileged database request. Never place a secret key in frontend variables, browser bundles, GitHub source, client requests, logs, or response bodies.

## Date-of-birth discrepancy

The repository's earlier documentation below described date-of-birth collection and persistence as part of the profile provisioning flow. However, the currently inspected Edge Function source validates only `first_name`, `last_name` and `postcode`, and its profile insert does not include `date_of_birth`.

Therefore, this function version does **not** establish that DOB is persisted through this provisioning endpoint. The DOB implementation and live schema must be reconciled separately before anyone claims that signup DOB is stored by this function. Do not add DOB to the function, alter the schema, or apply a migration as part of this documentation-only batch.

## Browser flow and validation

The browser form invokes the trusted Edge Function with first name, last name and a four-digit Australian postcode. The backend derives ownership from the verified Auth user rather than trusting a caller-supplied user ID.

The function repeats server-side validation. Names accept Unicode letters and combining marks, spaces, apostrophes and hyphens, with a maximum length of 60 characters each. Postcode is restricted to four digits.

The current source also checks email confirmation and MFA assurance. The source rejects a request when required security checks cannot be completed.

## MFA and $0 budget

The current browser challenge supports verified TOTP authenticator-app factors. Phone/SMS MFA delivery is not implemented in the browser flow because messaging delivery can introduce provider charges and the project has a strict $0 AUD operating budget. Do not enable paid SMS/WhatsApp MFA delivery without a separate Project Owner decision and a verified $0-cost delivery arrangement.

## Required follow-up verification

Before changing production configuration or extending this flow:

1. Reconcile the deployed Edge Function version with the repository source and confirm the exact deployed source revision.
2. Review whether gateway JWT verification should be enabled while preserving the function's independent token validation.
3. Verify the live `dfm_account_profiles` columns, constraints, grants and owner-scoped policies.
4. Reconcile the DOB signup UI, validation, migration and provisioning contract. Confirm the canonical database field and exact production schema before proposing any change.
5. Test registration, email confirmation, existing-account profile completion, MFA-required and non-MFA accounts, duplicate submissions and cross-account attempts in a non-production environment.
6. Confirm all required secrets are configured server-side without exposing their values.

Any production Auth, database, Edge Function, secret, grant, or deployment change requires a separate explicit approval.

## Security boundary

No direct browser INSERT grant is introduced by this documentation. No SECURITY DEFINER function, database policy, or production setting is changed by this work. The privileged insert remains isolated behind a server-side function that validates the caller and derives ownership from Auth. This design still requires independent deployment/configuration review and end-to-end verification before it can be treated as production-ready.

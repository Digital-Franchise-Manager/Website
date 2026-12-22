# DFM account profile provisioning

## Status and scope
M2.2 source implementation. The signup update adds full-name and postcode metadata to the Supabase Auth registration request and prepopulates the existing profile completion form from that metadata. JARVIS production remains unchanged: no SQL was executed, no migration was applied, no database object or grant was changed, and no Edge Function was deployed. Cloudflare was not changed.

## Existing production schema constraints
The inspected public.dfm_account_profiles table requires user_id, first_name, last_name, postcode and completed_at. No date-of-birth field was confirmed. The production migration ledger contains nine records whose original SQL source was not recovered. Do not invent or replay replacement migration history.

## Source implementation and security boundary
The account-profile provisioning Edge Function remains source-only and unchanged by the signup update. It validates the bearer token, confirmed email and MFA assurance, derives ownership from the verified Auth user and performs an insert-only write using a server-side secret. The browser must never receive a privileged key or submit an account owner ID.

The profile form prefills the full name and postcode from Auth signup metadata. The user can review and correct the values before submitting the existing profile provisioning request. The function continues to receive only first_name, last_name and postcode.

## Date of birth limitation
Date of birth is collected and validated during signup but is not persisted. It is not included in Auth metadata or the current profile provisioning request because the inspected production profile schema has no confirmed date-of-birth column. Persisting it requires a separately reviewed database schema change after the original migration history and live schema have been reconciled. No such database change is included or approved by this source-only task.

## Deployment prerequisites
No Supabase change or deployment is included. Any future database migration, Edge Function deployment or production configuration change requires separate approval. Keep privileged secrets exclusively in server-side Supabase Function configuration; never commit them or expose them in browser bundles, requests or logs.

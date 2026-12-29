# DFM AI Franchise Logo Generator

## User experience

- Reads the primary and secondary franchise names and brand colours from the authenticated registration metadata.
- The user chooses badge/shield or no badge. Badge mode offers six shield silhouettes.
- The user can choose whether the mascot is prominent and add an optional creative prompt.
- Each successful generation creates nine distinct AI artwork concepts.
- The user gets three successful batches maximum: initial generation plus two retries (27 concepts total).
- A failed batch is marked failed and does not consume an allowance.
- All successful batches remain visible and exactly one concept can be selected as the official logo.
- Franchise onboarding rejects completion until a selected logo exists.

## Typography and composition

The inference endpoint asks the image model for artwork without lettering. It then composes the returned artwork into a private SVG with the exact registered names overlaid by deterministic SVG text. The primary name is always above the secondary name; the secondary name is always larger. This avoids relying on diffusion-model text rendering for the franchise name hierarchy.

For no-shield requests, the generated mascot/emblem artwork occupies the upper area and typography is below it. Shield requests ask the model for the selected shield style with the mascot integrated into the crest; the two registered names are still composed underneath in the required order.

## Runtime configuration

The Supabase Edge Function `franchise-logo-generator` requires these server-side secrets:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN` (Workers AI inference permission only)
- `DFM_ALLOWED_ORIGIN` (the exact production or preview frontend origin)

Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the Edge Function runtime. Never add the Cloudflare token to a `VITE_` variable or commit it to source control.

The model is Cloudflare Workers AI `@cf/black-forest-labs/flux-2-klein-4b`. Its documented REST input is multipart form data with prompt, width and height. The function calls the model server-side, uploads generated SVGs into the private `dfm-franchise-logos` Storage bucket, and returns no public asset URLs.

## Cost and limits

Cloudflare Workers AI documents a 10,000-Neuron daily free allocation. On Workers Free, requests above the free allocation fail; Workers Paid can incur usage charges above the allocation. The exact Neuron consumption varies by model and request. The three-batch user limit is separate from the Cloudflare account-wide daily allocation. No paid plan upgrade is performed by this change.

## Database and deployment

Migration: `20261229000100_dfm_ai_franchise_logo_generator.sql`.

It creates the per-user generation ledger, private Storage bucket and ownership policies, and security-definer RPCs that reserve, complete, fail and select generations. Generation reservation is serialized per user. Abandoned reservations older than 20 minutes are released. The frontend cannot directly write generation counts or change the stored concept list.

This repository has an existing Supabase migration-source reconciliation hold documented in `supabase/migrations/README.md`. Do not apply this migration to production or run a bulk migration push until that hold is resolved and the separate production migration approval is obtained.

## Verification checklist

1. Apply the migration in an isolated Supabase environment.
2. Configure the three Edge Function secrets in a non-production environment.
3. Deploy the function to that non-production environment.
4. Verify one batch creates exactly nine SVG assets and one database row.
5. Verify retries stop after three successful batches, including concurrent requests.
6. Force an inference or upload failure and verify the attempt is released and partial assets are removed.
7. Verify one user cannot list or sign another user's assets or select another user's concept.
8. Verify the franchise-onboarding function rejects users with no selected logo.
9. Run the repository typecheck, build and security tests.

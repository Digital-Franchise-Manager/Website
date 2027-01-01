# DFM Research-Integrated Franchise Logo Generator

## Purpose and research basis

The Logo Studio uses the *Sports Franchise Branding Encyclopedia — Revised Edition* (12 November 2026) as a design and production reference. The report is an editorial reference, not a formal certification standard or a live catalogue of team marks. Its recommendations are treated as professional design guidance, not universal laws.

The implementation applies these report principles:

- A sports identity is a controlled family of marks, not one isolated logo.
- Begin with a brief covering sport, audience, competitive level, geography, local identity, intended uses and rights constraints.
- Prioritise a recognisable silhouette, coherent shape language, optical balance, negative space and detail that survives small-size use.
- Treat shield geometry, mascot archetypes, grids and typography as creative tools rather than mandatory formulas.
- Distinguish the primary mark, secondary mark, mascot, lettermark, wordmark, simplified mark and one-colour mark.
- Consider mobile, broadcast, jersey, cap, signage and licensing contexts separately.
- Require human review for cultural suitability, trademark clearance and manufacturing readiness.

The research reference is not copied into the prompt as a list of existing team logos. The generator uses the design principles above and asks for original artwork. It must not trace, imitate or closely reproduce an existing professional team's identity.

## Domestic competition scope

Every generation request now requires:

- Country.
- Sport.
- Domestic professional competition.

Optional context includes division/tier, franchise home city or region, and local heritage notes. The generation prompt explicitly excludes national representative teams, international teams, World Cup teams, Olympic teams and international tournament identities.

Local history and cultural information supplied by a user is treated as a design input, not as independently verified fact. The generator must not invent historical claims or sacred/restricted cultural motifs. Where Indigenous or community-associated references are proposed, appropriate consultation and permission must occur before commercial use.

## User experience

- Reads the primary and secondary franchise names and registered brand colours from the authenticated user's metadata.
- Requires domestic competition context before generation.
- The user chooses badge/shield or open-mark composition. Badge mode offers six shield silhouettes.
- The user can choose whether the mascot is prominent and add an optional creative prompt.
- Each successful generation creates nine distinct AI artwork concepts.
- Each concept is composed into ten coordinated identity assets: primary logo, secondary mark, mascot mark, lettermark, wordmark, simplified mark, monochrome mark, banner logo, story logo and icon logo.
- The user gets three successful batches maximum: initial generation plus two retries (27 concepts and up to 270 identity assets total).
- A failed batch is marked failed and does not consume an allowance.
- All successful batches remain visible and exactly one concept can be selected as the official logo.
- Franchise onboarding continues to require one selected concept.
- SVG source assets remain stored in the private bucket. The browser renders each approved asset to PNG for preview and individual download.

## Composition and output

The image model is instructed to create isolated artwork without lettering, words, numbers, scenes, mockups or watermarks. The application applies the exact registered franchise names as SVG typography for applicable lockups. The primary name remains above the larger secondary name.

The SVG canvas has no background rectangle. PNG export is rendered in the browser from the SVG source, preserving canvas transparency and any alpha transparency present in the generated artwork. Image models can still produce unwanted background pixels despite prompt instructions; generated artwork must therefore be visually inspected and rejected or corrected if it is not genuinely transparent. The application must not describe an opaque background as transparent.

The ten assets are derived from each concept's artwork and use the registered palette. The wordmark, lettermark, mascot and simplified mark have intentionally different information density and application roles. The banner and story assets use landscape and portrait canvases respectively. The icon uses a reduced-detail square canvas.

## Runtime configuration

The Supabase Edge Function `franchise-logo-generator` requires these server-side secrets:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN` (Workers AI inference permission only)
- `DFM_ALLOWED_ORIGIN` (the exact permitted frontend origin)

Supabase supplies `SUPABASE_URL` and `SUPABASE_ANON_KEY` to the Edge Function runtime. Never add the Cloudflare token to a `VITE_` variable or commit it to source control.

The model is Cloudflare Workers AI `@cf/black-forest-labs/flux-2-klein-4b`. The function calls the model server-side, uploads generated SVG assets into the private `dfm-franchise-logos` Storage bucket, and returns no public asset URLs. The browser receives short-lived signed URLs only for the authenticated owner's assets.

## Cost and limits

The generator keeps the existing nine inference calls per batch and three successful batches per user. It does not introduce a paid provider, paid plan upgrade or new external research service. Cloudflare free allocation limits still apply; when the free allocation is exhausted, generation may fail rather than silently moving the project to paid usage. Account-level free-tier availability must be checked by the project owner before any production activation.

Each concept now has ten SVG compositions embedding the concept artwork. This increases private Storage use relative to the previous one-SVG-per-concept implementation. Monitor free-tier storage limits before enabling large-scale use. No production service or account setting is changed by this source-code integration.

## Database and deployment boundary

The existing migration remains the schema source: `20261229000100_dfm_ai_franchise_logo_generator.sql`.

The existing JSONB `concepts` field stores each concept's primary path and an `identity_assets` array. No new table, column, policy, bucket or migration is introduced by this integration. The existing bucket permits SVG objects; browser-side PNG exports are downloads and are not written back to Storage.

This repository has an existing Supabase migration-source reconciliation hold documented in `supabase/migrations/README.md`. Do not apply migrations, deploy the Edge Function, change secrets, or run a production migration push until that hold is resolved and separate production approval is obtained.

Cloudflare configuration and production deployment are explicitly outside this change. The integration changes source code only.

## Security and rights controls

- User identity is obtained from the validated bearer token; the client cannot provide an owner ID.
- Franchise names and palette values are read from the authenticated user record, not trusted from the request body.
- Research context and creative prompt fields are length-limited and control characters are removed.
- The Cloudflare token remains server-side.
- SVG text is XML-escaped and generated artwork is embedded as base64 data rather than interpreted as executable markup.
- Generated files remain in the private bucket and use owner-scoped Storage policies.
- The design prompt forbids copying existing team marks, league marks, sponsors, uniforms, player likenesses and third-party artwork.
- Trademark and cultural clearance are not automated. Human review is required before commercial release.

## Verification checklist

1. Run the repository frontend typecheck and production build.
2. Run the security test suite, including the research integration tests.
3. Verify that the UI requires country, sport and domestic competition.
4. Verify that all ten identity asset types are generated and linked to each of the nine concepts.
5. Verify the SVG roots contain no opaque background rectangle and the browser exports PNG.
6. Inspect output alpha channels; reject concepts whose embedded artwork has an unwanted solid background.
7. Verify failed partial uploads are removed and the generation reservation is released.
8. Verify retries stop after three successful batches, including concurrent requests.
9. Verify one user cannot list or sign another user's assets or select another user's concept.
10. Verify the franchise-onboarding function still rejects users with no selected logo.
11. Do not deploy, apply migrations, alter production Supabase, or change Cloudflare configuration as part of these checks.

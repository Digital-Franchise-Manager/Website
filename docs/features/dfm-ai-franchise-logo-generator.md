# DFM Research-Integrated Franchise Logo Generator

## Research basis and implementation boundary

This integration applies the DFM *Software Engineering Research Report* dated 16 December 2026 to the existing franchise Logo Studio. The report is an engineering reference for DFM's React/Vite/TypeScript, Supabase, Cloudflare and GitHub architecture. It is not a sports-logo catalogue or a source of existing team artwork.

The implementation follows the report's recommendations that are applicable to this feature:

- Keep the feature inside the existing modular monolith and its franchise bounded context; do not introduce a new microservice.
- Keep the React UI typed, responsive and mobile-first.
- Validate all request fields on the server; client validation is usability only.
- Authenticate requests with Supabase JWT validation and use the authenticated user as the sole ownership source.
- Keep Cloudflare credentials server-side and return only generic client errors.
- Reuse the existing private Storage bucket, RLS policies and JSONB generation ledger rather than introducing an unapproved schema change.
- Retain a per-user generation cap and serialized database reservation.
- Add focused automated security and regression tests.
- Keep all changes within the $0 AUD budget and stop rather than silently introducing paid services.
- Protect `main`, work on a feature branch and require CI/review before any merge.

The supplied report recommends temporal throttling for heavy endpoints and monitoring of request/error rates. The current database reservation already serializes each user's generation requests and limits successful batches to three. It does not implement a global or time-window Cloudflare WAF rule. Adding a durable temporal limiter or Cloudflare WAF configuration would require a separately approved database or Cloudflare change and is intentionally outside this source-only task.

## Domestic competition context

Every generation request requires:

- Country.
- Sport.
- Domestic professional competition.

Optional context includes division/tier, franchise home city or region, and local heritage notes. The generation prompt explicitly excludes national representative teams, international teams, World Cup teams, Olympic teams and international tournament identities.

The domestic scope is supplied by the user. The feature does not claim to independently verify that a named competition is professional or domestic. Any later live research connector or verified competition registry would require its own evidence, data and security review.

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
- SVG source assets remain stored in the private bucket. The browser renders assets to PNG for preview and individual download.

## Architecture and data flow

The feature remains in the existing React 19/Vite/TypeScript frontend and existing Supabase Edge Function. It does not add a new backend service or change the domain boundary.

1. The authenticated React client collects domestic competition context and sends a bounded request to the existing Edge Function.
2. The Edge Function validates the request size, action, required context and allowed shield shape.
3. The Edge Function validates the bearer token with Supabase Auth and obtains the authenticated user's registered franchise names and colours from the user record.
4. The existing database reservation RPC serializes the user's generation request and enforces the existing three-successful-batch limit.
5. The Edge Function calls Cloudflare Workers AI server-side and composes the returned artwork into ten SVG identity variants for each of nine concepts.
6. Assets are uploaded to the existing private Storage bucket under the authenticated user's own folder.
7. The existing completion RPC stores nine concept records in the existing JSONB field. Each record contains the primary asset path and an `identity_assets` array.
8. The frontend obtains short-lived signed URLs for the authenticated user's assets, renders PNG previews locally and offers individual PNG downloads.

The existing migration's completion function validates that exactly nine concepts are saved. The new asset variants are nested within each concept's existing JSONB object; no new table or column is required.

## Composition and output

The SVG canvas has no background rectangle. The image model is instructed to create isolated artwork without lettering, words, numbers, scenes, mockups or watermarks. The application applies the exact registered franchise names as SVG typography for applicable lockups. The primary name remains above the larger secondary name.

PNG rendering occurs in the browser. It preserves canvas transparency and any alpha transparency present in the generated artwork. Image models can still produce unwanted background pixels despite prompt instructions; generated artwork must therefore be visually inspected and rejected or corrected if it is not genuinely transparent. The application must not describe an opaque background as transparent.

The ten assets are derived from each concept's artwork and use the registered palette. The banner and story assets use landscape and portrait canvases respectively. The icon uses a reduced square canvas. The generated assets are design previews and editable SVG masters, not certified print or embroidery production files.

## Security controls

- User identity is obtained from the validated bearer token; the client cannot provide an owner ID.
- Franchise names and palette values are read from the authenticated user record, not trusted from the request body.
- Research context and creative prompt fields are length-limited and control characters are removed.
- The Cloudflare token remains server-side and is never returned to the browser.
- SVG text is XML-escaped and generated artwork is embedded as base64 image data rather than interpreted as executable markup.
- Generated files remain in the existing private bucket and use the existing owner-scoped Storage policies.
- The three-batch reservation is enforced by the existing database function, including its per-user advisory lock.
- Errors returned to the client are generic; internal stack traces and provider credentials are not returned.
- The request body has an 8 KiB limit and image payloads are size-checked before asset composition.
- The feature does not add public asset URLs, new public endpoints or new credential-bearing frontend variables.

## Mobile and accessibility

The Logo Studio uses responsive grid layouts and reflows the research fields and identity assets for narrow screens. Inputs remain labelled, native form controls are used, and generated images receive descriptive alternative text. PNG rendering uses the browser's Image and Canvas APIs rather than relying on hover-only interaction.

The report calls for Android and iOS verification, keyboard navigation and screen-reader testing. Those device-level checks remain part of the required QA process and are not claimed as completed by a source review.

## Cost and infrastructure

The feature does not introduce a paid provider, paid plan upgrade, new external research service or new infrastructure resource. Cloudflare Workers AI free allocation limits still apply; when the free allocation is exhausted, generation may fail rather than silently moving the project to paid usage.

Each concept now has ten SVG compositions embedding the concept artwork. This increases private Storage use relative to the previous one-SVG-per-concept implementation. Monitor free-tier storage limits before enabling large-scale use. No production service or account setting is changed by this source-code integration.

## Database and deployment boundary

The existing migration remains the schema source: `20261229000100_dfm_ai_franchise_logo_generator.sql`.

No new table, column, policy, bucket or migration is introduced by this integration. The existing bucket permits SVG objects; browser-side PNG exports are downloads and are not written back to Storage.

This repository has an existing Supabase migration-source reconciliation hold documented in `supabase/migrations/README.md`. Do not apply migrations, deploy the Edge Function, change secrets, or run a production migration push until that hold is resolved and separate production approval is obtained.

Cloudflare configuration and production deployment are explicitly outside this change. The integration changes source code only.

## GitHub and verification

The changes are isolated on `feat/dfm-logo-research-integration` and proposed in draft PR #154 against `main`. The branch is not merged. The PR is draft-only and no deployment workflow was triggered.

The report requires tests to actually execute and explicitly prohibits claiming a pass without a run. No GitHub Actions workflow run or commit status was returned for the branch/PR during this verification pass. Therefore the tests below are added but are not yet reported as passing.

Required verification:

1. Run `npm run typecheck`.
2. Run `npm run build`.
3. Run `npm run test:security`, including `tests/security/franchise-logo-research.test.mjs`.
4. Verify that the UI requires country, sport and domestic competition.
5. Verify that all ten identity asset types are generated and linked to each of the nine concepts.
6. Verify the SVG roots contain no opaque background rectangle and browser PNG exports preserve alpha transparency.
7. Verify failed partial uploads are removed and the generation reservation is released.
8. Verify retries stop after three successful batches, including concurrent requests.
9. Verify one user cannot list or sign another user's assets or select another user's concept.
10. Verify the franchise-onboarding function still rejects users with no selected logo.
11. Perform Android and iOS responsive, keyboard and screen-reader checks.
12. Do not deploy, apply migrations, alter production Supabase, or change Cloudflare configuration as part of these checks.


## Official primary logo composition rules

The Logo Studio offers exactly four primary logo types:

1. **Mascot + Wordmark** — no enclosing badge. The mascot or visual feature is always above the wordmark. Primary Name appears underneath in smaller lettering; Secondary Name appears below it in larger lettering.
2. **Mascot + Wordmark + Shaped Badge** — the mascot and full wordmark are contained within a shaped badge. The user chooses whether the wordmark is above or below the mascot.
3. **Lettermark + Shaped Badge** — circular or shield-shaped badge, with horizontal, vertical or diagonal lettermark orientation. The full team name remains present. Circular badge typography places Primary Name along the upper 180-degree arc and Secondary Name along the lower 180-degree arc.
4. **Lettermark** — standalone lettering without an enclosing badge. Primary Name and Secondary Name appear underneath the lettermark.

Lettermark text defaults to the first letter of Primary Name plus the first letter of Secondary Name. The registered team abbreviation is an optional replacement, not additional lettering. Metallic finishes are prohibited. The AI derives an original mascot or visual feature from the registered team identity rather than requiring an animal-category selection.

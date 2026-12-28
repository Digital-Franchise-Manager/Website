# DFM construction persistence contract

**Status:** Source-level contract and proposal only. No production database object or data was changed.

## Current verified boundary

The Construction Studio currently stores a complete property snapshot in browser local storage. It is not server-authoritative. The connected Supabase project has existing franchise progression tables and authenticated HQ RPCs, but the current inventory model stores catalogue ownership, level and operational status only. It does not store 3D site coordinates, rotations, property dimensions, construction transactions or a complete construction scene.

The live dfm_franchise_catalog contains 18 configured progression items and dfm_franchise_inventory records owned items. The dfm_franchise_hq_state() RPC returns catalogue, holdings, balances and ledger summaries. Existing purchase and upgrade RPCs are the authoritative financial path for those existing catalogue items. They must not be bypassed by browser-side balance edits.

The current Franchise Overview passes a lower-cased franchise abbreviation to Construction Studio as its local storage key. That is a preview namespace, not an immutable franchise identifier or proof of authenticated ownership. The current onboarding screen explicitly remains a local preview.

## Required target model

The server persistence design must separate three concepts:

1. **Franchise ownership** — derived from the authenticated session and the existing franchise record. The browser must never choose an arbitrary user or franchise owner.
2. **Commercial ownership and finance** — existing HQ catalogue, inventory, purchase/upgrade RPCs and append-only ledger remain authoritative for their existing item keys. Do not create a second treasury, duplicate ledger or browser-controlled balance.
3. **Physical site layout** — a separate versioned property-layout record stores the 3D scene: property dimensions, asset instances, catalogue references, position, rotation, footprint snapshot, lifecycle status and layout revision.

A proposed layout row is scoped to the existing dfm_franchises.user_id key and contains:
- user_id uuid primary/foreign key;
- layout_version integer;
- revision bigint for optimistic concurrency;
- layout jsonb containing the validated scene representation;
- updated_at timestamptz.

The row must be owner-scoped by RLS (auth.uid() = user_id) for SELECT, INSERT and UPDATE. UPDATE requires both USING and WITH CHECK. No client-supplied owner identifier may override the authenticated user. JSON size, array counts, numeric ranges, known catalogue IDs and property bounds must be validated server-side. The server must reject stale revisions rather than silently overwriting another tab/device's newer layout.

The proposed layout record must not hold authoritative treasury values, credit limits, finance quotes, posted transactions, payroll, or duplicated HQ inventory. Those remain in the existing finance/progression domain.

## Persistence API contract

The future authenticated service should expose:
- loadConstructionLayout() — resolves current authenticated user and franchise server-side; returns the latest layout and revision.
- saveConstructionLayout(layout, expectedRevision) — validates the scene and performs an atomic compare-and-swap update; returns the new revision.
- resetConstructionLayout(expectedRevision) — explicit, owner-scoped reset to the canonical starter layout; never implicit on parse or network failure.

The service must distinguish not_configured, unauthenticated, not_found, conflict, invalid_layout and unavailable. The UI must not display a saved/success state until the server confirms the write. Local drafts may remain as an explicitly labelled offline cache, but must not silently become authoritative.

## Migration and deployment gate

The connected Supabase project's branch inventory currently exposes only the default branch, whose migration status is MIGRATIONS_FAILED. The hosted ledger contains 20 entries; nine original SQL sources are missing and the remaining candidate files are not proven equivalent to the originally applied SQL. The project budget is $0 AUD and a hosted development branch may incur compute charges.

Accordingly:
- This document is a proposal, not a migration.
- Do not add a synthetic historical migration or place unverified SQL in the canonical migration replay path.
- Do not apply DDL, change RLS/grants, deploy an Edge Function, or alter production data as part of this PR.
- Obtain a provenance-verified schema baseline and a zero-cost isolated PostgreSQL/Supabase Auth test environment before integration testing.
- Obtain separate Project Owner approval and a reviewed migration/deployment plan before any production database operation.

## Delivery sequence

1. Validate and version local snapshot data; preserve corrupt or unsupported saves rather than overwriting them.
2. Reconcile the current catalogue with the HQ-owned catalogue and purchase/upgrade RPCs.
3. Establish immutable authenticated franchise identity in the frontend.
4. Add the layout migration proposal as a reviewed, provenance-safe migration after the database baseline gate is satisfied.
5. Implement authenticated load/save with optimistic concurrency and server-side RLS tests.
6. Integrate scene ownership, construction lifecycle and asset maintenance views.
7. Add model registry and detailed GLB assets without changing the domain ownership model.

## Non-goals

- No direct production Supabase changes.
- No Cloudflare changes or deployment.
- No fabricated prices, leases, construction costs, engineering dimensions or operational rules.
- No second financial ledger or parallel employee model.
- No claim that local browser storage is cloud persistence.

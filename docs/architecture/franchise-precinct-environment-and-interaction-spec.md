# Franchise Precinct Environment and Interaction Specification

**Status:** Implementation contract / design specification  
**Scope:** DFM Franchise HQ 3D precinct and six environment variants  
**Budget:** $0 AUD  
**Production boundary:** No production Supabase, Cloudflare, Auth, Storage, DNS or deployment changes are authorised by this specification.

## 1. Product objective

Franchise HQ opens into a selectable, interactive 3D franchise precinct. The precinct is the primary navigation surface for physical franchise operations. Users select a building, field, transport asset or development parcel in the scene to open that object's management workspace.

This is not a conventional page with a permanent left navigation rail. Navigation is provided by the scene, a compact horizontal context bar, and a selected-object workspace. No global or nested permanent sidebar is permitted.

## 2. Environment profiles

The precinct engine must support six distinct environment profiles. Each profile changes the world context, not the underlying franchise domain model.

| Profile | Environmental character | Site planning implications |
|---|---|---|
| Metro CBD | Dense urban blocks, mixed-use towers, constrained street frontage, hardscape and transit | Compact parcel, vertical development, limited surface parking, strong public-transport context |
| Suburban | Residential streets, detached housing, local roads, parks and established community facilities | Medium parcel, surface parking, shared community recreation and staged expansion |
| Coastal | Beach/coastal vegetation, dunes or foreshore context, coastal roads and salt-exposed materials | Coastal setbacks and erosion/flood overlays must be treated as planning constraints, not decorative assumptions |
| Regional | Regional town centre, light industrial edges, open recreation land and arterial access | Larger parcel, community and visitor facilities, road access |
| Rural | Agricultural land, low-density roads, paddocks and rural landscape | Large site envelope, long service runs, separated development zones |
| Remote / Outback | Arid terrain, sparse vegetation, remote road access and high-exposure climate | Large distances, logistics constraints, water/power resilience and staged construction |

Environment profiles must be data-driven configuration, not six separately hard-coded copies of the application. They may define scenery, vegetation, terrain palette, sky/light, road context, parcel envelope, zoning overlays and default camera framing. They must not silently change game-economy values.

## 3. Shared facility domain

All six environments use one shared facility catalogue and interaction contract. The initial target set is:

- Clubhouse
- Main home ground
- Training field
- Grandstands and spectator concourse
- Carpark and vehicle access
- Medical centre
- Youth academy
- Training grounds / high-performance centre
- Merchandise store
- Pub
- Leagues club
- Motel / hotel progression
- Residential apartments
- Vacant development parcels

Each selectable object must have a stable domain key, display name, category, lifecycle state, transform, footprint, environment compatibility, interaction capability and provenance. A scene mesh identifier is not a domain identifier. Scene objects resolve to stable asset IDs supplied by the domain model.

## 4. Interaction contract

1. Tapping/clicking an object selects its stable asset ID.
2. The selected object receives a visible outline/highlight and an accessible selected-state announcement.
3. A responsive object workspace opens in the main content region; it is not a persistent side rail.
4. The workspace shows only fields supported by a verified domain contract. Unknown capacity, condition, valuation, cost, staffing, opening hours and revenue remain explicitly unavailable.
5. Workspace actions are classified as read-only, reversible draft, or consequential mutation.
6. Consequential operations require a confirmation step, server-side authorisation, franchise scoping, idempotency and an audit record before they are presented as executable.
7. Deselect, Escape, close and scene-background selection return to the precinct overview without losing unsaved changes silently.
8. Keyboard focus and screen-reader state must follow object selection and workspace opening.

## 5. 3D scene and technical boundaries

- Preserve the existing Three.js editor as a prototype until its state model is replaced or explicitly adapted.
- Separate environment rendering, shared site geometry, facility models, interaction/picking, camera controls and domain state into independent modules.
- Reuse geometry/materials where possible; use instancing for repeated vegetation, lights, parking bays, seats and other repeated assets.
- Use level-of-detail and visibility culling for mobile performance. The primary design target includes Android 13 mobile devices.
- Use pointer/touch controls that do not block page scrolling outside the canvas. Provide visible orbit, reset-camera and zoom controls for touch users.
- Do not make object selection depend on mesh display names or array order.
- Keep a single coordinate convention and explicit metres-to-render-units conversion. Store layout transforms in metres, not pixels.
- Field geometry is a verified fixed-size domain object: 100 m between goal lines, 8 m in-goals at each end, 116 m total length, 68 m width. Both full-size fields must share identical dimensions and marking definitions.
- Other building footprints, parking capacity and site dimensions remain provisional until supported by survey/design evidence.

## 6. Persistence and security boundary

The current Construction Studio stores a versioned snapshot in browser local storage. Its browser-supplied franchise key, editable treasury and credit inputs, entered acquisition quotes and local transaction history are prototype simulation inputs only. They are not proof of franchise ownership, authoritative finance or production construction records.

The existing HQ state RPC is not a safe substitute for a read-only precinct query: the repository's authoritative contract audit records that it can update elapsed construction inventory. Do not call it automatically from a dashboard or scene loader.

Before server persistence is introduced, define and review:
- franchise-scoped site and layout revision identifiers;
- server-derived actor and franchise ownership;
- stable asset and catalogue references;
- validated transforms, footprints, bounds and collision rules;
- optimistic concurrency / revision conflict handling;
- audit history for placement, movement, construction, upgrade and demolition;
- idempotent command identifiers;
- permission and role boundaries;
- safe migration provenance and isolated integration tests.

Never write browser-supplied balances, prices, costs, ownership, construction status or asset valuation as authoritative values. No production schema changes are part of the first visual implementation.

## 7. Facility workspace boundaries

The selected object determines the management workspace:

- Clubhouse: clubhouse condition, available spaces, clubhouse-only upgrade path, commercial pricing and approved sponsorship/amenity workflows.
- Home ground: field condition, groundskeeping, grandstands and matchday setup. Stadium amenities are selected and managed as their own objects.
- Carpark: layout, access, vehicle fleet and approved pricing workflow.
- Medical centre: injury list and verified return information only when the relevant player/medical data contract exists.
- Youth academy: eligible debut-season players only when verified player-history data exists.
- Training grounds: upcoming matchups and coach material only when competition read models are connected.
- Commercial facilities: staffing, operating status, maintenance and revenue only when the appropriate server-side contracts exist.
- Vacant parcel: planning constraints, compatible catalogue and development proposal; no purchase or construction is executed by scene placement alone.
- Catalogue selection submits a request to the deterministic precinct Building Planner. The planner searches only designated development zones and validates footprint, property bounds and collision clearance against existing assets.
- Users may approve or cancel the proposed planner location. Ground taps cannot place catalogue assets directly. If no compliant position exists, the planner rejects the request with an explanation.
- A shared `backend/core/construction/precinct-layout.ts` defines the concept site envelope, protected facility footprints and designated development zones in the same coordinate frame as the detailed masterplan scene. The zones are indicative concept geometry, not surveyed civil/site data or statutory zoning; they require design verification before production use.
- The Three.js construction viewport renders the current planner proposal as a translucent footprint preview. Ground taps cannot place or move assets; only explicit approval of a planner-generated proposal commits a local prototype asset.
- Starter facility coordinates are aligned to the detailed masterplan concept: main field at (0, -58), clubhouse at (-12, -143), and carpark at (-105, -145). The second field remains at (0, 58) in the masterplan scene; the starter-state model currently represents only the main field.

## 8. Delivery stages

### Stage 1 — Safe scene foundation
- Extract environment profile types and a registry for six environments.
- Separate environment scenery from site assets.
- Add deterministic profile selection and a default environment.
- Preserve current site model and field dimensions.
- Add profile schema and scene configuration tests.

### Stage 2 — Shared selectable object registry
- Add stable asset keys and scene-to-domain selection mapping.
- Add selection state, keyboard/touch behaviour and object workspace shell.
- Verify no permanent side rail at desktop or mobile widths.

### Stage 3 — Environment-specific visual composition
- Implement six distinct scenery/parcel profiles.
- Add profile-specific camera framing, terrain, vegetation, roads and context.
- Keep facility domain keys and behaviour consistent across profiles.

### Stage 4 — Facility-specific workspaces
- Add read-only detail panels with honest unavailable states.
- Connect only existing, verified read contracts.
- Keep mutations disabled until each server contract is approved and tested.

### Stage 5 — Authoritative persistence and operations
- Design server contracts and migration provenance.
- Add isolated integration tests and concurrency/idempotency coverage.
- Implement approved operations with franchise scope and audit.
- Do not use production for test writes.

### Stage 6 — Performance and release verification
- Validate Android, tablet and desktop performance.
- Test touch, keyboard, reduced-motion, loading, empty, error and denied states.
- Verify scene geometry, field equality, bounds and collisions.
- Verify Classic/Draft and all four financial contexts remain isolated.

## 9. Acceptance criteria

- Exactly six environment profiles are selectable and visually distinguishable.
- Shared facility keys and object interactions behave consistently across all profiles.
- Both full-size rugby league fields are dimensionally identical at 116 × 68 m overall, with 100 m between goal lines and 8 m in-goals.
- Every selectable scene object resolves to a stable domain asset ID.
- No permanent left/right sidebar exists at any supported viewport.
- Object workspace opens in the primary content area and is keyboard/touch accessible.
- Unverified business data is shown as unavailable, never fabricated.
- No browser-side financial input is represented as live treasury or authorised spending.
- No production backend or deployment change occurs without separate approval.
- CI covers environment configuration, object registry, geometry and navigation behaviour.

## 10. Existing prototype limitations to resolve

The current Construction Studio uses browser local storage, exposes prototype treasury/credit fields and allows user-entered purchase/lease/finance quotes. The 3D viewport contains a useful Three.js facility model but is not yet a complete six-environment franchise precinct. The detailed masterplan HTML remains a separate read-only reference iframe; its concept geometry is represented by the shared typed site-layout definition used by the planner. These are prototype boundaries, not completed production workflows.

This specification intentionally separates visual implementation from financial and persistence authority so that the precinct can progress without silently converting local prototype state into live franchise operations.

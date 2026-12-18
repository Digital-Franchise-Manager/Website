# DFM Visual Foundation — Engineering Handover

**Project:** Digital Franchise Manager  
**Department:** Visual Arts & UI Design  
**Status:** Phase 1 foundation / design preview  
**Branch:** `feat/dfm-visual-foundation`

## 1. Scope

This branch establishes the initial React 19 + TypeScript + Vite frontend shell. It is a presentation prototype, not a connected production application. No backend actions, competition results, balances, player data, authentication, or permissions are simulated as authoritative.

## 2. Local development

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## 3. Corporate design tokens

| Token | Value | Use |
|---|---|---|
| Mint Green | `#A8E6CF` | Secondary brand accent, focus and selected surfaces |
| Lime Green | `#B7F000` | Primary action and key active state |
| Pitch Black | `#080B08` | Application foundation |
| Pure White | `#FFFFFF` | High-emphasis text and contrast |

Neutral greens and dark surfaces are used as interface neutrals. Forest Green and Charcoal remain unresolved pending Project Owner palette approval. Franchise-level colours must not override DFM corporate tokens.

Fonts are system-local; the prototype has no remote font dependency.

## 4. Navigation model

Only one contextual navigation list is rendered at a time:

- **Global contexts:** DFM HQ, Franchise, DRL, Account.
- **Franchise:** Precinct Overview, Chat, Stadium, Facilities, Assets, Staff, Finances, Sports.
- **Stadium Management:** Overview, Finances, Playing Field, Grandstand, Amenities, Facilities, Assets, Staff.
- **Classic:** Overview, Squad, Trades, Bank, Leagues, Rankings, Awards.
- **Draft:** Overview, Squad, Draft Room, Waivers, Leagues, Rankings, Awards.

Classic and Draft use independent navigation definitions and page namespaces. Franchise Treasury, Stadium Finances and Classic Bank are separate financial domains and must not be merged.

The default prototype route is the Franchise Precinct.

## 5. Initial screen coverage

| Screen / component | Current implementation |
|---|---|
| Global application shell | Header, contextual sidebar, mobile bottom navigation |
| Franchise Precinct | Conceptual isometric SVG scene and selectable object pins |
| Precinct object panel | Identity, level, condition, capacity, upgrade and requirement placeholders |
| DFM HQ | Overview metrics and quick links |
| Franchise management | Initial Chat, Facilities, Assets, Staff, Finances and Sports destinations |
| Stadium Management | Dedicated responsive module with eight sections, stadium finance placeholders, consolidated asset register, validated DFM Playing Field geometry model, Grandstand Engineering registers, a dedicated Stadium Amenities Engineering workspace for spectator services and maintenance evidence, and a Stadium Facilities Engineering workspace for team, match, medical, media, public circulation and building-service spaces |
| DRL Gateway | Separate Classic Cup and Draft Premiership launch cards |
| Classic Cup | Independent navigation and overview destinations |
| Draft Premiership | Independent navigation and overview destinations |
| Account | Initial privacy, security and accessibility destination cards |
| Notifications | Empty-state placeholder |

The complete screen inventory in the master design handover remains the target. This branch is the initial reusable shell and first screen group, not completion of all listed screens.

## 6. Spatial precinct rules

The precinct SVG is a conceptual navigation illustration. It is not a surveyed site plan and must not be used as a regulation NRL field model. Detailed playing-field geometry must be implemented separately against the NRL construction standard.

Selectable objects open a contextual drawer. Data fields are placeholders until server contracts are supplied.

## 7. Responsive and accessibility baseline

- Mobile-first breakpoints with desktop sidebar and mobile bottom navigation.
- Touch-friendly controls and safe-area padding.
- Keyboard-visible focus outlines.
- Reduced-motion media query.
- Semantic buttons and labelled navigation regions.
- Responsive precinct layout, cards and metric grids.

Further accessibility validation, screen-reader testing, landscape testing and browser/device QA remain outstanding.

## 8. Engineering integration boundaries

Backend integration must supply authoritative data for:

- Franchise identity, progression, rank, reputation and membership.
- Franchise treasury balances, transactions, asset values and project costs.
- Stadium operating budgets, income, expenditure, maintenance and financial reporting.
- Stadium asset specifications, unique asset tags, acquisition and ownership records, condition assessments, maintenance histories, approved valuations, depreciation policies, replacement planning, disposal records, facilities, amenities and verified capacity.
- Permissions, stadium staff assignments, qualification and licence evidence, availability, rosters, induction, training, shift handovers and contracts.
- Classic scoring, player prices, break-even, trades and Classic Bank.
- Draft player ownership, draft order, waivers, roster validation and outcomes.
- Notifications, messages and moderation outcomes.

A success state must only appear after a successful server response. Do not expose service URLs, private endpoints, database metadata, credentials or secrets in public UI code.

## 9. Known limitations / next work

1. Implement all specified screen destinations and route-level components.
2. Replace conceptual object metadata with typed API contracts when supplied.
3. Validate the DFM NRL Playing Field Construction Standard against the current applicable NRL competition marking diagram, including scrum markings, number orientation, arrows, run-off and venue-specific requirements.
4. Connect Stadium Amenities and Facilities records to verified venue plans, operating arrangements, inspection evidence and maintenance histories; connect Stadium Staff & Operations to verified personnel, role requirements, qualification evidence, roster and shift-handover contracts only after privacy, permissions and data-retention requirements are approved.
5. Connect the Stadium Asset Lifecycle register to verified physical inventories, asset tags, acquisition evidence, accounting-approved valuation/depreciation policy, maintenance systems and disposal approvals. Do not calculate depreciation or valuation until the finance policy and authoritative source data are approved.
6. Connect the Stadium Financial Management model to server-authoritative budget, ledger, approval, reconciliation and reporting contracts. Establish finance roles, approval limits, segregation of duties, period-close policy and audit retention before enabling transactions.\n7. Connect the Grandstand Engineering register to verified venue drawings, seating inventories, structural inspection records, accessibility plans and approved emergency/evacuation documentation.
6. Add dedicated Classic and Draft league environments.
7. Implement form validation, confirmation and server-driven loading/error/permission states.
8. Add unit, component, accessibility and production build tests.
9. Resolve the final corporate palette with the Project Owner.
10. Verify on Samsung Galaxy Note20 Ultra 5G / Android 13, iOS Safari, iPad and desktop browsers.

## 10. File map

- `package.json` — project scripts and dependencies.
- `index.html` — browser entry document.
- `tsconfig.json` — strict TypeScript configuration.
- `vite.config.ts` — Vite configuration.
- `src/main.tsx` — application shell, navigation and feature mounting.
- `src/features/stadium/StadiumPage.tsx` — dedicated stadium management screen and local interactions.
- `src/features/stadium/stadium.css` — isolated stadium feature styles, imported by the stadium module.
- `src/features/stadium/field/fieldGeometry.ts` — single source of truth for field dimensions, coordinates, goal structures and corner posts.
- `src/features/stadium/field/fieldMarkings.ts` — field marking definitions and field-zone labels.
- `src/features/stadium/field/fieldValidation.ts` — deterministic geometry and placement checks.
- `src/features/stadium/field/PlayingFieldModel.tsx` — scaled top-down SVG technical representation.
- `src/features/stadium/grandstand/grandstandModel.ts` — four-side stand records, seating inventory schema and engineering register definitions.
- `src/features/stadium/grandstand/GrandstandConfiguration.tsx` — Grandstand Engineering workspace.
- `src/features/stadium/amenities/amenitiesModel.ts` — typed spectator amenity service records and asset-register projections.
- `src/features/stadium/amenities/AmenitiesConfiguration.tsx` — Stadium Amenities Engineering workspace.
- `src/features/stadium/facilities/facilitiesModel.ts` — typed stadium operational facility records and asset-register projections.
- `src/features/stadium/facilities/FacilitiesConfiguration.tsx` — Stadium Facilities Engineering workspace.
- `src/features/stadium/staff/staffModel.ts` — typed stadium operating-role catalogue and unassigned workforce record defaults.
- `src/features/stadium/staff/StaffConfiguration.tsx` — Stadium Staff & Operations workspace, role detail selection and workforce readiness registers.
- `src/features/stadium/assets/assetModel.ts` — typed stadium asset catalogue and lifecycle record schema, composed from field, grandstand, amenity and facility inventory sources.
- `src/features/stadium/assets/AssetsConfiguration.tsx` — filterable Stadium Asset Lifecycle workspace and governance register.\n- `src/features/stadium/finances/financeModel.ts` — typed stadium finance periods, ledger record schema, financial domains, governance controls and strict financial-domain boundaries.\n- `src/features/stadium/finances/FinanceConfiguration.tsx` — Stadium Financial Management workspace for budget control, revenue, expenditure, capital acquisition, reporting and approvals.
- `docs/standards/DFM-NRL-PLAYING-FIELD-STANDARD.md` — permanent DFM field construction standard.
- `src/styles.css` — design tokens, component styling and responsive rules.
- `docs/design/DFM-UI-FOUNDATION.md` — this handover.

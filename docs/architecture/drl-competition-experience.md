# DRL Competition Experience — Implementation Contract

**Status:** Shared read models implemented; Stage 4 transaction engines and scoped governance foundations added. Persistent transaction wiring remains partial and explicitly gated.  
**Scope:** Classic Cup and Draft Premiership only.  
**Budget:** $0 AUD; no paid feeds or infrastructure are assumed.

## Competition workspaces
Both modes expose Team View; Matchups; Fixture; Live Match; Results; Standings; Waivers / Trades; Stats; Match; Venues; and Settings while retaining separate competition state and permissions. Draft waiver claims and trades remain Draft-specific; Classic trades remain Classic-specific.

## Stage 2 shared contracts and projections
`packages/contracts/src/sports/drl/shared/competition-data.ts` defines typed shapes for fixtures, matches, results, venues, player/team statistics, standings, matchups, provenance and read-model state. Validators reject malformed dates, invalid identifiers, unsafe numbers, incomplete completed matches and inconsistent standings.
`backend/core/sports/drl/shared/competition-read-models/` provides pure competition-scoped projections. It filters by competition ID and excludes results without a completed match. Competition points and tie-break order remain source/ruleset-owned.

## Stage 3 read-only workspace integration
`frontend/core/sports/drl/CompetitionReadWorkspace.tsx` consumes typed read-model envelopes for fixture, result, standings, venue, matchup, match and statistics views. The gateway accepts independent Classic and Draft competition IDs and read-model collections. Each section validates the envelope and exact mode/competition scope before rendering.
Without a competition ID or envelope, the workspace reports unavailable. Empty, stale, unavailable and error states are not rendered as successful data. Mismatched mode or competition IDs are rejected. No verified provider/service currently populates these optional gateway inputs, so the UI remains safely unavailable until that wiring is implemented.
Live Match displays only supplied match-status records; no live event feed, clock or real-time updates are claimed.

## Stage 4 transaction engines and governance
- `backend/dml/classic/trades/classic-trade-validation.ts` validates bilateral consent, offer expiry, current ownership, player eligibility, roster limits, configured salary cap, trade-window state and optional configured trade-count limits. It requires the approved policy values as input; it invents no competition defaults.
- `backend/dml/draft/trades/draft-trade-engine.ts` wraps the existing Draft trade validator with date and submission checks. Persistent Draft proposal/accept/decline/cancel/counter operations remain in the existing authenticated service and database RPC source.
- `backend/dml/draft/waivers/draft-waiver-engine.ts` resolves an explicit league priority snapshot and records per-claim batch outcomes. It does not define priority direction, cadence or award semantics; these must be supplied by approved policy.
- `backend/dml/shared/governance/competition-permissions.ts` enforces active actor, mode, competition and league scope for role/action decisions. Classic and Draft commissioner adapters hard-code their respective mode boundary.
- Classic and Draft settings and transaction views are now routed to mode-specific workspaces. They deliberately disclose missing trusted persistence/scope rather than simulating successful writes.

### Persistence boundary and remaining activation requirements
The Classic trade persistence/execution service and Classic trade schema are not present in the inspected repository baseline. Draft waiver claim persistence, atomic ownership allocation, and a server-side processing RPC are also not present. These operations are therefore not represented as live in the frontend. Implementing them requires a separate source-only schema/service batch with tests, followed by separately approved hosted migration and deployment steps. Existing Draft trade RPC source is not altered or applied by this stage.
Commissioner checks in pure engines are policy helpers, not a replacement for server/database authorisation. Every future mutation must derive actor identity from the authenticated session, re-check league membership and mode scope at the trusted boundary, serialize competing writes, and append immutable audit events.

## Source-of-truth boundaries
- Shared DRL owns canonical player identity, fixtures, match records, venue records and versioned scoring/stat primitives.
- Classic owns Classic roster composition, salary/pricing, trades, Classic Bank and Classic league state.
- Draft owns Draft roster composition, player exclusivity, draft picks, waivers, free agents, Draft trades and Draft league state.
- Client-side route visibility is not authorisation. Every read and mutation requires server-side scope checks and database policy enforcement.

## HAR evidence boundary
The supplied NRL Fantasy Draft HAR is not proof of a supported public API contract, stable endpoint, complete field schema or live-match event feed. Do not copy private endpoint URLs into frontend code or infer live coverage from this capture. Before a connector is implemented, record its owner, documented access method, authentication, schema/version, rate limits, freshness rules, data rights, sanitised fixtures and server-side policy.

## Acceptance criteria
- Classic and Draft remain isolated in state, services, permissions and writes.
- No frontend bundle contains service credentials or privileged endpoint configuration.
- Every mutation is server-authorised and audited where required.
- No placeholder data is labelled as real results, standings, statistics or live events.
- Mobile layouts support narrow Android/iOS viewports, safe areas, keyboard navigation and visible focus.
- Relevant typechecks, unit, integration and security tests pass on the exact commit.
- Supabase migrations, Cloudflare configuration and production deployment remain separately authorised operations.

# DFM agreed operating model and navigation specification

Status: product specification and implementation baseline. This document does not claim that every workflow is connected to live data or operational game mechanics.

## Public website

- Login page and login card.
- Create Account -> Verify Account -> Franchise Identity.
- Overall Rankings.
- Help Pages.
- Our Partners links.
- Social Links.
- Competition logos link to the relevant competition Rules and Guidelines.

## Authenticated navigation

A persistent horizontal bottom quick-navigation bar is present across desktop and mobile:
1. Franchise HQ: returns to the 3D interactive franchise environment.
2. Inbox: opens the user's message and notification centre.
3. Match Centre: opens the live match the user is currently participating in, where a live match exists.
4. Competition: lists all competitions the user is participating in.

The quick-navigation bar is not a substitute for the destination's own page-level navigation.

## Franchise HQ

Franchise HQ is 3D-first. The user selects the clubhouse, home ground, carpark, park reserve or an individual building/facility in the interactive environment to open its management interface.

### Clubhouse
- Club Finances: view finances; view and pay bills; revenue and expenditure breakdown; identify profitable and loss-making areas.
- Club Assets and Facilities: view and purchase assets and facilities.
- Building Planner: hire a Building Planner.
- Commercial Pricing: set ticket, jersey merchandise, and food and beverage prices.
- Sponsorship Deals.
- Purchase Amenities.
- Upgrade Clubhouse only.

Upgrades to every other asset, building or facility must be initiated from that selected item, not from a central Clubhouse upgrades list.

### Home Ground
- Groundskeeper: hire, upgrade or sack.
- Playing surface: inspect and upgrade turf.
- Grandstands: build, upgrade or demolish.
- Stadium amenities: scoreboard, lighting and other amenities, each managed from its own selected item.
- Entry points to DRL Classic and DRL Draft.

Turf and grandstand improvements can increase spectator attraction/capacity, which can contribute to membership and revenue growth. These effects must be implemented as explicit, testable game-economy rules rather than assumed UI copy.

### Carpark
- Set carpark prices.
- Manage franchise vehicle fleet, including team bus and fan bus.
- Upgrade carpark from the carpark interface.

### Park Reserve
Vacant development space for:
- Training Grounds.
- Medical Centre.
- Youth Academy.
- Merchandise Store.
- Pub.
- Leagues Club.
- Motel, with eligible Motel-to-Hotel progression.
- Residential Apartments.

Each facility has its own overview, operating controls, costs/revenue where applicable, staffing/maintenance where relevant, and upgrade controls.

### Medical Centre
Standard function:
- List injured players.

Upgraded functionality:
- Expected return date.
- Injury details and recovery information.
- Estimated trade-in and trade-out probability percentages for injured players.

Probabilities are estimates and must display their data basis/confidence; they are not guaranteed trade outcomes. Injury details and return dates must come from verified source data or be clearly labelled unavailable/estimated.

### Youth Academy
Standard function:
- List players in their debut NRL season.

Upgraded functionality:
- Debut-season standout players.
- Debut-season trade-in and trade-out probability estimates.
- Debut-season potential money makers, including price movement/value analysis where source data supports it.

Debut-season eligibility must be determined from verified player history. Do not fabricate player lists or projected values.

### Training Grounds
Standard function:
- List upcoming matchups.
- Provide Assistant Coach tips.

Upgraded functionality:
- Win-probability estimates.
- More in-depth team, player and matchup analysis.

Win probabilities must be calculated from identified data inputs and model versions, and presented as estimates rather than facts.

## DRL

DRL retains separate Classic and Draft competition modes and their independent rules, ownership, roster, trading and settings workflows.

The simplified competition navigation is:
1. Team View & Roster: combined team and roster management; player cards, selections, captaincy, player profiles and player-specific statistics; Assistant Coach AI is integrated here.
2. Match Centre: one page with Fixtures, Matchups, Live Match and Results as internal views.
3. Marketplace: one page combining player marketplace, waivers and trades; Recruitment Scout is integrated here.
4. Standings.
5. Inbox.
6. Settings.

Remove standalone Venues and Statistics navigation. Venue information can appear in match details when relevant. Player statistics belong in the selected player's profile/card.

## Data and safety requirements

- Do not display invented player, injury, debut-season, fixture, score, price, revenue, win-probability or trade-probability data.
- Keep Classic and Draft competition state isolated.
- AI recommendations do not execute roster or trade actions without the user's explicit action.
- Financial operations, bills, purchases, sponsorships, construction and upgrades require authenticated, franchise-scoped server-side contracts, permission checks, validation, idempotency and audit records.
- Upgrade tiers, costs, unlock conditions and economic effects must be configured in versioned game rules; no hard-coded fabricated prices or probabilities.
- Production Supabase and Cloudflare configuration must remain unchanged during this implementation unless separately authorised.
- A page shell or design preview must be labelled as such until its data source, business rules and permissions are connected and tested.

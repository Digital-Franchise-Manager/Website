# Franchise progression architecture

## Progression dimensions

DFM keeps User Rank, individual property levels, stadium facility levels and staff appointments separate. A User Rank unlock never silently upgrades a building. Each owned property has its own level and precinct location pin; non-owned properties do not receive ownership pins.

## Starting state — User Rank 1

The franchise starts with three owned level-one assets:
- Small Clubhouse (headquarters property; HQ level cap 7)
- Field
- Small Car Park

The headquarters progression is:
1. Small Clubhouse
2. Renovated Old Clubhouse
3. Modern Clubhouse
4. Small Office HQ
5. Large Office HQ
6. Small Franchise HQ Tower
7. Large Franchise HQ Tower (maximum)

## User Rank 2

- Gym becomes available for acquisition.
- Pub purchase is rank-eligible from Rank 2, but additionally requires the Office HQ upgrade to have been purchased. As the Office HQ upgrade unlocks at Rank 3, the Pub cannot be purchased before that prerequisite is met.

## User Rank 3 — Office HQ milestone

Rank 3 unlocks the Office HQ upgrade. Purchasing it replaces the Clubhouse on the same property site with a Small Office HQ (HQ level 4) and makes the Rank 3 commercial and sporting development options available.

The milestone unlocks:
- Large and Extra Large Grandstands and corner sections.
- Motel-to-Hotel redevelopment.
- Additional Squad Bus and Fan Bus.
- Medical Centre.
- Pub-to-Leagues Club redevelopment, with optional attached Restaurant.
- Merchandise Store.
- LED Scoreboards.
- Team Mascot.
- Cheerleading Squad.
- Building Developer staff role.
- Club Administrator-to-Club President promotion.

Pub-to-Leagues-Club redevelopment requires an owned Pub, an Office HQ and a hired Building Developer. The Building Designer supports Replace, Add and Join On configurations. Restaurant attachment is optional.

Motel-to-Luxury-Hotel redevelopment also requires an Office HQ and a hired Building Developer.

## User Rank 5 — Franchise HQ milestone\n\nRank 5 unlocks the Franchise HQ upgrade, provided the franchise already owns a Franchise Office and has progressed it to HQ level 5 (Large Office HQ). Purchasing the upgrade replaces the Large Office HQ with a Small Franchise HQ Tower at HQ level 6. The final Large Franchise HQ Tower remains the level 7 maximum. Rank 5 does not automatically upgrade the building; the eligible upgrade must be explicitly purchased.\n\nThe progression engine rejects Franchise HQ acquisition below Rank 5, without an Office HQ, or before the Large Office HQ stage. It also prevents progression beyond HQ level 5 until the Rank 5 Franchise HQ upgrade has been purchased.\n\n## Stadium request and acquisition

The Stadium is not immediately owned when the Office HQ milestone is reached. At Rank 3 with an owned Office HQ, the franchise can submit a Stadium request. The request has separate pending, approved, rejected and completed states. Only an approved request can proceed to acquisition completion; only completion changes the Stadium to owned and creates its precinct ownership pin. Rejected requests may be resubmitted. The frontend's approval/rejection controls are simulation controls only; production approval must be performed by an authorised server-side role.

Stadium Upgrade purchase eligibility requires User Rank 3, an owned Office HQ, a completed Stadium acquisition (owned Stadium), and all grandstands, corner sections and the pitch at level 5 or higher. Grandstands, corners and pitch are separate facility level tracks.

## Hospitality scale and operating risk

The intended venue capacity milestones are 3, 5 and 7 restaurant chains and pub venues. Increasing Pub venue count increases security costs and crowd-management risk. Exact mapping of these milestones to property or stadium levels, financial formulas and crowd-risk calculations remains a product rule to be specified before those calculations are implemented.

## Club President delegation

The Club President is intended to automatically manage club operations and business decisions so the user can focus on sporting obligations. This repository implementation records the promotion state and product rule only. Automated operational execution requires an authenticated, persisted server-side command layer and explicit transaction controls.

## Persistence and security boundary

The current franchise onboarding flow creates an unsaved session preview. Progression state in the frontend is therefore explicitly non-persistent. Do not treat client state as authoritative for rank, ownership, purchases, staff or construction. Persistent implementation must use JARVIS (Supabase) with authenticated ownership checks, server-side rank and prerequisite validation, RLS, and auditable transactions. No secrets or private endpoints belong in frontend code.

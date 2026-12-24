# Franchise workforce and facility progression

## Status and scope

This specification defines the DFM franchise workforce model and the five-rank development path for staff roles and security operations. It is an implementation contract for the franchise domain; it does not claim that HR records, payroll or facility changes are persisted in production.

## Domain ownership

- HQ Unified Workforce is the only authoritative personnel and employment master.
- Facility staff screens are assignment views over workforce employment records; they must not create duplicate employee identities or parallel HR tables.
- Franchise HQ owns workforce administration, contracts, staff progression and payroll reporting.
- Stadium Management may assign venue personnel and consume authorised projections, but must not own a second staff master.
- All employment and facility changes require authenticated, server-enforced franchise-scoped authorisation and audit events.
- Payroll reporting is not payment execution. Posted financial records remain append-only and corrections use linked adjustments.

## Executive and recruitment roles

The following role consolidations are mandatory:

| Canonical role | Replaces | Responsibility |
|---|---|---|
| Club Executive | Club President, Club Director, General Manager | Overall franchise administration, commercial operations, workforce and development |
| Recruitment Professional | Recruitment Scout, Recruitment Officer, Recruitment Manager | Scouting, player identification, recruitment administration and recruitment management |

Do not retain the superseded titles as separately hireable roles. Career-rank titles below are progression labels for the canonical role.

## Hireable facility roles

| Facility / department | Hireable role | Assignment notes |
|---|---|---|
| Leagues Club | Bartender | Bar service |
| Leagues Club | Security | Venue security |
| Leagues Club | Hospitality Staff | Front-of-house and back-of-house |
| Leagues Club | Receptionist | Reception and customer enquiries |
| Leagues Club | Event Manager | Events and coordination |
| Leagues Club | Cleaners | Cleaning and venue upkeep |
| Stadium | Bartender | Stadium bar service |
| Stadium | Security | Stadium security |
| Stadium | Hospitality Staff | Front-of-house and back-of-house |
| Stadium | Receptionist | One to five employees, subject to approved capacity |
| Stadium | Event Manager | Stadium events |
| Stadium | Cleaners | Stadium cleaning and upkeep |
| Merchandise Store | Retail Worker | Customer service, sales and stock handling |
| Hotel | Hospitality Staff | Front-of-house and back-of-house |

Each facility assignment is a distinct employment assignment, even where the canonical role is shared. One employee may not be duplicated to satisfy two posts unless a future approved contract explicitly supports multi-assignment.

## Five-rank career ladders

| Role | Rank 1 | Rank 2 | Rank 3 | Rank 4 | Rank 5 |
|---|---|---|---|---|---|
| Club Executive | Assistant Executive | Executive Manager | Senior Executive | Chief Executive | Executive Chairman |
| Recruitment Professional | Trainee Recruiter | Recruitment Officer | Senior Recruiter | Recruitment Manager | Head of Recruitment |
| Bartender | Bar Trainee | Bartender | Senior Bartender | Bar Supervisor | Bar Manager |
| Security | Security Trainee | Security Officer | Senior Security Officer | Security Supervisor | Security Manager |
| Hospitality Staff | Hospitality Trainee | Hospitality Attendant | Senior Attendant | Hospitality Supervisor | Hospitality Manager |
| Receptionist | Reception Trainee | Receptionist | Senior Receptionist | Reception Supervisor | Reception Manager |
| Event Manager | Events Assistant | Events Coordinator | Events Manager | Senior Events Manager | Director of Events |
| Cleaners | Cleaning Trainee | Cleaning Attendant | Senior Cleaning Attendant | Cleaning Supervisor | Head of Housekeeping |
| Retail Worker | Retail Trainee | Retail Assistant | Senior Retail Assistant | Retail Supervisor | Retail Manager |

The Building Planner is a separate trade/career role and must use trade-related rank names rather than franchise-wide rank names. The previously approved role is Building Planner; do not silently rename it to Building Developer.

## Staff rank and payroll rules

- Every employee has one canonical role, one current career rank (1–5), one employment record and one or more explicitly authorised facility assignments.
- Promotion changes the employee's career rank and displayed title; it does not change the franchise's fanbase-based user rank.
- Higher career ranks must have higher configured employment costs. Payroll must use an approved rank salary schedule supplied by the finance domain; this specification intentionally does not invent currency amounts or multipliers.
- Operational efficiency may improve with career rank, but must be confined to the employee's operational responsibilities.
- Staff ranks, facilities, staffing levels, security equipment, operating costs and franchise development must never modify player attributes, team performance, fantasy scoring, match results, competition standings or awards.
- Weekly payroll, repairs and maintenance, and other expenses are separate reporting categories. Payroll reporting is not an instruction to transfer or pay funds.

## Security department progression

Security is both a workforce function and an operational technology capability. A security rank upgrade must improve the security service and its equipment profile, not sporting performance.

| Rank | Career title | Capability profile |
|---|---|---|
| 1 | Security Trainee | Basic CCTV coverage, basic monitoring, small guard team and basic access control |
| 2 | Security Officer | Additional cameras and guards, improved entrance monitoring and incident reporting |
| 3 | Senior Security Officer | Expanded CCTV, dedicated monitoring room, increased personnel and improved access monitoring |
| 4 | Security Supervisor | Advanced CCTV, larger workforce, perimeter protection and coordinated operations |
| 5 | Security Manager | Comprehensive CCTV network, advanced surveillance, maximum configured staffing and integrated access control |

The exact camera counts, guard capacity, equipment prices, construction times and payroll values are configuration inputs and require an approved balance sheet before being made purchasable. Never hard-code invented quantities or prices.

## Facility and staff progression

- Each facility has its own independent development rank from 1 to 5.
- Each employee has their own independent career rank from 1 to 5.
- Facility upgrades may unlock equipment, operating capabilities and staff capacity.
- Staff promotions may improve operational efficiency and reduce avoidable operating overhead, while increasing the employee's salary according to the approved pay schedule.
- Facility and staff rank are independent of the user's franchise rank and fanbase thresholds.
- Existing HQ progression remains: Clubhouse starts at Rank 1; Franchise Office unlocks at franchise Rank 3; Franchise HQ unlocks at franchise Rank 5.

## Building Planner and construction workflow

- Building Planner opens a catalogue with exactly three top-level categories: Facilities, Assets and Infrastructure.
- Selecting a category opens its catalogue of available and locked projects.
- Every project card displays its configured price and build time.
- Locked projects remain visible as a faded design preview with a padlock overlay and display their configured price, build time, franchise-rank requirement and fanbase requirement.
- A project can only be started through the Clubhouse or its upgraded HQ versions, using an appointed Building Planner.
- Upgrading an existing facility or asset must be initiated from that facility or asset's own management view; it must not be purchased as a new build through the HQ catalogue.
- Planner project capacity: franchise Rank 1 has one active project; Rank 3 has two; Rank 5 has three.
- Planner staffing: one Building Planner initially, with additional Building Planner hires unlocked at franchise Ranks 3 and 5. Active project capacity is the number of planners available at the applicable franchise rank, not the number of catalogue items selected.
- Project costs, build durations, prerequisites and fanbase thresholds must come from versioned catalogue configuration. Missing configuration means the project is unavailable, not free or instant.

## Audit and persistence requirements

- Every hire, termination, assignment, promotion, facility upgrade, construction start and completion must be validated server-side, franchise-scoped, idempotent where appropriate and audited.
- Do not add production migrations or change live Supabase data as part of this design-only implementation.
- Keep browser bundles free of service-role keys and private credentials.
- The current frontend progression preview is explicitly local and non-persistent. Do not label a local preview as a live workforce or payroll implementation.

# DRL Recruitment Department

## Purpose and scope
The Recruitment Department is a shared DRL-wide operational service. It is accessible across DRL Classic and DRL Draft and is not a DFM Marketplace recruitment function. The department can identify and assess prospects for either competition while retaining an explicit target competition on each prospect record.

## Staff progression
| Franchise rank | Appointment | Upgrade |
|---|---|---|
| Rank 1 | Recruitment Scout | Initial appointment |
| Rank 3 | Recruitment Manager | Upgrade from Scout |
| Rank 5 | Recruitment Officer | Upgrade from Manager |

A higher rank makes the next appointment eligible; it does not silently change the staff appointment. The appointment must be explicitly upgraded. Rank and role must be checked by trusted server-side logic against authoritative franchise progression data.

## Responsibilities and permissions
- Recruitment Scout: identify and record prospects for Classic or Draft.
- Recruitment Manager: perform Scout work and shortlist identified prospects.
- Recruitment Officer: perform Manager and Scout work and refer shortlisted prospects to the selected competition.

The recruitment workflow records a referral only. It does not directly add a player to a Classic roster, change Classic pricing or Bank, allocate Draft ownership, execute a Draft pick, or perform a Draft trade, waiver or free-agent transaction. Those actions remain in their respective independent competition engines.

## Prospect workflow
IDENTIFIED -> SHORTLISTED -> REFERRED -> CLOSED

An identified prospect can also be closed. A shortlisted prospect can be referred or closed. A referred prospect can be closed. Invalid backwards or skipped transitions are rejected. Each prospect is tagged CLASSIC or DRAFT; the shared department does not merge competition state.

## Persistence and security
The migration defines a recruitment department record, membership boundary, prospect records and audit events. Row-level security permits active department members to read department data. Client-side writes are not enabled; mutations are intended to pass through trusted authenticated server operations. Franchise rank is a server-maintained snapshot and must be synchronized from the authoritative franchise progression service before role upgrades are enabled in production.

The current franchise progression repository UI is a session preview and does not yet provide a persisted franchise identity/rank service. The Recruitment Centre therefore exposes a clearly labelled local preview only. Do not treat its selected rank or prospect records as authoritative or persistent.

## Operational limitations
The current repository does not establish a trusted live recruitment data provider or authoritative player performance/injury dataset. Recruitment notes are user-entered observations. No player quality, form, injury, availability or suitability claims are generated from missing data.

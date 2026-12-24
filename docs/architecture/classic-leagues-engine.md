# Classic Leagues Engine

## Purpose and role
Manages Classic Cup league creation, privacy, invitations, membership and lifecycle.

## Operation
Creation establishes the owner. Membership is league-scoped and duplicate active user/franchise membership is rejected. Invitations have expiry and state. League rules are versioned; owner authority is required for administrative role changes.

## Persistence boundary
Classic persistence is owned by `dfm_drl_classic_leagues`, `dfm_drl_classic_memberships` and `dfm_drl_classic_invitations`. These tables are separate from all Draft league, membership and participation tables.

Membership writes are trusted-server operations. Authenticated clients receive scoped read access only; they cannot self-activate, assign roles, or create invitations. Database uniqueness constraints enforce one membership per user and franchise in a league, and at most one active owner.

Coaches Lounge eligibility is based on an active membership in the exact Classic league. Pending/invited and removed memberships do not grant access. Season participation is not used as the membership authority.

## Boundaries
Classic league records and membership are not shared with Draft. Access and uniqueness must be enforced atomically by trusted persistence.

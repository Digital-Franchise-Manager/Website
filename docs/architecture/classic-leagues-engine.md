# Classic Leagues Engine

## Purpose and role
Manages Classic Cup league creation, privacy, invitations, membership and lifecycle.

## Operation
Creation establishes the owner. Membership is league-scoped and duplicate active user/franchise membership is rejected. Invitations have expiry and state. League rules are versioned; owner authority is required for administrative role changes.

## Boundaries
Classic league records and membership are not shared with Draft. Access and uniqueness must be enforced atomically by trusted persistence.

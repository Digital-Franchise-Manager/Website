# Draft Leagues Engine

## Purpose and role
Manages Draft Premiership league creation, privacy, invitations, membership and lifecycle independently of Classic.

## Operation
The creator becomes owner. Membership and invitations are scoped to the Draft league and tied to versioned league configuration. Duplicate active membership is rejected.

## Boundaries
Draft player exclusivity remains per Draft league and is enforced by Draft roster/transaction services. Classic pricing and Bank are not referenced.

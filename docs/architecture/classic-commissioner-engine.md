# Classic Commissioner Engine

## Purpose and role
Controls administrative authority within a Classic league: settings, invitations, membership moderation, league pause/resume and authorised round reopening.

## Operation
Each command records actor, league, target, reason and timestamp. A versioned policy maps roles to actions. Trusted services must re-check live membership and permission and append an audit event.

## Boundaries
This engine does not authenticate users or persist actions. Ownership transfer is separate and requires acceptance.

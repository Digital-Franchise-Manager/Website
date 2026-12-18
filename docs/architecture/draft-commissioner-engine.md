# Draft Commissioner Engine

## Purpose and role
Controls administrative authority within a Draft league, independently from Classic governance.

## Operation
Commands are league-scoped and checked against a versioned role/action policy. Actor, target, reason and timestamp are mandatory; the trusted service must re-check permissions and preserve an audit event.

## Boundaries
Commissioner powers cannot bypass Draft pick history, ownership, waivers or trade validation. No Classic authority carries over.

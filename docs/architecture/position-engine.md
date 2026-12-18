# Position Engine

## Purpose and role
Maintains the shared DRL position catalogue and a player's position eligibility over time. It is reference data consumed by both modes, not a roster engine.

## Operation
Position eligibility is recorded against canonical player ID with effective dates, source and revision. A lookup evaluates the records at a requested instant against a versioned catalogue of active positions. Conflicting overlapping periods are rejected. Past eligibility remains available for historical rounds.

## Boundaries
Classic and Draft apply their own roster composition rules. No position catalogue or squad limit is invented.

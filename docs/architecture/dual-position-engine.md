# Dual-Position Player Engine

## Purpose
Resolves a canonical player's active eligible position profile at a requested instant, using the shared effective-dated position eligibility records and versioned position catalogue.

## Rules
- A player may have zero, one or two active eligible positions at the same instant.
- Two active eligible positions produce a dual-position profile.
- More than two simultaneous active eligible positions are rejected.
- Position eligibility remains attached to the same canonical player ID; no duplicate player identity is created.
- Each position retains its own effective dates, source and revision.
- The engine does not rank primary versus secondary position; the returned position codes are deterministic and sorted by the shared position engine.

## Integration boundaries
Classic and Draft may consume the shared profile but continue to enforce their own roster composition and slot rules. This engine does not assign roster slots, alter scoring, infer provider eligibility, or persist data.

# Ratings Engine

## Purpose and role
Stores and queries sourced player ratings without conflating ratings with fantasy points, player prices or franchise rank.

## Operation
Each rating carries a scheme/version, value/scale, source, observation time and append-only revision lineage. Only configured rating schemes are accepted.

## Boundaries
No formula, provider, weights or rating scale is assumed. Ratings do not alter scoring or pricing without separately approved rules.

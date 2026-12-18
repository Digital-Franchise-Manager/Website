# Bye Rounds Engine

## Purpose and role
Identifies teams not scheduled to play in a competition round for availability displays, roster checks and round planning.

## Operation
Consumes the shared fixtures schedule and its explicit bye markers. It validates team and competition scope and derives per-team bye records for configured rounds. Missing team coverage without an explicit bye marker is treated as a schedule error, not guessed.

## Boundaries
Fixtures remain the source of truth. Bye status does not award points or independently change captaincy/scoring.

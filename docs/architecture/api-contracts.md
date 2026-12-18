# DFM API contracts

## Status

M1 contract foundation. These are TypeScript boundary definitions, not a
deployed API and not proof that any route is enabled.

## Contract rules

- The server is authoritative for identity, ownership, permissions, business
  rules, balances, pricing, scoring and competition state.
- Version public API routes and request/response schemas.
- Return only fields required by the requested view.
- Validate payload size, primitive types, enums and state transitions at the
  server boundary.
- Use stable safe error codes and a correlation ID on every response.
- Require idempotency keys for critical state-changing operations.
- Redact credentials, tokens, personal data and privileged internal details
  from logs and error responses.
- Do not rely on URL obscurity to protect privileged routes.
- Treat all provider-supplied data as untrusted until validated.

## Response envelope

Success responses use `ApiSuccess<T>`; failures use `ApiFailure`. The
error code is a stable machine-readable value. The message is safe for the
caller and must not contain stack traces, SQL, secrets or internal topology.

## Runtime boundary

The current repository contains a frontend shell and shared contract package.
No API runtime, route dispatcher, authentication middleware or database
adapter is implemented in this milestone. Before adding one, inspect the
authoritative GitHub repository and decide whether the intended runtime is
the existing Cloudflare Worker or another already-approved API entrypoint.
Do not create two competing route registries.

## Route candidates

The following routes are candidates for a later authenticated API slice,
not live endpoints:

- `GET /api/v1/profile`
- `POST /api/v1/franchises`
- `GET /api/v1/franchises/:franchiseId`
- `GET /api/v1/nrl/players`

Each route requires a verified runtime, authentication, ownership checks,
request validation, response projection and tests before implementation.

## Limits and configuration

This package validates a body length against a maximum supplied by the
runtime. It does not select a production request-size threshold, rate limit,
timeout or other operational number. Those values require an approved
deployment configuration.

## Authentication and authorisation

Authentication identifies the account. Authorisation independently checks
franchise ownership, league membership, competition membership, role and
permission for each operation. Client-supplied owner IDs are never trusted.

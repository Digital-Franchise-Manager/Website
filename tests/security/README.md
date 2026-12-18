# DFM security verification plan

The current repository does not yet contain a backend runtime or automated database integration harness. These checks are required before M1 can be called operationally complete.

## Required test cases

- Anonymous caller cannot read private account/franchise rows or execute authenticated operations.
- Authenticated user A cannot read or mutate user B's profile, franchise, progress, inventory, ledger, staff, design session, logo candidate, or home-ground data.
- A user with verified MFA cannot invoke franchise operations below the required assurance level.
- User-supplied user IDs cannot override the identity derived from the verified JWT.
- The service-only logo and experience functions cannot be called by `anon` or `authenticated`.
- Logo approval and launch reject candidates belonging to another user or an obsolete identity revision.
- Logo upload/download flows do not expose the private bucket or service-role credentials.
- Purchase, upgrade, and weekly finance operations remain atomic and safe under duplicate/retried requests.
- Side-effecting state RPCs are not exposed as cacheable GET operations.
- Safe API errors do not disclose SQL, schema, function internals, secrets, or database host information.

## Execution policy

These are test requirements, not assertions that have already been executed. Run them only in an isolated test environment with at least two disposable test accounts. Do not create or modify production users or records to test access boundaries.

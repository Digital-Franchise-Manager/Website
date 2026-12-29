# Stage 6 — Draft RLS and trade-routine security review

**Captured:** 2026-12-29  
**Repository:** `Digital-Franchise-Manager/Website`  
**Supabase project inspected:** `cohwbhtgqsyofvnhkqby` (read-only)  
**Scope:** Read-only review of live Draft RLS policies and the four existing Draft trade RPCs. This is not a penetration test or a substitute for isolated authenticated integration tests.

## Executive result

The live Draft league SELECT policy contains a confirmed membership-correlation defect. The repository's original membership migration contains the same faulty unqualified correlation, while the later recursion-fix migration removed the active-member visibility branch from the membership SELECT policy without correcting the league policy.

The four inspected Draft trade RPCs use a generally sound baseline of authenticated actor derivation, fully qualified relations, an empty search path, row locking, and transaction-scoped ownership serialization where ownership is changed. However, the counter-trade routine has validation gaps relative to the accept-trade routine. These should be resolved and tested before relying on it as a secure, complete Draft transaction boundary.

No production SQL, migration, policy, grant, Auth, Edge Function, Cloudflare, or deployment changes were made.

## Finding 1 — Draft league membership SELECT predicate is incorrectly correlated

**Severity:** High — access-control correctness  
**Live policy:** `Draft league members and creator can read leagues`

The live policy's active-member branch is:

```sql
exists (
  select 1
  from public.dfm_drl_draft_memberships m
  where m.league_id = m.id
    and m.user_id = (select auth.uid())
    and m.status = 'active'
)
```

The predicate compares two columns from the membership row. It does not correlate the membership's `league_id` to the league row currently being selected. Consequently, the active-member branch cannot correctly establish membership in the target league. The creator branch is separate and remains in the policy.

The repository source `supabase/migrations/20261222120000_dfm_drl_draft_league_membership.sql` uses `m.league_id = id`. Inside the subquery, the unqualified `id` resolves to the inner membership relation, producing the same incorrect self-comparison. This is therefore not only a live-schema drift issue; the authored migration source also contains the defect.

**Required correction design (not applied):** use an explicitly qualified outer league key, e.g. `m.league_id = dfm_drl_draft_leagues.id`, and retain the authenticated-user and active-status predicates. Confirm the exact relation qualification against the final policy definition in the isolated test database.

## Finding 2 — Membership visibility is narrower after recursion-fix migration

**Severity:** Medium — functional access / product behaviour  
**Live policy:** `Users and league creators can read memberships`

The live membership SELECT policy permits a user to read their own membership row or rows for a league they created. It does not contain an active-member branch allowing one active member to read other membership rows in the same league.

The repository's earlier policy did include an active-member branch, but migration `20261222121500_dfm_drl_draft_membership_rls_recursion_fix.sql` removed it to avoid self-referential RLS recursion. The current behaviour may be intentional privacy design, but it conflicts with workflows that need ordinary active members to see other managers in their league. Product requirements must decide this explicitly.

Do not restore a direct self-query against the RLS-protected membership table without addressing recursion. A reviewed security-definer helper with a fixed empty search path, tightly scoped arguments, explicit actor checks, and restricted execute grants may be one option; alternatively, redesign the policy using a non-recursive ownership/visibility model. Any helper must be tested for cross-league disclosure.

## Finding 3 — Counter-trade validation is weaker than accept-trade validation

**Severity:** Medium — transaction integrity  
**Routine:** `dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz)`

The routine checks that both arrays are non-empty, that each array contains no duplicates, and that the acting recipient is an active membership. It then verifies ownership of the proposed offered/requested players and creates a pending counter proposal.

Compared with `dfm_drl_draft_accept_trade`, the counter routine does not:
- reject a player ID appearing in both the offered and requested arrays;
- verify that the other/original sender membership is still active in the same league;
- verify that both parties remain registered participants in the referenced season.

The accept routine performs overlap rejection and checks both active memberships and registered participation before transferring ownership. A malformed or stale counter proposal may therefore be created and only fail later when acceptance is attempted. This is a consistency and user-experience defect; the inspected code does not establish that it permits unauthorised player transfer, because acceptance performs its own checks.

**Required correction design (not applied):** align counter-offer validation with the relevant accept-trade invariants; explicitly verify the original sender membership against the proposal's league and active status, and verify both season participation records. Keep the checks inside the same transaction and retain proposal/season locking. Add negative tests for overlapping arrays, removed sender, withdrawn/missing participation, stale season, and cross-league identifiers.

## Routine review summary

| Routine | Positive controls observed | Follow-up required |
|---|---|---|
| `accept_trade` | Auth required; recipient actor check; proposal and season row locks; active memberships; registered participation; ownership checks; overlap/duplicate checks; roster limit; season advisory lock; atomic ownership transfer and proposal status | Test concurrent accept/accept and accept/other ownership changes; test cross-league and removed-member cases |
| `cancel_trade` | Auth required; sender actor check; active sender membership scoped to proposal league; proposal row lock; pending-state check | Confirm intended behaviour when season is locked/completed and when proposal expires; test concurrent cancel/accept |
| `decline_trade` | Auth required; recipient actor check; active recipient membership scoped to proposal league; proposal row lock; pending-state check | Confirm intended behaviour for expired/locked seasons; test concurrent decline/accept |
| `counter_trade` | Auth required; recipient actor check; proposal and season row locks; active actor membership; player ownership checks; season advisory lock; pending counter creation | Address Finding 3; test all negative and concurrency cases |

All four functions were observed as `SECURITY DEFINER`, owned by `postgres`, with `search_path = ''` and execute ACL entries for `authenticated` and `postgres`. They use `auth.uid()` to derive the actor and schema-qualify referenced tables. This is a positive baseline, not a complete proof of security. Effective privileges, default PUBLIC execute behaviour, every dependent object, and runtime RLS interactions still require isolated verification.

## Test matrix required before a forward-fix migration

1. League SELECT: creator, active member, pending member, removed member, unrelated authenticated user, anonymous user.
2. Cross-league isolation: active member of league A cannot read league B solely through membership.
3. Membership SELECT: establish whether active members should see other active members; test the approved privacy rule.
4. Counter proposal: overlapping arrays, duplicate IDs, stale/removed sender, withdrawn participant, missing participant, wrong league, unowned player, expired deadline.
5. Trade concurrency: two simultaneous accepts involving the same season/player; accept racing with cancel or decline; counter racing with accept.
6. Role/grant checks: authenticated caller, anonymous caller, service role, function owner, and direct table access.
7. Transaction atomicity: failures leave ownership and proposal state unchanged.

## Safety and next gate

This review is based on the live catalog definitions returned by read-only inspection and the two repository migration files named above. No runtime test was run. Do not apply a production policy patch or migration from this report.

Before implementing a forward-fix migration:
1. Reconcile the hosted migration history or obtain a provenance-documented schema-only baseline.
2. Establish a disposable, zero-cost PostgreSQL/Supabase-compatible test runtime with synthetic Auth users.
3. Reproduce the RLS behaviour and add the tests above.
4. Review the intended member-to-member membership visibility requirement with the product rules.
5. Only then prepare a forward migration and reviewable PR. Keep all changes Draft-scoped; do not modify Classic persistence or production resources as part of this RLS correction.

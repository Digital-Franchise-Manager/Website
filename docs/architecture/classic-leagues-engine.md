# Classic Leagues Engine

## Purpose and role
Manages Classic Cup league creation, privacy, invitations, membership and lifecycle.

## Operation
Creation establishes the authenticated user as league creator and owner of their own franchise. Membership is league-scoped; a membership can only reference the franchise owned by the same user. Removed membership history is retained while current memberships remain unique. Invitations have expiry and state. Only the active owner can change administrative roles; owners cannot be reassigned through the role-change operation.

## Persistence boundary
Classic persistence is owned by `dfm_drl_classic_leagues`, `dfm_drl_classic_memberships` and `dfm_drl_classic_invitations`. These tables are separate from all Draft league, membership and participation tables.

## Authentication and authorisation
The repository obtains the current identity through Supabase Auth's `getUser()`; service methods do not accept a caller-supplied actor ID. Database RPCs derive the actor from `auth.uid()` and run as SECURITY INVOKER so table RLS remains in force. Membership and invitation writes are constrained by database policies and role checks. The service-role key is not required by this repository and must never be used in browser code.

The membership RLS helper is stored in the non-exposed `private` schema. It only checks the current authenticated user and cannot be used to probe another user's membership. Authenticated users can read their own membership records and peer records only inside leagues where they hold active membership.

## Membership lifecycle
Current user and franchise uniqueness is enforced with partial unique indexes that exclude removed records. This permits rejoining while preserving removed membership history. A user and franchise must have matching IDs, consistent with the existing Draft franchise ownership constraint. The database remains authoritative for concurrent membership writes.

## Coaches Lounge eligibility
Coaches Lounge eligibility is based on an active membership in the exact Classic league. Pending/invited and removed memberships do not grant access. Season participation is not used as the membership authority.

## Boundaries
Classic league records and membership are not shared with Draft. No production migration, production data change or Cloudflare deployment is part of this code change.

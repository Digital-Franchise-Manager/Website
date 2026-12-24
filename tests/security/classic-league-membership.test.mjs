import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../../supabase/migrations/20261224120000_dfm_drl_classic_league_membership.sql", import.meta.url), "utf8");
const repository = await readFile(new URL("../../backend/core/sports/drl/classic/leagues/leagues.repository.ts", import.meta.url), "utf8");
const service = await readFile(new URL("../../backend/core/sports/drl/classic/leagues/leagues.service.ts", import.meta.url), "utf8");
const engine = await readFile(new URL("../../backend/core/sports/drl/classic/leagues/leagues.engine.ts", import.meta.url), "utf8");

test("Classic persistence remains isolated from Draft tables", () => {
  assert.match(migration, /dfm_drl_classic_leagues/);
  assert.match(migration, /dfm_drl_classic_memberships/);
  assert.match(migration, /dfm_drl_classic_invitations/);
  assert.doesNotMatch(migration, /dfm_drl_draft_(?:leagues|memberships)/);
});

test("membership identity is bound to the user's franchise", () => {
  assert.match(migration, /check \(user_id = franchise_id\)/);
  assert.match(engine, /member\.userId !== member\.franchiseId/);
});

test("removed memberships can be reactivated without duplicate current memberships", () => {
  assert.match(migration, /where status <> 'removed'/);
  assert.doesNotMatch(migration, /constraint dfm_drl_classic_membership_unique_user unique/);
  assert.doesNotMatch(migration, /constraint dfm_drl_classic_membership_unique_franchise unique/);
});

test("RLS helper only evaluates the authenticated caller", () => {
  assert.match(migration, /private\.dfm_is_active_classic_member\(target_league_id uuid\)/);
  assert.match(migration, /m\.user_id = \(select auth\.uid\(\)\)/);
  assert.doesNotMatch(migration, /target_user_id uuid\)/);
});

test("membership writes use invoker RPCs and RLS policies", () => {
  assert.match(migration, /security invoker/i);
  assert.match(migration, /dfm_add_classic_member/);
  assert.match(migration, /dfm_change_classic_member_role/);
  assert.match(migration, /dfm_create_classic_invitation/);
  assert.doesNotMatch(migration, /coalesce\(auth\.role\(\), ''\) <> 'service_role'/);
});

test("service derives actor identity from Supabase Auth", () => {
  assert.match(repository, /this\.client\.auth\.getUser\(\)/);
  assert.doesNotMatch(service, /actorId: string/);
  assert.doesNotMatch(service, /hasActiveMembership\(leagueId: string, userId: string/);
});

test("role changes cannot assign or overwrite the owner role", () => {
  assert.match(migration, /new_role not in \('commissioner', 'admin', 'member'\)/);
  assert.match(migration, /membership_role <> 'owner'/);
  assert.match(engine, /role === "owner"/);
});

test("RLS grants no anonymous access and restricts authenticated updates", () => {
  assert.match(migration, /revoke all on public\.dfm_drl_classic_leagues,[\s\S]*from anon, authenticated/);
  assert.match(migration, /grant update \(membership_role\) on public\.dfm_drl_classic_memberships to authenticated/);
  assert.doesNotMatch(migration, /grant .*delete .*to authenticated/i);
  assert.match(migration, /create or replace function private\.dfm_classic_actor_has_role/);
  assert.match(migration, /expires_at > pg_catalog\.now\(\)/);
});

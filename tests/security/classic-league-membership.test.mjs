import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../../supabase/migrations/20261224120000_dfm_drl_classic_league_membership.sql", import.meta.url), "utf8");
const repository = await readFile(new URL("../../backend/core/sports/drl/classic/leagues/leagues.repository.ts", import.meta.url), "utf8");
const service = await readFile(new URL("../../backend/core/sports/drl/classic/leagues/leagues.service.ts", import.meta.url), "utf8");

test("Classic membership has isolated persistence tables", () => {
  assert.match(migration, /dfm_drl_classic_leagues/);
  assert.match(migration, /dfm_drl_classic_memberships/);
  assert.match(migration, /dfm_drl_classic_invitations/);
  assert.doesNotMatch(migration, /dfm_drl_draft_(?:leagues|memberships)/);
});

test("membership uniqueness and one active owner are database enforced", () => {
  assert.match(migration, /unique \\(league_id, user_id\\)/);
  assert.match(migration, /unique \\(league_id, franchise_id\\)/);
  assert.match(migration, /where membership_role = 'owner' and status = 'active'/);
});

test("authenticated users cannot self-activate or mutate membership", () => {
  assert.match(migration, /revoke all on public\.dfm_drl_classic_leagues,[\s\S]*from anon, authenticated/);
  assert.doesNotMatch(migration, /for insert to authenticated/i);
  assert.doesNotMatch(migration, /for update to authenticated/i);
});

test("repository persists only to Classic-owned tables", () => {
  assert.match(repository, /dfm_drl_classic_leagues/);
  assert.match(repository, /dfm_drl_classic_memberships/);
  assert.match(repository, /dfm_drl_classic_invitations/);
  assert.doesNotMatch(repository, /dfm_drl_draft_/);
});

test("service checks active membership using persisted league members", () => {
  assert.match(service, /hasActiveMembership/);
  assert.match(service, /member\.status === "active"/);
});

test("league creation is atomic and privileged", () => {
  assert.match(migration, /dfm_create_classic_league_with_owner/);
  assert.match(migration, /coalesce\(auth\.role\(\), ''\) <> 'service_role'/);
  assert.match(repository, /rpc\("dfm_create_classic_league_with_owner"/);
});

test("RLS membership checks avoid recursive table policy evaluation", () => {
  assert.match(migration, /security definer[\s\S]*dfm_is_active_classic_member/);
  assert.match(migration, /dfm_is_active_classic_member\(dfm_drl_classic_memberships\.league_id/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const contract = await readFile(new URL("../../packages/contracts/src/sports/drl/shared/competition-memberships.ts", import.meta.url), "utf8");
const classicMigration = await readFile(new URL("../../supabase/migrations/20261224120000_dfm_drl_classic_league_membership.sql", import.meta.url), "utf8");
const draftMigration = await readFile(new URL("../../supabase/migrations/20261222120000_dfm_drl_draft_league_membership.sql", import.meta.url), "utf8");
const draftPolicyFix = await readFile(new URL("../../supabase/migrations/20261222121500_dfm_drl_draft_membership_rls_recursion_fix.sql", import.meta.url), "utf8");

test("membership read contract keeps Classic and Draft roles and states distinct", () => {
  assert.match(contract, /DrlClassicMembershipStatus = "invited" \| "active" \| "removed"/);
  assert.match(contract, /DrlDraftMembershipStatus = "pending" \| "active" \| "removed"/);
  assert.match(contract, /DrlClassicMembershipRole = "owner" \| "commissioner" \| "admin" \| "member"/);
  assert.match(contract, /DrlDraftMembershipRole = "commissioner" \| "manager"/);
});

test("membership read envelope is mode-scoped and rejects cross-mode records", () => {
  assert.match(contract, /readonly mode: "classic" \| "draft"/);
  assert.match(contract, /record\.mode !== value\.mode/);
  assert.match(contract, /Duplicate competition membership in read model/);
});

test("active membership timestamps are validated for each mode", () => {
  assert.match(contract, /Active Classic membership requires joinedAt/);
  assert.match(contract, /Active Draft membership requires approvedAt/);
});

test("membership projection contract excludes account email and unrelated personal profile fields", () => {
  assert.doesNotMatch(contract, /readonly email\??:/i);
  assert.doesNotMatch(contract, /readonly dateOfBirth\??:/i);
  assert.doesNotMatch(contract, /readonly mobile\??:/i);
});

test("source migrations retain separate Classic and Draft membership tables", () => {
  assert.match(classicMigration, /dfm_drl_classic_memberships/);
  assert.doesNotMatch(classicMigration, /dfm_drl_draft_memberships/);
  assert.match(draftMigration, /dfm_drl_draft_memberships/);
  assert.doesNotMatch(draftMigration, /dfm_drl_classic_memberships/);
});

test("Draft policy source remains explicitly identified as requiring a safe read adapter", () => {
  assert.match(draftPolicyFix, /Users and league creators can read memberships/);
  assert.match(draftPolicyFix, /user_id = \(select auth\.uid\(\)\)/);
  assert.doesNotMatch(draftPolicyFix, /active member.*read memberships/i);
});

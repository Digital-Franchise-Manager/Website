import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateDraftTradeCommand } from "../../supabase/functions/_shared/drl-draft-trade-command-validation.ts";

const id = "11111111-1111-4111-8111-111111111111";
const future = "2099-01-01T00:00:00.000Z";
const validCreate = {
  action: "create", leagueId: id, seasonId: id, recipientMembershipId: id,
  offeredPlayerIds: ["p1"], requestedPlayerIds: ["p2"], expiresAt: future
};

test("Draft command validation accepts bounded create, lifecycle and counter commands", () => {
  assert.equal(validateDraftTradeCommand(validCreate).valid, true);
  for (const action of ["accept", "decline", "cancel"]) {
    assert.equal(validateDraftTradeCommand({ action, tradeId: id }).valid, true);
  }
  assert.equal(validateDraftTradeCommand({
    action: "counter", tradeId: id, offeredPlayerIds: ["p1"],
    requestedPlayerIds: ["p2"], expiresAt: future
  }).valid, true);
});

test("Draft command validation rejects malformed scope, duplicate players and cross-side overlap", () => {
  assert.equal(validateDraftTradeCommand({ ...validCreate, leagueId: "not-a-uuid" }).valid, false);
  assert.equal(validateDraftTradeCommand({ ...validCreate, offeredPlayerIds: ["p1", "p1"] }).valid, false);
  assert.equal(validateDraftTradeCommand({ ...validCreate, requestedPlayerIds: ["p1"] }).valid, false);
  assert.equal(validateDraftTradeCommand({ ...validCreate, expiresAt: "not-a-date" }).valid, false);
  assert.equal(validateDraftTradeCommand({ action: "accept", tradeId: "bad" }).valid, false);
  assert.equal(validateDraftTradeCommand({ action: "classic_trade", leagueId: id }).valid, false);
});

const edge = await readFile(new URL("../../supabase/functions/drl-competition-command/index.ts", import.meta.url), "utf8");
const frontend = await readFile(new URL("../../frontend/core/sports/drl/draft/trades/draft-trades.service.ts", import.meta.url), "utf8");

test("Draft command boundary verifies the bearer token and uses only the caller-scoped publishable client", () => {
  assert.match(edge, /client\.auth\.getUser\(accessToken\)/);
  assert.match(edge, /SUPABASE_ANON_KEY/);
  assert.doesNotMatch(edge, /SERVICE_ROLE|service_role|SUPABASE_SERVICE_ROLE_KEY/i);
  assert.match(edge, /dfm_drl_draft_memberships/);
  assert.match(edge, /dfm_drl_draft_trade_proposals/);
});

test("Draft frontend trade service invokes the command boundary, not direct table writes or RPCs", () => {
  assert.match(frontend, /functions\.invoke\("drl-competition-command"/);
  assert.doesNotMatch(frontend, /\.from\(|\.rpc\(/);
  assert.doesNotMatch(frontend, /classic_bank|classic_roster|service_role/i);
});

test("Edge command dispatcher is Draft-only and exposes an explicit action allowlist", () => {
  for (const action of ["create", "accept", "decline", "cancel", "counter"]) assert.ok(edge.includes(`command.action === "${action}"`) || edge.includes(`input.action === "${action}"`));
  assert.doesNotMatch(edge, /classic_trade|competition_settings|draft_waiver_batch/i);
  assert.match(edge, /request\.method !== "POST"/);
  assert.match(edge, /request_too_large/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { validateClassicTrade } = require("../../backend/dist/dml/classic/trades/classic-trade-validation.js");
const { executeClassicTrade } = require("../../backend/dist/dml/classic/trades/classic-trade-engine.js");

const offer = { leagueId: "L", offerId: "O", fromFranchiseId: "A", toFranchiseId: "B", outgoingPlayerIds: ["p1"], incomingPlayerIds: ["p2"], submittedAt: "2026-01-01T00:00:00Z", expiresAt: "2026-01-02T00:00:00Z" };
const state = { playerIdsByFranchiseId: { A: ["p1"], B: ["p2"] }, priceByPlayerId: { p1: 100, p2: 120 }, salaryCapByFranchiseId: { A: 500, B: 500 }, now: "2026-01-01T12:00:00Z" };

test("Classic trade requires bilateral consent and trusted salary-cap values", () => {
  assert.equal(validateClassicTrade(offer, state, { fromParty: true, toParty: false }).valid, false);
  assert.deepEqual(validateClassicTrade(offer, state, { fromParty: true, toParty: true }), { valid: true, fromTeamValueAfter: 120, toTeamValueAfter: 100 });
});
test("Classic trade rejects wrong ownership, lockout and cap breach", () => {
  assert.equal(validateClassicTrade(offer, { ...state, playerIdsByFranchiseId: { A: [], B: ["p2"] } }, { fromParty: true, toParty: true }).valid, false);
  assert.equal(validateClassicTrade(offer, { ...state, tradeLockedByFranchiseId: { A: true } }, { fromParty: true, toParty: true }).valid, false);
  assert.equal(validateClassicTrade(offer, { ...state, salaryCapByFranchiseId: { A: 110, B: 500 } }, { fromParty: true, toParty: true }).valid, false);
});
test("Classic trade execution is immutable and an identical retry is idempotent", () => {
  const command = { offer, idempotencyKey: "request-1", executedAt: "2026-01-01T12:00:00Z", consents: { fromParty: true, toParty: true } };
  const first = executeClassicTrade(command, state, []);
  assert.equal(first.status, "executed");
  assert.deepEqual(first.nextState.playerIdsByFranchiseId, { A: ["p2"], B: ["p1"] });
  assert.deepEqual(state.playerIdsByFranchiseId, { A: ["p1"], B: ["p2"] });
  assert.equal(executeClassicTrade(command, state, [first.event]).status, "duplicate");
});
test("Classic trade rejects an idempotency-key replay with a different payload", () => {
  const command = { offer, idempotencyKey: "request-2", executedAt: "2026-01-01T12:00:00Z", consents: { fromParty: true, toParty: true } };
  const first = executeClassicTrade(command, state, []);
  const alteredOffer = { ...offer, incomingPlayerIds: ["p3"] };
  const replay = executeClassicTrade({ ...command, offer: alteredOffer }, state, [first.event]);
  assert.equal(replay.status, "rejected");
  assert.match(replay.reason, /different trade payload/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { executeDraftTrade } = require("../../backend/dist/dml/draft/trades/draft-trade-engine.js");

const offer = { leagueId: "L", offerId: "O", fromFranchiseId: "A", toFranchiseId: "B", outgoingPlayerIds: ["p1"], incomingPlayerIds: ["p2"], submittedAt: "2026-01-01T00:00:00Z", expiresAt: "2026-01-02T00:00:00Z" };
const state = { currentOwnerByPlayerId: { p1: "A", p2: "B" }, rosterSizeByFranchiseId: { A: 10, B: 10 }, rosterLimit: 13, now: "2026-01-01T12:00:00Z" };
const command = { offer, state, consents: { fromParty: true, toParty: true }, idempotencyKey: "draft-request-1", eventId: "event-1", history: [] };

test("Draft trade execution transfers only Draft ownership after bilateral consent", () => {
  const result = executeDraftTrade(command);
  assert.equal(result.status, "executed");
  assert.deepEqual(result.nextState.currentOwnerByPlayerId, { p1: "B", p2: "A" });
  assert.equal(state.currentOwnerByPlayerId.p1, "A");
});
test("Draft trade execution rejects missing consent and replays an identical request idempotently", () => {
  assert.equal(executeDraftTrade({ ...command, consents: { fromParty: true, toParty: false } }).status, "rejected");
  const result = executeDraftTrade(command);
  assert.equal(executeDraftTrade({ ...command, history: [result.event] }).status, "duplicate");
});
test("Draft trade rejects an idempotency-key replay with a different payload", () => {
  const result = executeDraftTrade(command);
  const alteredOffer = { ...offer, incomingPlayerIds: ["p3"] };
  const replay = executeDraftTrade({ ...command, offer: alteredOffer, history: [result.event] });
  assert.equal(replay.status, "rejected");
  assert.match(replay.reason, /different trade payload/);
});

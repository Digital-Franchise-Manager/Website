import test from "node:test";
import assert from "node:assert/strict";
import { acceptDraftTradeOffer } from "../../backend/dist/core/sports/drl/draft/trades/trades.engine.js";
import { validateDraftTrade } from "../../backend/dist/dml/draft/trades/draft-trade-validation.js";

test("exchanges players only when both ownership snapshots agree", () => {
  const result = acceptDraftTradeOffer(
    { tradeId: "x", leagueId: "l", fromTeamId: "a", toTeamId: "b", offeredPlayerIds: ["p"], requestedPlayerIds: ["q"], status: "pending" },
    { leagueId: "l", fromOwnedPlayerIds: ["p"], toOwnedPlayerIds: ["q"] },
  );
  assert.deepEqual(result.fromOwnedPlayerIds, ["q"]);
  assert.deepEqual(result.toOwnedPlayerIds, ["p"]);
  assert.equal(result.trade.status, "accepted");
});

test("rejects one-sided and overlapping trade offers", () => {
  const context = { leagueId: "l", fromOwnedPlayerIds: ["p"], toOwnedPlayerIds: ["q"] };
  assert.throws(() => acceptDraftTradeOffer(
    { tradeId: "x", leagueId: "l", fromTeamId: "a", toTeamId: "b", offeredPlayerIds: ["p"], requestedPlayerIds: [], status: "pending" },
    context,
  ), /Invalid Draft trade/);
  assert.throws(() => acceptDraftTradeOffer(
    { tradeId: "x", leagueId: "l", fromTeamId: "a", toTeamId: "b", offeredPlayerIds: ["p"], requestedPlayerIds: ["p"], status: "pending" },
    context,
  ), /Invalid Draft trade/);
});

test("DML validator requires both managers to consent and verifies ownership and roster limits", () => {
  const offer = {
    leagueId: "league-1", offerId: "offer-1", fromFranchiseId: "a", toFranchiseId: "b",
    outgoingPlayerIds: ["p1"], incomingPlayerIds: ["p2"],
    submittedAt: "2026-12-01T00:00:00.000Z", expiresAt: "2026-12-31T00:00:00.000Z",
  };
  const state = {
    currentOwnerByPlayerId: { p1: "a", p2: "b" },
    rosterSizeByFranchiseId: { a: 17, b: 17 },
    rosterLimit: 20,
    now: "2026-12-22T00:00:00.000Z",
  };
  assert.deepEqual(validateDraftTrade(offer, state, { fromParty: true, toParty: true }), { valid: true });
  assert.equal(validateDraftTrade(offer, state, { fromParty: true, toParty: false }).valid, false);
  assert.equal(validateDraftTrade(offer, { ...state, rosterLimit: 16 }, { fromParty: true, toParty: true }).valid, false);
  assert.equal(validateDraftTrade(offer, { ...state, currentOwnerByPlayerId: { p1: "b", p2: "b" } }, { fromParty: true, toParty: true }).valid, false);
});

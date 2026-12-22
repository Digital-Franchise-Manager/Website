import test from "node:test";
import assert from "node:assert/strict";
import { validateDraftPick } from "../../backend/dist/dml/draft/draft-room/draft-pick-execution.js";

const command = {
  leagueId: "league-1",
  franchiseId: "franchise-1",
  playerId: "player-1",
  expectedPickNumber: 4,
  now: "2026-12-22T10:00:00.000Z",
};
const state = {
  currentPickNumber: 4,
  currentFranchiseId: "franchise-1",
  pickDeadline: "2026-12-22T10:05:00.000Z",
  rosterSize: 3,
  rosterLimit: 17,
  draftedPlayerIds: ["player-2"],
};

test("accepts a valid current-turn pick", () => {
  assert.deepEqual(validateDraftPick(command, state), { accepted: true, nextPickNumber: 5 });
});

test("rejects stale picks, wrong franchise and already drafted players", () => {
  assert.equal(validateDraftPick({ ...command, expectedPickNumber: 3 }, state).accepted, false);
  assert.equal(validateDraftPick({ ...command, franchiseId: "other" }, state).accepted, false);
  assert.equal(validateDraftPick({ ...command, playerId: "player-2" }, state).accepted, false);
});

test("rejects expired or malformed deadlines", () => {
  assert.equal(validateDraftPick({ ...command, now: "2026-12-22T10:06:00.000Z" }, state).accepted, false);
  assert.equal(validateDraftPick({ ...command, now: "not-a-date" }, state).accepted, false);
});

test("rejects invalid roster capacity and a full roster", () => {
  assert.equal(validateDraftPick(command, { ...state, rosterSize: 17 }).accepted, false);
  assert.equal(validateDraftPick(command, { ...state, rosterSize: -1 }).accepted, false);
  assert.equal(validateDraftPick(command, { ...state, rosterLimit: 0 }).accepted, false);
});

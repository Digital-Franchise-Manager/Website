import test from "node:test";
import assert from "node:assert/strict";
import { submitDraftRoster } from "../../backend/dist/core/sports/drl/draft/roster/roster.service.js";
import { createDrlPositionConfig } from "../../backend/dist/core/sports/drl/shared/positions/position.config.js";

const rosterPlayers = [
  ["HOK", 1], ["MID", 3], ["EDG", 2], ["HLF", 2], ["CTR", 2], ["WFB", 3],
].flatMap(([position, count]) =>
  Array.from({ length: count }, (_, index) => ({
    playerId: position + index,
    position,
    rosterSlot: "STARTER",
  })),
).concat(
  Array.from({ length: 4 }, (_, index) => ({
    playerId: "INT" + index,
    position: "MID",
    rosterSlot: "INT",
  })),
);
const asOf = "2026-06-01T00:00:00.000Z";
const config = {
  configId: "draft-config",
  version: "1",
  maxPlayers: 17,
  positionLimits: { HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 },
};
function makeAuthority(overrides = {}) {
  const calls = [];
  const players = rosterPlayers.map((player) => ({
    playerId: player.playerId,
    active: true,
    eligiblePositions: [player.position],
  }));
  const authority = {
    getPlayers: async () => players,
    getConfig: async () => config,
    getPositionContext: async () => ({
      asOf,
      eligibilityRecords: rosterPlayers.map((player) => ({
        playerId: player.playerId,
        positionCode: player.position,
        effectiveFrom: "2026-01-01T00:00:00Z",
        source: "test",
        revision: 1,
      })),
      config: createDrlPositionConfig("drl", "1"),
    }),
    assertAvailable: async (...args) => calls.push(["assertAvailable", ...args]),
    submit: async (input) => {
      calls.push(["submit", input]);
      return { revisionId: "revision-1" };
    },
    ...overrides,
  };
  return { authority, calls, players };
}
const input = {
  roster: { leagueId: "league-1", teamId: "team-1", players: rosterPlayers },
  asOf,
  idempotencyKey: "draft-submit-0001",
};

test("submits a trusted 17-player Draft roster", async () => {
  const { authority, calls } = makeAuthority();
  const result = await submitDraftRoster(input, authority);
  assert.equal(result.revisionId, "revision-1");
  assert.equal(result.playerCount, 17);
  assert.equal(calls.filter(([name]) => name === "submit").length, 1);
});

test("rejects malformed idempotency keys before authority calls", async () => {
  const { authority, calls } = makeAuthority();
  await assert.rejects(
    () => submitDraftRoster({ ...input, idempotencyKey: "bad" }, authority),
    /Invalid Draft submission/,
  );
  assert.equal(calls.length, 0);
});

test("rejects missing or duplicated trusted player records", async () => {
  const missing = makeAuthority({
    getPlayers: async () => rosterPlayers.slice(1).map((player) => ({
      playerId: player.playerId,
      active: true,
      eligiblePositions: [player.position],
    })),
  });
  await assert.rejects(() => submitDraftRoster(input, missing.authority), /Unavailable or duplicated/);

  const duplicated = makeAuthority({
    getPlayers: async () => [
      ...rosterPlayers.map((player) => ({
        playerId: player.playerId,
        active: true,
        eligiblePositions: [player.position],
      })),
      { playerId: "HOK0", active: true, eligiblePositions: ["HOK"] },
    ],
  });
  await assert.rejects(() => submitDraftRoster(input, duplicated.authority), /Unavailable or duplicated/);
});

test("rejects a position context that does not match the requested effective date", async () => {
  const { authority, calls } = makeAuthority({
    getPositionContext: async () => ({
      asOf: "2026-05-31T00:00:00.000Z",
      eligibilityRecords: [],
      config: createDrlPositionConfig("drl", "1"),
    }),
  });
  await assert.rejects(
    () => submitDraftRoster(input, authority),
    /position context date does not match/,
  );
  assert.equal(calls.length, 0);
});

test("requires atomic persistence authority to be invoked only after trusted validation", async () => {
  const { authority, calls } = makeAuthority({
    getPlayers: async () => rosterPlayers.map((player) => ({
      playerId: player.playerId,
      active: player.playerId !== "HOK0",
      eligiblePositions: [player.position],
    })),
  });
  await assert.rejects(() => submitDraftRoster(input, authority), /Unavailable or duplicated/);
  assert.equal(calls.length, 0);
});

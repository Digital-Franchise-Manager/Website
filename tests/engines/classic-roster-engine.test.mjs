import test from "node:test";
import assert from "node:assert/strict";
import { createDrlPositionConfig } from "../../backend/dist/sports/drl/shared/positions/position.config.js";
import { validateClassicRoster } from "../../backend/dist/sports/drl/classic/roster/roster.engine.js";

const config = {
  configId: "c",
  version: "1",
  maxPlayers: 21,
  salaryCap: 10000,
  positionLimits: { HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 },
};
const players = [
  ["HOK", 1], ["MID", 3], ["EDG", 2], ["HLF", 2], ["CTR", 2], ["WFB", 3],
].flatMap(([position, count]) =>
  Array.from({ length: count }, (_, index) => ({
    playerId: position + index, position, price: 100, rosterSlot: "STARTER",
  })),
).concat(
  Array.from({ length: 4 }, (_, index) => ({ playerId: "int" + index, position: "MID", price: 100, rosterSlot: "INT" })),
  Array.from({ length: 4 }, (_, index) => ({ playerId: "emg" + index, position: "MID", price: 100, rosterSlot: "EMG" })),
);

const eligibilityRecords = players.flatMap((player) => [
  {
    playerId: player.playerId,
    positionCode: player.position,
    effectiveFrom: "2026-01-01T00:00:00Z",
    source: "test",
    revision: 1,
  },
  ...(player.playerId === "CTR0"
    ? [{
        playerId: player.playerId,
        positionCode: "WFB",
        effectiveFrom: "2026-01-01T00:00:00Z",
        source: "test",
        revision: 1,
      }]
    : []),
]);

const positionContext = {
  asOf: "2026-06-01T00:00:00Z",
  eligibilityRecords,
  config: createDrlPositionConfig("drl", "1"),
};

test("accepts 13 starters, four interchange and four emergencies", () => {
  assert.equal(validateClassicRoster({ players }, config).playerCount, 21);
});

test("enforces Classic roster composition", () => {
  assert.throws(() => validateClassicRoster({ players: players.slice(0, 17) }, config));
});

test("resolves dual-position eligibility during Classic roster validation", () => {
  const result = validateClassicRoster({ players }, config, positionContext);
  assert.equal(result.playerCount, 21);
});

test("passes the approved primary position into Classic DPP resolution", () => {
  const result = validateClassicRoster(
    { players },
    config,
    { ...positionContext, primaryPositionByPlayerId: { CTR0: "WFB" } },
  );
  assert.equal(result.playerCount, 21);
});

test("rejects a primary position that is not eligible in Classic DPP context", () => {
  assert.throws(
    () => validateClassicRoster(
      { players },
      config,
      { ...positionContext, primaryPositionByPlayerId: { CTR0: "HLF" } },
    ),
    /Primary position/,
  );
});

test("rejects a selected position outside the eligibility set", () => {
  const invalid = players.map((player) =>
    player.playerId === "CTR0" ? { ...player, eligiblePositions: ["CTR", "WFB"], position: "MID" } : player,
  );
  assert.throws(() => validateClassicRoster({ players: invalid }, config), /not in the player's eligible positions/);
});

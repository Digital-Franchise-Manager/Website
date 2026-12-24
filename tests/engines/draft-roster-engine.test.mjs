import test from "node:test";
import assert from "node:assert/strict";
import { createDrlPositionConfig } from "../../backend/dist/core/sports/drl/shared/positions/position.config.js";
import { validateDraftRoster } from "../../backend/dist/core/sports/drl/draft/roster/roster.engine.js";

const config = {
  configId: "draft",
  version: "1",
  maxPlayers: 17,
  positionLimits: { HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 },
};
const players = [
  ["HOK", 1], ["MID", 3], ["EDG", 2], ["HLF", 2], ["CTR", 2], ["WFB", 3],
].flatMap(([position, count]) =>
  Array.from({ length: count }, (_, index) => ({
    playerId: position + index,
    position,
    rosterSlot: "STARTER",
  })),
).concat(
  Array.from({ length: 4 }, (_, index) => ({
    playerId: "int" + index,
    position: "MID",
    rosterSlot: "INT",
    emergencySelected: index % 2 === 0,
  })),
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

test("uses four INT players as optional emergencies without extra EMG slots", () => {
  const result = validateDraftRoster({ leagueId: "league", teamId: "team", players }, config);
  assert.equal(result.playerCount, 17);
  assert.deepEqual(result.emergencySelected, ["int0", "int2"]);
});

test("rejects an invalid Draft starter/interchange composition", () => {
  assert.throws(() => validateDraftRoster({ leagueId: "league", teamId: "team", players: players.slice(0, 13) }, config));
});

test("resolves dual-position eligibility during Draft roster validation", () => {
  const result = validateDraftRoster({ leagueId: "league", teamId: "team", players }, config, positionContext);
  assert.equal(result.playerCount, 17);
});

test("passes the approved primary position into Draft DPP resolution", () => {
  const result = validateDraftRoster(
    { leagueId: "league", teamId: "team", players },
    config,
    { ...positionContext, primaryPositionByPlayerId: { CTR0: "WFB" } },
  );
  assert.equal(result.playerCount, 17);
});

test("rejects a primary position that is not eligible in Draft DPP context", () => {
  assert.throws(
    () => validateDraftRoster(
      { leagueId: "league", teamId: "team", players },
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
  assert.throws(
    () => validateDraftRoster({ leagueId: "league", teamId: "team", players: invalid }, config),
    /not in the player's eligible positions/,
  );
});

test("rejects malformed roster limits and position-limit configuration", () => {
  for (const invalidConfig of [
    { ...config, maxPlayers: 16 },
    { ...config, positionLimits: { ...config.positionLimits, MID: -1 } },
    { ...config, positionLimits: { ...config.positionLimits, MID: 1.5 } },
    { ...config, positionLimits: { ...config.positionLimits, MID: Number.NaN } },
  ]) {
    assert.throws(() => validateDraftRoster({ leagueId: "league", teamId: "team", players }, invalidConfig));
  }
});

test("rejects invalid position-context dates", () => {
  assert.throws(
    () => validateDraftRoster(
      { leagueId: "league", teamId: "team", players },
      config,
      { asOf: "not-a-date", eligibilityRecords: [], config: createDrlPositionConfig("drl", "1") },
    ),
    /Invalid Draft position context date/,
  );
});

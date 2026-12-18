import test from "node:test";
import assert from "node:assert/strict";
import { resolveExternalPlayer, validatePlayerMappings } from "../../backend/dist/sports/drl/shared/players/index.js";

const mapping = {
  providerCode: "stats-provider",
  externalPlayerId: "ext-42",
  playerId: "dfm-player-42",
  effectiveFrom: "2026-01-01T00:00:00.000Z",
  effectiveTo: null
};

test("resolves an effective provider identity to the canonical DFM player", () => {
  assert.deepEqual(resolveExternalPlayer("stats-provider", "ext-42", "2026-05-01T00:00:00.000Z", [mapping]), {
    status: "mapped", playerId: "dfm-player-42"
  });
});

test("does not resolve identities outside their effective period", () => {
  assert.equal(resolveExternalPlayer("stats-provider", "ext-42", "2025-12-31T00:00:00.000Z", [mapping]).status, "unmapped");
});

test("rejects conflicting overlapping identity mappings", () => {
  const conflict = { ...mapping, playerId: "another-player" };
  assert.ok(validatePlayerMappings([mapping, conflict]).length > 0);
  assert.equal(resolveExternalPlayer("stats-provider", "ext-42", "2026-05-01T00:00:00.000Z", [mapping, conflict]).status, "ambiguous");
});

test("returns unmapped for unknown provider IDs", () => {
  assert.equal(resolveExternalPlayer("other", "ext-42", "2026-05-01T00:00:00.000Z", [mapping]).status, "unmapped");
});

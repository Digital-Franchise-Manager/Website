import test from "node:test";
import assert from "node:assert/strict";
import { createRosterSlots } from "../../frontend/core/sports/drl/roster/roster.types.ts";
import { validateRosterDraft } from "../../frontend/core/sports/drl/roster/roster.service.ts";
function completed(mode) { return createRosterSlots(mode === "classic").map((entry) => ({ ...entry, playerId: entry.id })); }
test("Classic roster requires 21 unique assigned players and exact starting positions", () => { const result = validateRosterDraft(completed("classic"), "classic"); assert.equal(result.valid, true); assert.equal(result.playerCount, 21); });
test("Classic roster rejects duplicate player assignment", () => { const entries = completed("classic"); entries[1].playerId = entries[0].playerId; assert.equal(validateRosterDraft(entries, "classic").valid, false); });
test("Classic roster rejects missing emergency assignments", () => { const entries = completed("classic"); entries[20].playerId = ""; assert.equal(validateRosterDraft(entries, "classic").valid, false); });

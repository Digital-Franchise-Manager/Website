import test from "node:test";
import assert from "node:assert/strict";
import { createRosterSlots } from "../../frontend/core/sports/drl/roster/roster.types.ts";
import { validateRosterDraft } from "../../frontend/core/sports/drl/roster/roster.service.ts";
function completed() { return createRosterSlots(false).map((entry) => ({ ...entry, playerId: entry.id })); }
test("Draft roster requires 17 unique assigned players and exact starting positions", () => { const result = validateRosterDraft(completed(), "draft"); assert.equal(result.valid, true); assert.equal(result.playerCount, 17); });
test("Draft roster rejects separate emergency slots", () => { const entries = completed(); entries.push({ id: "emg-extra", slot: "EMG", playerId: "extra", position: "MID" }); assert.equal(validateRosterDraft(entries, "draft").valid, false); });
test("Draft roster supports optional emergency selection on interchange", () => { const entries = completed(); entries[13].emergencySelected = true; assert.equal(validateRosterDraft(entries, "draft").valid, true); });

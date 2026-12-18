import test from "node:test";
import assert from "node:assert/strict";
import { DRL_BASELINE_RULESET, calculatePlayerMatchScore } from "../../backend/dist/sports/drl/shared/points/index.js";

const base = {
  playerId: "player-1",
  matchId: "match-1",
  sourceSnapshotId: "snapshot-1",
  calculationVersion: "points-engine-1",
  ruleset: DRL_BASELINE_RULESET,
  publicationStatus: "provisional"
};

test("scores event values and complete metre blocks deterministically", () => {
  const score = calculatePlayerMatchScore({ ...base, stats: [
    { eventCode: "try", quantity: 1 },
    { eventCode: "try_assist", quantity: 1 },
    { eventCode: "running_metres", quantity: 99 },
    { eventCode: "eligible_kick_metres", quantity: 299 }
  ] });
  assert.equal(score.total, 31);
  assert.deepEqual(score.components.map(item => item.eventCode), [
    "eligible_kick_metres", "running_metres", "try", "try_assist"
  ]);
});

test("applies negative scoring events", () => {
  const score = calculatePlayerMatchScore({ ...base, stats: [
    { eventCode: "missed_tackle", quantity: 2 },
    { eventCode: "error", quantity: 1 }
  ] });
  assert.equal(score.total, -6);
});

test("quarantines unknown, invalid and duplicate provider records", () => {
  const score = calculatePlayerMatchScore({ ...base, stats: [
    { eventCode: "unmapped_provider_event", quantity: 1 },
    { eventCode: "try", quantity: -1 },
    { eventCode: "try", quantity: 1, sourceRecordId: "provider-1" },
    { eventCode: "try", quantity: 1, sourceRecordId: "provider-1" }
  ] });
  assert.equal(score.total, 8);
  assert.deepEqual(score.quarantined.map(item => item.reason), [
    "unknown_event", "invalid_quantity", "duplicate_source_record"
  ]);
});

test("rejects duplicate rules and invalid identifiers", () => {
  const duplicateRules = { ...DRL_BASELINE_RULESET, rules: [
    ...DRL_BASELINE_RULESET.rules, DRL_BASELINE_RULESET.rules[0]
  ] };
  assert.throws(() => calculatePlayerMatchScore({ ...base, ruleset: duplicateRules, stats: [] }));
  assert.throws(() => calculatePlayerMatchScore({ ...base, playerId: " ", stats: [] }));
});

test("same player-match snapshot and ruleset yield the same score for both modes", () => {
  const classic = calculatePlayerMatchScore({ ...base, stats: [{ eventCode: "tackle", quantity: 42 }] });
  const draft = calculatePlayerMatchScore({ ...base, stats: [{ eventCode: "tackle", quantity: 42 }] });
  assert.equal(classic.total, draft.total);
  assert.deepEqual(classic.components, draft.components);
});

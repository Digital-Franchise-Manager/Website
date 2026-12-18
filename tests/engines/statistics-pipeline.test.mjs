import test from "node:test";
import assert from "node:assert/strict";
import { ingestStatistics } from "../../backend/dist/sports/drl/shared/statistics/index.js";

const playerMappings = [{
  providerCode: "stats-provider",
  externalPlayerId: "ext-42",
  playerId: "dfm-player-42",
  effectiveFrom: "2026-01-01T00:00:00.000Z",
  effectiveTo: null
}];
const eventMappings = [
  { providerCode: "stats-provider", externalEventName: "Tackles Made", canonicalEventCode: "tackle", effectiveFrom: "2026-01-01T00:00:00.000Z" },
  { providerCode: "stats-provider", externalEventName: "Running Metres", canonicalEventCode: "running_metres", effectiveFrom: "2026-01-01T00:00:00.000Z" }
];
const envelope = {
  snapshotId: "snapshot-2026-r1",
  revision: 1,
  providerCode: "stats-provider",
  matchId: "match-1",
  capturedAt: "2026-05-01T12:00:00.000Z",
  publicationStatus: "provisional",
  playerMappings,
  eventMappings
};

test("normalises provider events and preserves source snapshot metadata", () => {
  const result = ingestStatistics({ ...envelope, records: [
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: 32, sourceRecordId: "row-1" }
  ] });
  assert.equal(result.acceptedCount, 1);
  assert.equal(result.snapshot.statistics[0].playerId, "dfm-player-42");
  assert.equal(result.snapshot.statistics[0].eventCode, "tackle");
  assert.equal(result.snapshot.snapshotId, "snapshot-2026-r1");
  assert.equal(result.snapshot.publicationStatus, "provisional");
});

test("quarantines unknown players, unknown events, invalid data and duplicate rows", () => {
  const result = ingestStatistics({ ...envelope, records: [
    { providerCode: "stats-provider", externalPlayerId: "missing", matchId: "match-1", eventName: "Tackles Made", quantity: 1 },
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Mystery Event", quantity: 1 },
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: -1 },
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: 2, sourceRecordId: "same" },
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: 2, sourceRecordId: "same" }
  ] });
  // The first valid record with a source ID is accepted; its repeated ID is quarantined.
  assert.equal(result.acceptedCount, 1);
  assert.deepEqual(result.snapshot.quarantined.map(item => item.reason), [
    "unmapped_player", "unmapped_event", "invalid_quantity", "duplicate_record"
  ]);
  assert.equal(result.quarantinedCount, 4);
});

test("deduplicates identical records without provider record IDs", () => {
  const row = { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: 5, occurredAt: "2026-05-01T11:00:00.000Z" };
  const result = ingestStatistics({ ...envelope, records: [row, row] });
  assert.equal(result.acceptedCount, 1);
  assert.equal(result.quarantinedCount, 1);
  assert.equal(result.snapshot.quarantined[0].reason, "duplicate_record");
});

test("keeps later corrections as a new linked snapshot revision", () => {
  const result = ingestStatistics({
    ...envelope,
    snapshotId: "snapshot-2026-r2",
    revision: 2,
    supersedesSnapshotId: "snapshot-2026-r1",
    records: [{ providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "match-1", eventName: "Tackles Made", quantity: 33 }]
  });
  assert.equal(result.snapshot.revision, 2);
  assert.equal(result.snapshot.supersedesSnapshotId, "snapshot-2026-r1");
  assert.equal(result.snapshot.statistics[0].quantity, 33);
});

test("rejects invalid snapshot envelope and quarantines cross-match records", () => {
  assert.throws(() => ingestStatistics({ ...envelope, revision: 0, records: [] }));
  const result = ingestStatistics({ ...envelope, records: [
    { providerCode: "stats-provider", externalPlayerId: "ext-42", matchId: "other-match", eventName: "Tackles Made", quantity: 1 }
  ] });
  assert.equal(result.snapshot.quarantined[0].reason, "invalid_record");
});

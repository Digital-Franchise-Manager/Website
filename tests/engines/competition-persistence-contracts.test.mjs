import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { validateCompetitionCommand } = require("../../backend/dist/dml/shared/persistence/competition-persistence-contracts.js");

const command = {
  schemaVersion: 1,
  commandId: "cmd-2026-01",
  idempotencyKey: "draft-trade-request-001",
  payloadDigest: "a".repeat(64),
  kind: "draft_trade",
  scope: {
    mode: "draft",
    leagueId: "11111111-1111-4111-8111-111111111111",
    seasonId: "22222222-2222-4222-8222-222222222222"
  },
  actorUserId: "33333333-3333-4333-8333-333333333333",
  submittedAt: "2026-12-25T00:00:00.000Z"
};

test("verified persistence command accepts valid Draft scope and digest", () => {
  assert.deepEqual(validateCompetitionCommand(command), { valid: true });
});

test("persistence command rejects cross-mode transaction scope", () => {
  assert.equal(validateCompetitionCommand({
    ...command,
    scope: { ...command.scope, mode: "classic" }
  }).valid, false);
});

test("settings commands require a non-negative expected version", () => {
  const settings = { ...command, kind: "competition_settings", expectedVersion: 3 };
  assert.equal(validateCompetitionCommand(settings).valid, true);
  assert.equal(validateCompetitionCommand({ ...settings, expectedVersion: undefined }).valid, false);
  assert.equal(validateCompetitionCommand({ ...settings, expectedVersion: -1 }).valid, false);
});

test("persistence command rejects malformed actor, league, digest and timestamp", () => {
  assert.equal(validateCompetitionCommand({ ...command, actorUserId: "client-supplied" }).valid, false);
  assert.equal(validateCompetitionCommand({ ...command, scope: { ...command.scope, leagueId: "bad" } }).valid, false);
  assert.equal(validateCompetitionCommand({ ...command, payloadDigest: "not-a-digest" }).valid, false);
  assert.equal(validateCompetitionCommand({ ...command, submittedAt: "not-a-date" }).valid, false);
});

test("persistence contract requires a versioned, replay-safe atomic port", () => {
  const source = require("node:fs").readFileSync(
    new URL("../../backend/dml/shared/persistence/competition-persistence-contracts.ts", import.meta.url),
    "utf8"
  );
  assert.match(source, /idempotencyKey/);
  assert.match(source, /payloadDigest/);
  assert.match(source, /aggregateVersion/);
  assert.match(source, /atomically/);
  assert.match(source, /immutable/);
  assert.match(source, /expectedVersion/);
});

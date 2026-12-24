import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const workspace = await readFile(new URL("../../frontend/core/sports/drl/CompetitionReadWorkspace.tsx", import.meta.url), "utf8");
const gateway = await readFile(new URL("../../frontend/core/sports/drl/index.tsx", import.meta.url), "utf8");

test("read workspace validates envelope and rejects scope mismatches", () => {
  assert.match(workspace, /validateDrlReadModelEnvelope\(envelope\)/);
  assert.match(workspace, /envelope\.competitionId!==competitionId\|\|envelope\.mode!==mode/);
  assert.match(workspace, /response failed contract validation/);
});
test("Classic and Draft read-model inputs use separate namespaces", () => {
  assert.match(gateway, /competitionIds\?\.\[mode\]/);
  assert.match(gateway, /competitionReadModels\?\.\[mode\]/);
  assert.match(gateway, /ClassicTradesWorkspace/);
  assert.match(gateway, /DraftTradesWorkspace/);
  assert.match(gateway, /DraftWaiversWorkspace/);
  assert.match(gateway, /ClassicCompetitionSettings/);
  assert.match(gateway, /DraftCompetitionSettings/);
});
test("Live Match does not claim a live event feed without a verified source", () => {
  assert.match(workspace, /live event feed and live clock require a separately verified source/);
  assert.doesNotMatch(workspace, /setInterval|WebSocket|EventSource/);
});
test("read workspace contains no credentials or private endpoint configuration", () => {
  assert.doesNotMatch(workspace, /SUPABASE_SERVICE_ROLE_KEY|service_role|https?:\/\//i);
});

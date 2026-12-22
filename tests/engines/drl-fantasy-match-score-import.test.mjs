import test from "node:test";
import assert from "node:assert/strict";
import { buildFantasyMatchScoreImport } from "../../backend/dist/core/sports/drl/shared/statistics/fantasy-match-score.import.js";

const player = (overrides = {}) => ({
  id: 101, first_name: "Test", last_name: "Player", squad_id: 10,
  original_squad_id: 0, transfer_round: 0, status: "playing",
  positions: [2], cost: 500000, stats: { scores: { "1": 65 }, ranks: { "1": 10 } },
  ...overrides
});
const match = (overrides = {}) => ({
  id: 9001, round: 1, home_squad_id: 10, away_squad_id: 20,
  date: "2026-03-01T13:15:00+11:00", status: "complete",
  venue_name: "Test Ground", home_squad_name: "Home", away_squad_name: "Away",
  ...overrides
});

test("maps a player-round fantasy score to its club fixture", () => {
  const result = buildFantasyMatchScoreImport([player()], [match()]);
  assert.equal(result.players.length, 1);
  assert.equal(result.matches.length, 1);
  assert.equal(result.scores.length, 1);
  assert.equal(result.scores[0].playerId, "nrlf:101");
  assert.equal(result.scores[0].matchId, "nrlf-match:9001");
  assert.equal(result.scores[0].fantasyPoints, 65);
  assert.equal(result.scores[0].providerRank, 10);
});

test("uses original club before the transfer round", () => {
  const transferred = player({
    squad_id: 20, original_squad_id: 10, transfer_round: 2,
    stats: { scores: { "1": 65, "2": 72 } }
  });
  const fixtures = [match(), match({
    id: 9002, round: 2, home_squad_id: 20, away_squad_id: 30
  })];
  const result = buildFantasyMatchScoreImport([transferred], fixtures);
  assert.deepEqual(result.scores.map(row => row.matchId), ["nrlf-match:9001", "nrlf-match:9002"]);
});

test("does not infer player participation or event-level statistics", () => {
  const result = buildFantasyMatchScoreImport([player()], [match()]);
  assert.equal("tries" in result.scores[0], false);
  assert.equal("played" in result.scores[0], false);
});

test("rejects duplicate players and ambiguous round/squad fixtures", () => {
  assert.throws(() => buildFantasyMatchScoreImport([player(), player()], [match()]), /Duplicate provider player ID/);
  assert.throws(() => buildFantasyMatchScoreImport([player()], [
    match(), match({ id: 9002, away_squad_id: 30 })
  ]), /Ambiguous round and squad fixture mapping/);
});

test("quarantines a score when no matching fixture exists", () => {
  const result = buildFantasyMatchScoreImport([player()], []);
  assert.equal(result.scores.length, 0);
  assert.equal(result.rejected[0].reason, "no_unambiguous_fixture_for_round_and_squad");
});

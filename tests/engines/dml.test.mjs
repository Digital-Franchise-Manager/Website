import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const { calculatePlayerScore } = require("../../backend/dist/dml/shared/scoring/scoring-engine.js");
const { calculateClassicPlayerPrice } = require("../../backend/dist/dml/classic/pricing/classic-pricing-engine.js");
const { calculateMagicNumber, estimateBreakEven } = require("../../backend/dist/dml/classic/pricing/classic-price-calibration.js");
const { appendClassicBankEntries, buildClassicBankReversal, calculateClassicBankBalance } = require("../../backend/dist/dml/classic/bank/classic-bank-ledger.js");
const { validateClassicRoster } = require("../../backend/dist/dml/classic/roster/classic-roster-validation.js");
const { validateDraftPick } = require("../../backend/dist/dml/draft/draft-room/draft-pick-execution.js");
const { validateDraftRoster } = require("../../backend/dist/dml/draft/roster/draft-roster-validation.js");
const { validateDraftTrade } = require("../../backend/dist/dml/draft/trades/draft-trade-validation.js");
const { createScoreRevision } = require("../../backend/dist/dml/shared/scoring/score-revisions.js");
const { calculateH2HStandings } = require("../../backend/dist/dml/standings/h2h-standings.js");
const { appendFranchisePointEntries } = require("../../backend/dist/dml/franchise-points/points-ledger.js");
const { processRoundAwards } = require("../../backend/dist/dml/awards/calculations/round-award-processing.js");

test("scoring is deterministic and quarantines unknown event codes", () => {
  const ruleset = { id: "test", version: "1", effectiveFrom: "2026-01-01", rules: [
    { eventCode: "TRY", pointsPerUnit: 8, unitSize: 1, aggregation: "count" },
    { eventCode: "RUN_METRES", pointsPerUnit: 1, unitSize: 10, aggregation: "quantity" },
  ] };
  assert.deepEqual(calculatePlayerScore([
    { sourceKey: "a", eventCode: "TRY", quantity: 1 },
    { sourceKey: "b", eventCode: "RUN_METRES", quantity: 99 },
  ], ruleset), { status: "scored", total: 17, components: { TRY: 8, RUN_METRES: 9 } });
  assert.equal(calculatePlayerScore([{ sourceKey: "x", eventCode: "UNKNOWN", quantity: 1 }], ruleset).status, "quarantined");
});

test("Classic pricing requires five completed scores", () => {
  assert.throws(() => calculateClassicPlayerPrice({
    previousPrice: 500000, recentScores: [50, 40, 30, 20], magicNumber: 10000, appeared: true,
    config: { version: "v1", minimumPrice: 230000, roundingIncrement: 1000, rounding: "nearest" },
  }));
});

test("Magic Number and preliminary break-even calculations use aligned inputs", () => {
  assert.equal(calculateMagicNumber({ snapshotId: "r1", eligiblePlayerValues: [500000, 400000], eligibleFantasyPoints: [50, 40] }), 10000);
  assert.throws(() => calculateMagicNumber({ snapshotId: "r1", eligiblePlayerValues: [500000], eligibleFantasyPoints: [] }));
  assert.equal(estimateBreakEven({ openingPrice: 500000, magicNumber: 10000, previousScoresG2ToG5: [50, 40, 30, 20] }), 70);
});

test("Classic Bank ledger appends and reverses without rewriting history", () => {
  const entry = { entryId: "e1", leagueId: "l1", franchiseId: "A", transactionId: "t1", sourceEventId: "trade-1", amount: -25000, createdAt: "2026-01-01T00:00:00Z" };
  const ledger = appendClassicBankEntries([], [entry]);
  assert.equal(calculateClassicBankBalance(ledger, "l1", "A"), -25000);
  const reversal = buildClassicBankReversal(entry, { entryId: "e2", leagueId: "l1", franchiseId: "A", transactionId: "t2", sourceEventId: "reversal-1", createdAt: "2026-01-02T00:00:00Z" });
  assert.equal(calculateClassicBankBalance([...ledger, reversal], "l1", "A"), 0);
  assert.equal(ledger.length, 1);
});

test("Classic and Draft roster validation remain separate", () => {
  assert.deepEqual(validateClassicRoster([
    { playerId: "p1", position: "HOK", price: 300000, eligible: true },
    { playerId: "p2", position: "MID", price: 400000, eligible: true },
  ], { requiredSquadSize: 2, allowedPositions: ["HOK", "MID"] }), { valid: true, teamValue: 700000 });
  assert.deepEqual(validateDraftRoster([{ playerId: "p1", position: "HOK", eligible: true }], { rosterLimit: 13 }), { valid: true });
  assert.equal(validateDraftRoster([{ playerId: "p1", position: "HOK", eligible: true }], { rosterLimit: 0 }).valid, false);
});

test("Draft pick and trade validation enforce availability and consent", () => {
  const command = { leagueId: "l1", franchiseId: "A", playerId: "p1", expectedPickNumber: 4, now: "2026-01-01T00:00:00Z" };
  const state = { currentPickNumber: 4, currentFranchiseId: "A", pickDeadline: "2026-01-01T00:01:00Z", rosterSize: 4, rosterLimit: 13, draftedPlayerIds: [] };
  assert.equal(validateDraftPick(command, state).accepted, true);
  assert.equal(validateDraftPick(command, { ...state, draftedPlayerIds: ["p1"] }).accepted, false);
  const offer = { leagueId: "l", offerId: "o", fromFranchiseId: "A", toFranchiseId: "B", outgoingPlayerIds: ["p1"], incomingPlayerIds: ["p2"], submittedAt: "2026-01-01T00:00:00Z", expiresAt: "2026-01-02T00:00:00Z" };
  const tradeState = { currentOwnerByPlayerId: { p1: "A", p2: "B" }, rosterSizeByFranchiseId: { A: 10, B: 10 }, rosterLimit: 13, now: "2026-01-01T12:00:00Z" };
  assert.equal(validateDraftTrade(offer, tradeState, { fromParty: true, toParty: false }).valid, false);
  assert.equal(validateDraftTrade(offer, tradeState, { fromParty: true, toParty: true }).valid, true);
});

test("score revisions require correction reasons and preserve prior revision", () => {
  const first = createScoreRevision(undefined, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src1", total: 50, status: "final", calculatedAt: "2026-01-01T00:00:00Z" });
  assert.equal(first.revision, 1);
  assert.throws(() => createScoreRevision(first, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src2", total: 55, status: "corrected", calculatedAt: "2026-01-02T00:00:00Z" }));
  assert.equal(createScoreRevision(first, { playerId: "p1", matchId: "m1", rulesetId: "s1", sourceSnapshotId: "src2", total: 55, status: "corrected", correctionReason: "Provider correction", calculatedAt: "2026-01-02T00:00:00Z" }).revision, 2);
});

test("H2H standings and Franchise Points ledger calculate independently", () => {
  const rows = calculateH2HStandings([
    { homeFranchiseId: "A", awayFranchiseId: "B", homeScore: 20, awayScore: 10 },
    { homeFranchiseId: "A", awayFranchiseId: "C", homeScore: 10, awayScore: 10 },
  ]);
  const franchiseA = rows.find((row) => row.franchiseId === "A");
  assert.equal(franchiseA.wins, 1);
  assert.equal(franchiseA.draws, 1);
  assert.equal(franchiseA.losses, 0);
  const entry = { entryId: "e1", franchiseId: "A", sourceEventId: "award-r1", category: "PAP", points: 3, createdAt: "2026-01-01T00:00:00Z" };
  assert.equal(appendFranchisePointEntries([], [entry]).status, "appended");
  assert.equal(appendFranchisePointEntries([entry], [entry]).status, "duplicate");
});

test("round awards reject mixed modes and award global TotW selections", () => {
  const positions = ["WFB", "WFB", "CTR", "CTR", "WFB", "HLF", "HLF", "MID", "HOK", "MID", "EDG", "EDG", "MID"];
  const games = [{ gameId: "match-1", competitionMode: "draft", roundId: "r1", homeFranchiseId: "A", awayFranchiseId: "B", homeTeamBaseScore: 900, awayTeamBaseScore: 850, homeCaptainBaseScore: 100, homeViceCaptainBaseScore: 80, awayCaptainBaseScore: 90, awayViceCaptainBaseScore: 70, completed: true }];
  const franchiseScores = [{ competitionMode: "draft", franchiseId: "A", roundId: "r1", teamBaseScore: 900 }, { competitionMode: "draft", franchiseId: "B", roundId: "r1", teamBaseScore: 850 }];
  const playerPerformances = positions.map((position, index) => ({ playerId: `p${index}`, franchiseId: index % 2 ? "B" : "A", competitionMode: "draft", roundId: "r1", matchId: "match-1", position, baseScore: 100 - index, eligible: true }));
  const result = processRoundAwards({ competitionMode: "draft", seasonId: "s1", roundId: "r1", games, franchiseScores, playerPerformances });
  assert.equal(result.totwCredits.length, 13);
  assert.ok(result.allCredits.every((credit) => credit.competitionMode === "draft"));
  assert.throws(() => processRoundAwards({ competitionMode: "fantasy", seasonId: "s1", roundId: "r1", games, franchiseScores, playerPerformances }));
});

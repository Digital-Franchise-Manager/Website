import test from "node:test";
import assert from "node:assert/strict";
import {
  getPlayerPositionProfile,
  isDualPositionPlayer,
  classifyDppAssessment,
  createApprovedPositionEligibility,
  isDppReviewRound,
} from "../../backend/dist/core/sports/drl/shared/dual-positions/index.js";
import { createDrlPositionConfig } from "../../backend/dist/core/sports/drl/shared/positions/position.config.js";

const config = createDrlPositionConfig("drl", "1");
const at = "2026-01-10T00:00:00Z";
const row = (positionCode, effectiveFrom = "2026-01-01T00:00:00Z", effectiveTo = null) => ({
  playerId: "p", positionCode, effectiveFrom, effectiveTo, source: "approved-provider", revision: 1
});
const assessment = (overrides = {}) => ({
  playerId: "p",
  primaryPosition: "HLF",
  candidateSecondaryPosition: "CTR",
  decision: "APPROVED",
  assessedAt: "2026-01-08T00:00:00Z",
  effectiveFrom: "2026-01-09T00:00:00Z",
  source: "nrl-fantasy-position-review",
  revision: 2,
  evidence: ["authoritative positional review"],
  ...overrides
});

test("returns a dual-position profile for two simultaneous eligible positions", () => {
  const result = getPlayerPositionProfile("p", at, [row("CTR"), row("WFB")], config);
  assert.equal(result.mode, "dual");
  assert.deepEqual(result.eligiblePositions, ["CTR", "WFB"]);
  assert.equal(isDualPositionPlayer("p", at, [row("CTR"), row("WFB")], config), true);
});

test("returns single-position profile", () => {
  const result = getPlayerPositionProfile("p", at, [row("HOK")], config);
  assert.equal(result.mode, "single");
  assert.equal(result.primaryPosition, "HOK");
  assert.equal(result.secondaryPosition, null);
});

test("returns none when no position is active", () => {
  assert.equal(getPlayerPositionProfile("p", at, [row("CTR", "2025-01-01T00:00:00Z", "2025-12-31T00:00:00Z")], config).mode, "none");
});

test("rejects more than two simultaneous eligible positions", () => {
  assert.throws(() => getPlayerPositionProfile("p", at, [row("HOK"), row("MID"), row("WFB")], config), /more than two/);
});

test("rejects unknown or inactive catalogue positions through shared eligibility", () => {
  assert.deepEqual(getPlayerPositionProfile("p", at, [row("UNKNOWN")], config).eligiblePositions, []);
});

test("preserves historical position eligibility across an effective-date change", () => {
  const history = [row("CTR", "2026-01-01T00:00:00Z", "2026-06-30T23:59:59Z"), row("WFB", "2026-07-01T00:00:00Z")];
  assert.deepEqual(getPlayerPositionProfile("p", "2026-06-15T00:00:00Z", history, config).eligiblePositions, ["CTR"]);
  assert.deepEqual(getPlayerPositionProfile("p", "2026-07-15T00:00:00Z", history, config).eligiblePositions, ["WFB"]);
  assert.deepEqual(getPlayerPositionProfile("p", "2026-06-15T00:00:00Z", history, config).eligiblePositions, ["CTR"]);
});

test("rejects an invalid effective-date lookup", () => {
  assert.throws(() => getPlayerPositionProfile("p", "not-a-date", [row("CTR")], config), /Invalid dual-position lookup/);
});

test("uses the approved primary position and derives the secondary position", () => {
  const result = getPlayerPositionProfile("p", at, [row("CTR"), row("HLF")], config, "HLF");
  assert.equal(result.primaryPosition, "HLF");
  assert.equal(result.secondaryPosition, "CTR");
});

test("rejects a primary position that is not currently eligible", () => {
  assert.throws(() => getPlayerPositionProfile("p", at, [row("CTR")], config, "HLF"), /Primary position/);
});

test("approved assessment publishes primary and secondary eligibility", () => {
  const result = classifyDppAssessment(assessment(), config);
  assert.equal(result.mode, "dual");
  assert.equal(result.primaryPosition, "HLF");
  assert.equal(result.secondaryPosition, "CTR");
  assert.deepEqual(createApprovedPositionEligibility(assessment(), config).map(item => item.positionCode), ["HLF", "CTR"]);
});

test("pending or rejected assessment does not publish a secondary position", () => {
  for (const decision of ["PENDING", "REJECTED"]) {
    const result = classifyDppAssessment(assessment({ decision }), config);
    assert.equal(result.mode, "single");
    assert.equal(result.secondaryPosition, null);
    assert.throws(() => createApprovedPositionEligibility(assessment({ decision }), config), /Only approved/);
  }
});

test("rejects an approved assessment without a secondary position", () => {
  assert.throws(() => classifyDppAssessment(assessment({ candidateSecondaryPosition: null }), config), /requires a secondary/);
});

test("rejects duplicate or invalid secondary positions", () => {
  assert.throws(() => classifyDppAssessment(assessment({ candidateSecondaryPosition: "HLF" }), config), /Invalid secondary/);
  assert.throws(() => classifyDppAssessment(assessment({ candidateSecondaryPosition: "UNKNOWN" }), config), /Invalid secondary/);
});

test("requires source evidence and valid assessment provenance", () => {
  assert.throws(() => classifyDppAssessment(assessment({ evidence: [] }), config), /requires source evidence/);
  assert.throws(() => classifyDppAssessment(assessment({ revision: 0 }), config), /identity or provenance/);
});

test("uses the fixed review rounds while allowing future schedule configuration", () => {
  assert.equal(isDppReviewRound(6), true);
  assert.equal(isDppReviewRound(13), true);
  assert.equal(isDppReviewRound(20), true);
  assert.equal(isDppReviewRound(7), false);
  assert.equal(isDppReviewRound(7, [7, 14, 21]), true);
});


import { DppAssessmentService } from "../../backend/dist/core/sports/drl/shared/dual-positions/index.js";

function repositoryStub() {
  const records = new Map();
  return {
    records,
    async createPending(input) {
      const stored = { ...input, assessmentId: "assessment-1", reviewedBy: null, reviewedAt: null, reviewNote: null };
      records.set(stored.assessmentId, stored);
      return stored;
    },
    async getById(id) { return records.get(id) ?? null; },
    async decideAndPublish(input) {
      const current = records.get(input.assessmentId);
      if (!current || current.revision !== input.expectedRevision || current.decision !== "PENDING") {
        throw new Error("DPP assessment revision conflict");
      }
      const stored = { ...current, decision: input.decision, reviewedBy: input.reviewerId, reviewedAt: input.reviewedAt, reviewNote: input.reviewNote };
      records.set(input.assessmentId, stored);
      return stored;
    }
  };
}

test("assessment service stores a pending source-backed assessment and publishes only after authorised approval", async () => {
  const repository = repositoryStub();
  const service = new DppAssessmentService(repository, config, {
    approvedSources: new Set(["nrl-fantasy-position-review"]),
    reviewerIds: new Set(["reviewer-1"])
  });
  const pending = await service.submit({
    playerId: "p", primaryPosition: "HLF", candidateSecondaryPosition: "CTR",
    assessedAt: "2026-01-08T00:00:00Z", effectiveFrom: "2026-01-09T00:00:00Z",
    source: "nrl-fantasy-position-review", revision: 2,
    evidence: ["official assessment reference"], submittedBy: "submitter-1"
  });
  assert.equal(pending.decision, "PENDING");
  assert.equal(pending.reviewedBy, null);
  const approved = await service.decide({
    assessmentId: pending.assessmentId, expectedRevision: 2, decision: "APPROVED",
    reviewerId: "reviewer-1", reviewedAt: "2026-01-09T00:00:00Z"
  });
  assert.equal(approved.decision, "APPROVED");
  assert.equal(approved.reviewedBy, "reviewer-1");
});

test("assessment service rejects unapproved sources and unauthorised reviewers", async () => {
  const repository = repositoryStub();
  const service = new DppAssessmentService(repository, config, {
    approvedSources: new Set(["nrl-fantasy-position-review"]),
    reviewerIds: new Set(["reviewer-1"])
  });
  await assert.rejects(() => service.submit({
    playerId: "p", primaryPosition: "HLF", candidateSecondaryPosition: "CTR",
    assessedAt: "2026-01-08T00:00:00Z", effectiveFrom: "2026-01-09T00:00:00Z",
    source: "unapproved-source", revision: 2, evidence: ["reference"], submittedBy: "submitter-1"
  }), /not approved/);
  const pending = await service.submit({
    playerId: "p", primaryPosition: "HLF", candidateSecondaryPosition: "CTR",
    assessedAt: "2026-01-08T00:00:00Z", effectiveFrom: "2026-01-09T00:00:00Z",
    source: "nrl-fantasy-position-review", revision: 2, evidence: ["reference"], submittedBy: "submitter-1"
  });
  await assert.rejects(() => service.decide({
    assessmentId: pending.assessmentId, expectedRevision: 2, decision: "APPROVED",
    reviewerId: "intruder", reviewedAt: "2026-01-09T00:00:00Z"
  }), /not authorised/);
});

test("assessment service rejects stale revisions and repeated decisions", async () => {
  const repository = repositoryStub();
  const service = new DppAssessmentService(repository, config, {
    approvedSources: new Set(["nrl-fantasy-position-review"]),
    reviewerIds: new Set(["reviewer-1"])
  });
  const pending = await service.submit({
    playerId: "p", primaryPosition: "HLF", candidateSecondaryPosition: "CTR",
    assessedAt: "2026-01-08T00:00:00Z", effectiveFrom: "2026-01-09T00:00:00Z",
    source: "nrl-fantasy-position-review", revision: 2, evidence: ["reference"], submittedBy: "submitter-1"
  });
  await assert.rejects(() => service.decide({
    assessmentId: pending.assessmentId, expectedRevision: 1, decision: "APPROVED",
    reviewerId: "reviewer-1", reviewedAt: "2026-01-09T00:00:00Z"
  }), /revision conflict/);
  await service.decide({
    assessmentId: pending.assessmentId, expectedRevision: 2, decision: "REJECTED",
    reviewerId: "reviewer-1", reviewedAt: "2026-01-09T00:00:00Z"
  });
  await assert.rejects(() => service.decide({
    assessmentId: pending.assessmentId, expectedRevision: 2, decision: "APPROVED",
    reviewerId: "reviewer-1", reviewedAt: "2026-01-10T00:00:00Z"
  }), /already been decided/);
});

import type { PositionConfig } from "../positions/position.config.js";
import { validatePositionConfig } from "../positions/position.config.js";
import type { PositionEligibility } from "../positions/position.types.js";
import type { DppClassificationAssessment, DppClassificationResult } from "./dual-position.types.js";

export const DEFAULT_DPP_REVIEW_ROUNDS = Object.freeze([6, 13, 20] as const);

export function isDppReviewRound(round: number, reviewRounds: readonly number[] = DEFAULT_DPP_REVIEW_ROUNDS): boolean {
  if (!Number.isSafeInteger(round) || round < 1) throw new TypeError("Invalid DPP review round");
  if (reviewRounds.some(value => !Number.isSafeInteger(value) || value < 1)) throw new TypeError("Invalid DPP review schedule");
  return reviewRounds.includes(round);
}

/**
 * Normalises a source-backed DPP assessment. The engine deliberately does not
 * invent an appearance threshold or infer eligibility from match statistics:
 * the supplied decision must come from the configured NRL Fantasy assessment
 * authority or an explicitly approved DFM source.
 */
export function classifyDppAssessment(
  assessment: DppClassificationAssessment,
  config: PositionConfig
): DppClassificationResult {
  validatePositionConfig(config);
  const activeCodes = new Set(config.positions.filter(position => position.active).map(position => position.positionCode));
  const primary = assessment.primaryPosition;
  const secondary = assessment.candidateSecondaryPosition ?? null;
  if (!assessment.playerId.trim() || !assessment.source.trim() || !Number.isSafeInteger(assessment.revision) || assessment.revision < 1) {
    throw new TypeError("Invalid DPP assessment identity or provenance");
  }
  if (!Number.isFinite(Date.parse(assessment.assessedAt)) || !Number.isFinite(Date.parse(assessment.effectiveFrom))) {
    throw new TypeError("Invalid DPP assessment date");
  }
  if (!activeCodes.has(primary)) throw new TypeError("Invalid primary DPP position");
  if (secondary !== null && (!activeCodes.has(secondary) || secondary === primary)) {
    throw new TypeError("Invalid secondary DPP position");
  }
  if (!assessment.evidence.length || assessment.evidence.some(item => !item.trim())) {
    throw new TypeError("DPP assessment requires source evidence");
  }
  if (assessment.decision === "APPROVED" && secondary === null) {
    throw new TypeError("Approved DPP assessment requires a secondary position");
  }

  const approvedSecondary = assessment.decision === "APPROVED" ? secondary : null;
  return Object.freeze({
    playerId: assessment.playerId,
    primaryPosition: primary,
    secondaryPosition: approvedSecondary,
    eligiblePositions: Object.freeze(approvedSecondary ? [primary, approvedSecondary] : [primary]),
    mode: approvedSecondary ? "dual" : "single",
    decision: assessment.decision,
    assessedAt: assessment.assessedAt,
    effectiveFrom: assessment.effectiveFrom,
    source: assessment.source,
    revision: assessment.revision,
    evidence: Object.freeze([...assessment.evidence])
  });
}

/** Creates effective-dated eligibility rows only from an approved assessment. */
export function createApprovedPositionEligibility(
  assessment: DppClassificationAssessment,
  config: PositionConfig
): readonly PositionEligibility[] {
  const result = classifyDppAssessment(assessment, config);
  if (result.decision !== "APPROVED") throw new Error("Only approved DPP assessments can publish eligibility");
  return Object.freeze(result.eligiblePositions.map(positionCode => Object.freeze({
    playerId: result.playerId,
    positionCode,
    effectiveFrom: result.effectiveFrom,
    effectiveTo: null,
    source: result.source,
    revision: result.revision
  })));
}

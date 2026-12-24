export type PositionEligibilityMode = "single" | "dual" | "none";
export type DppClassificationDecision = "PENDING" | "APPROVED" | "REJECTED";

/** Canonical primary-position assignments keyed by DFM player ID. */
export type PrimaryPositionByPlayerId = Readonly<Record<string, string>>;

export interface DualPositionResult {
  readonly playerId: string;
  readonly asOf: string;
  readonly primaryPosition: string | null;
  readonly secondaryPosition: string | null;
  readonly eligiblePositions: readonly string[];
  readonly mode: PositionEligibilityMode;
}

export interface DppClassificationAssessment {
  readonly playerId: string;
  readonly primaryPosition: string;
  readonly candidateSecondaryPosition?: string | null;
  readonly decision: DppClassificationDecision;
  readonly assessedAt: string;
  readonly effectiveFrom: string;
  readonly source: string;
  readonly revision: number;
  readonly evidence: readonly string[];
}

export interface DppClassificationResult {
  readonly playerId: string;
  readonly primaryPosition: string;
  readonly secondaryPosition: string | null;
  readonly eligiblePositions: readonly string[];
  readonly mode: "single" | "dual";
  readonly decision: DppClassificationDecision;
  readonly assessedAt: string;
  readonly effectiveFrom: string;
  readonly source: string;
  readonly revision: number;
  readonly evidence: readonly string[];
}

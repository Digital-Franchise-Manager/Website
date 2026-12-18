export type ScorePublicationStatus = "provisional" | "final";
export type ScoringAggregation = "per_unit" | "complete_distance_block";

export interface ScoringRule {
  readonly eventCode: string;
  readonly pointsPerUnit: number;
  readonly aggregation: ScoringAggregation;
  readonly metresPerBlock?: number;
}

export interface ScoringRuleset {
  readonly rulesetId: string;
  readonly version: string;
  readonly effectiveFrom: string;
  readonly effectiveTo?: string | null;
  readonly rules: readonly ScoringRule[];
}

export interface PlayerMatchStat {
  readonly eventCode: string;
  readonly quantity: number;
  /** Stable provider record ID when the provider supplies one. */
  readonly sourceRecordId?: string;
}

export interface ScoreComponent {
  readonly eventCode: string;
  readonly quantity: number;
  readonly points: number;
}

export interface QuarantinedStat {
  readonly stat: PlayerMatchStat;
  readonly reason: "unknown_event" | "invalid_quantity" | "duplicate_source_record";
}

export interface PlayerMatchScoreInput {
  readonly playerId: string;
  readonly matchId: string;
  readonly sourceSnapshotId: string;
  readonly calculationVersion: string;
  readonly ruleset: ScoringRuleset;
  readonly stats: readonly PlayerMatchStat[];
  readonly publicationStatus: ScorePublicationStatus;
}

export interface PlayerMatchScore {
  readonly playerId: string;
  readonly matchId: string;
  readonly sourceSnapshotId: string;
  readonly rulesetId: string;
  readonly rulesetVersion: string;
  readonly calculationVersion: string;
  readonly components: readonly ScoreComponent[];
  readonly total: number;
  readonly status: ScorePublicationStatus;
  readonly quarantined: readonly QuarantinedStat[];
}

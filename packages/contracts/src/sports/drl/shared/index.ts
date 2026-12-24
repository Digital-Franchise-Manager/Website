export type PlayerStatus = "active" | "inactive" | "retired" | "pending";

export interface ExternalPlayerMapping {
  provider: string;
  providerPlayerId: string;
  verificationState: "pending" | "verified" | "rejected";
}

export interface DrlPlayer {
  playerId: string;
  displayName: string;
  clubId?: string | null;
  positions: readonly string[];
  status: PlayerStatus;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  externalMappings: readonly ExternalPlayerMapping[];
}

export interface SourceProvenance {
  source: string;
  receivedAt: string;
  ingestionBatchId: string;
  verificationState: "pending" | "verified" | "rejected";
}

export interface NormalisedPlayerStatistic {
  playerId: string;
  matchId: string;
  eventCategory: string;
  quantity: number;
  provenance: SourceProvenance;
}

export interface FantasyScoreComponent {
  component: string;
  points: number;
}

export interface SharedPlayerMatchScore {
  playerId: string;
  matchId: string;
  rulesetId: string;
  calculationVersion: string;
  components: readonly FantasyScoreComponent[];
  total: number;
  sourceSnapshotId: string;
  status: "provisional" | "final";
}

export * from "./recruitment/index.js";

export * from "./competition-data.js";

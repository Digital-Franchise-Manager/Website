import type { PlayerMatchStat, ScorePublicationStatus } from "../points/points.types.js";

export interface ProviderStatisticRecord {
  readonly providerCode: string;
  readonly externalPlayerId: string;
  readonly matchId: string;
  readonly eventName: string;
  readonly quantity: number;
  readonly sourceRecordId?: string;
  readonly occurredAt?: string;
}

export interface ProviderEventMapping {
  readonly providerCode: string;
  readonly externalEventName: string;
  readonly canonicalEventCode: string;
  readonly effectiveFrom: string;
  readonly effectiveTo?: string | null;
}

export interface NormalisedStatistic extends PlayerMatchStat {
  readonly playerId: string;
  readonly providerCode: string;
  readonly matchId: string;
}

export interface QuarantinedStatistic {
  readonly record: ProviderStatisticRecord;
  readonly reason:
    | "invalid_record"
    | "unmapped_player"
    | "ambiguous_player"
    | "unmapped_event"
    | "ambiguous_event"
    | "invalid_quantity"
    | "duplicate_record";
}

export interface StatisticsSnapshot {
  readonly snapshotId: string;
  readonly revision: number;
  readonly supersedesSnapshotId?: string | null;
  readonly providerCode: string;
  readonly matchId: string;
  readonly capturedAt: string;
  readonly publicationStatus: ScorePublicationStatus;
  readonly statistics: readonly NormalisedStatistic[];
  readonly quarantined: readonly QuarantinedStatistic[];
}

export interface StatisticsPipelineInput {
  readonly snapshotId: string;
  readonly revision: number;
  readonly supersedesSnapshotId?: string | null;
  readonly providerCode: string;
  readonly matchId: string;
  readonly capturedAt: string;
  readonly publicationStatus: ScorePublicationStatus;
  readonly records: readonly ProviderStatisticRecord[];
  readonly playerMappings: readonly import("../players/player.types.js").ExternalPlayerMapping[];
  readonly eventMappings: readonly ProviderEventMapping[];
}

export interface StatisticsPipelineResult {
  readonly snapshot: StatisticsSnapshot;
  readonly acceptedCount: number;
  readonly quarantinedCount: number;
}

export interface CanonicalPlayer {
  readonly playerId: string;
  readonly displayName: string;
  readonly competitionCode: string;
  readonly activeFrom?: string;
  readonly activeTo?: string | null;
}

export interface ExternalPlayerMapping {
  readonly providerCode: string;
  readonly externalPlayerId: string;
  readonly playerId: string;
  readonly effectiveFrom: string;
  readonly effectiveTo?: string | null;
}

export type PlayerMappingStatus = "mapped" | "unmapped" | "ambiguous";

export interface PlayerMappingResult {
  readonly status: PlayerMappingStatus;
  readonly playerId: string | null;
  readonly reason?: string;
}

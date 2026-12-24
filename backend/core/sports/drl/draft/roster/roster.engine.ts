import type { PositionEligibility } from "../../shared/positions/position.types.js";
import type { PositionConfig } from "../../shared/positions/position.config.js";
import type { PrimaryPositionByPlayerId } from "../../shared/dual-positions/dual-position.types.js";
import { getPlayerPositionProfile } from "../../shared/dual-positions/dual-position.engine.js";

export interface DraftRosterConfig {
  configId: string;
  version: string;
  maxPlayers: number;
  positionLimits: Readonly<Record<string, number>>;
}

export interface DraftRoster {
  leagueId: string;
  teamId: string;
  players: readonly {
    playerId: string;
    position: string;
    eligiblePositions?: readonly string[];
    rosterSlot?: "STARTER" | "INT";
    emergencySelected?: boolean;
  }[];
}

export interface DraftPositionContext {
  readonly asOf: string;
  readonly eligibilityRecords: readonly PositionEligibility[];
  readonly config: PositionConfig;
  readonly primaryPositionByPlayerId?: PrimaryPositionByPlayerId;
}

const STARTERS = { HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 } as const;

export function validateDraftRoster(
  roster: DraftRoster,
  config: DraftRosterConfig,
  positionContext?: DraftPositionContext,
) {
  if (
    !roster.leagueId?.trim() ||
    !roster.teamId?.trim() ||
    !config.configId?.trim() ||
    !config.version?.trim() ||
    !Number.isSafeInteger(config.maxPlayers) ||
    config.maxPlayers < 17 ||
    !config.positionLimits ||
    typeof config.positionLimits !== "object" ||
    Object.entries(config.positionLimits).some(([position, limit]) =>
      !position.trim() || !Number.isSafeInteger(limit) || limit < 0
    )
  ) throw new TypeError("Invalid Draft roster config");

  if (positionContext && !Number.isFinite(Date.parse(positionContext.asOf))) {
    throw new TypeError("Invalid Draft position context date");
  }

  const ids = new Set<string>();
  const counts: Record<string, number> = {};
  const slots: Record<string, number> = { STARTER: 0, INT: 0 };

  for (const player of roster.players) {
    if (!player.playerId?.trim() || ids.has(player.playerId) || !player.position?.trim()) {
      throw new TypeError("Invalid Draft roster player");
    }

    const eligible = positionContext
      ? getPlayerPositionProfile(
          player.playerId,
          positionContext.asOf,
          positionContext.eligibilityRecords,
          positionContext.config,
          positionContext.primaryPositionByPlayerId?.[player.playerId],
        ).eligiblePositions
      : player.eligiblePositions;

    if (
      eligible !== undefined &&
      (!eligible.length ||
        new Set(eligible).size !== eligible.length ||
        eligible.some((position) => !position.trim()) ||
        !eligible.includes(player.position))
    ) throw new TypeError("Selected roster position is not in the player's eligible positions");

    if (!player.rosterSlot || !(player.rosterSlot in slots)) {
      throw new TypeError("Draft roster slot must be STARTER or INT");
    }
    if (player.emergencySelected !== undefined && typeof player.emergencySelected !== "boolean") {
      throw new TypeError("Invalid emergency selection");
    }
    if (player.rosterSlot === "STARTER" && player.emergencySelected) {
      throw new TypeError("Only INT players can be selected as emergency");
    }

    ids.add(player.playerId);
    slots[player.rosterSlot]++;
    if (player.rosterSlot === "STARTER") {
      counts[player.position] = (counts[player.position] ?? 0) + 1;
    }
  }

  if (
    roster.players.length !== 17 ||
    roster.players.length > config.maxPlayers ||
    Object.entries(config.positionLimits).some(([position, limit]) => (counts[position] ?? 0) > limit) ||
    slots.STARTER !== 13 ||
    slots.INT !== 4 ||
    Object.entries(STARTERS).some(([position, count]) => (counts[position] ?? 0) !== count) ||
    Object.keys(counts).some((position) => !(position in STARTERS))
  ) throw new RangeError("Draft roster composition or limits exceeded");

  return {
    playerCount: roster.players.length,
    positionCounts: counts,
    slotCounts: slots,
    emergencySelected: roster.players
      .filter((player) => player.rosterSlot === "INT" && player.emergencySelected === true)
      .map((player) => player.playerId),
  };
}

import type { PositionEligibility } from "../../shared/positions/position.types.js";
import type { PositionConfig } from "../../shared/positions/position.config.js";
import type { PrimaryPositionByPlayerId } from "../../shared/dual-positions/dual-position.types.js";
import { getPlayerPositionProfile } from "../../shared/dual-positions/dual-position.engine.js";

export type ClassicRosterSlot = "STARTER" | "INT" | "EMG";

export interface ClassicRosterConfig {
  configId: string;
  version: string;
  maxPlayers: number;
  salaryCap: number;
  positionLimits: Readonly<Record<string, number>>;
}

export interface ClassicRoster {
  players: readonly {
    playerId: string;
    position: string;
    eligiblePositions?: readonly string[];
    price: number;
    rosterSlot?: ClassicRosterSlot;
  }[];
}

export interface ClassicPositionContext {
  readonly asOf: string;
  readonly eligibilityRecords: readonly PositionEligibility[];
  readonly config: PositionConfig;
  readonly primaryPositionByPlayerId?: PrimaryPositionByPlayerId;
}

const STARTERS = { HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 } as const;

export function validateClassicRoster(
  roster: ClassicRoster,
  config: ClassicRosterConfig,
  positionContext?: ClassicPositionContext,
) {
  if (
    !config.configId.trim() ||
    !config.version.trim() ||
    !Number.isSafeInteger(config.maxPlayers) ||
    config.maxPlayers < 1 ||
    !Number.isSafeInteger(config.salaryCap) ||
    config.salaryCap < 0
  ) throw new TypeError("Invalid roster config");

  const ids = new Set<string>();
  const counts: Record<string, number> = {};
  const slots: Record<string, number> = { STARTER: 0, INT: 0, EMG: 0 };
  let total = 0;

  for (const player of roster.players) {
    if (
      !player.playerId.trim() ||
      ids.has(player.playerId) ||
      !player.position.trim() ||
      !Number.isSafeInteger(player.price) ||
      player.price < 0
    ) throw new TypeError("Invalid roster player");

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
      throw new TypeError("Classic roster slot must be STARTER, INT or EMG");
    }

    ids.add(player.playerId);
    slots[player.rosterSlot]++;
    if (player.rosterSlot === "STARTER") {
      counts[player.position] = (counts[player.position] ?? 0) + 1;
    }
    total += player.price;
  }

  if (
    roster.players.length > config.maxPlayers ||
    total > config.salaryCap ||
    Object.entries(config.positionLimits).some(([position, limit]) => (counts[position] ?? 0) > limit) ||
    slots.STARTER !== 13 ||
    slots.INT !== 4 ||
    slots.EMG !== 4 ||
    Object.entries(STARTERS).some(([position, count]) => (counts[position] ?? 0) !== count) ||
    Object.keys(counts).some((position) => !(position in STARTERS))
  ) throw new RangeError("Classic roster composition or limits exceeded");

  return {
    playerCount: roster.players.length,
    totalValue: total,
    positionCounts: counts,
    slotCounts: slots,
  };
}

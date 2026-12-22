import {
  validateDraftRoster,
  type DraftRoster,
  type DraftRosterConfig,
  type DraftPositionContext,
} from "./roster.engine.js";

export interface TrustedDraftPlayer {
  readonly playerId: string;
  readonly active: boolean;
  readonly eligiblePositions: readonly string[];
}
export interface DraftRosterAuthority {
  getPlayers(ids: readonly string[], asOf: string): Promise<readonly TrustedDraftPlayer[]>;
  getConfig(leagueId: string): Promise<DraftRosterConfig>;
  getPositionContext(asOf: string): Promise<DraftPositionContext>;
  assertAvailable(leagueId: string, teamId: string, ids: readonly string[]): Promise<void>;
  /**
   * Must re-check league membership, active season, participant authority,
   * player eligibility and ownership inside the same database transaction
   * that writes the roster revision and claims/releases ownership. The
   * idempotency key must be unique per submitting manager and operation.
   */
  submit(input: {
    leagueId: string;
    teamId: string;
    players: DraftRoster["players"];
    configId: string;
    configVersion: string;
    asOf: string;
    idempotencyKey: string;
  }): Promise<{ revisionId: string }>;
}

export async function submitDraftRoster(
  input: { roster: DraftRoster; asOf: string; idempotencyKey: string },
  authority: DraftRosterAuthority,
) {
  const { leagueId, teamId, players } = input.roster;
  const asOfTime = Date.parse(input.asOf);
  if (
    !leagueId?.trim() ||
    !teamId?.trim() ||
    !Number.isFinite(asOfTime) ||
    !/^[A-Za-z0-9:_-]{8,128}$/.test(input.idempotencyKey)
  ) throw new TypeError("Invalid Draft submission");

  const ids = players.map((player) => player.playerId);
  if (ids.some((id) => !id?.trim()) || new Set(ids).size !== ids.length) {
    throw new Error("Duplicate or invalid player identity");
  }

  const [trusted, config, context] = await Promise.all([
    authority.getPlayers(ids, input.asOf),
    authority.getConfig(leagueId),
    authority.getPositionContext(input.asOf),
  ]);

  if (
    trusted.length !== ids.length ||
    new Set(trusted.map((player) => player.playerId)).size !== trusted.length ||
    trusted.some((player) => !player.active || !player.playerId?.trim())
  ) throw new Error("Unavailable or duplicated trusted Draft player");

  if (
    !Number.isFinite(Date.parse(context.asOf)) ||
    Date.parse(context.asOf) !== asOfTime
  ) throw new Error("Draft position context date does not match submission date");

  const trustedById = new Map(trusted.map((player) => [player.playerId, player]));
  const resolvedPlayers = players.map((player) => {
    const trustedPlayer = trustedById.get(player.playerId);
    if (!trustedPlayer || !trustedPlayer.eligiblePositions.includes(player.position)) {
      throw new Error("Ineligible or unresolved Draft player position");
    }
    return { ...player, eligiblePositions: trustedPlayer.eligiblePositions };
  });
  const resolvedRoster = { ...input.roster, players: resolvedPlayers };
  const validation = validateDraftRoster(resolvedRoster, config, context);

  await authority.assertAvailable(leagueId, teamId, ids);
  const saved = await authority.submit({
    leagueId,
    teamId,
    players: resolvedPlayers,
    configId: config.configId,
    configVersion: config.version,
    asOf: input.asOf,
    idempotencyKey: input.idempotencyKey,
  });
  return { revisionId: saved.revisionId, ...validation };
}

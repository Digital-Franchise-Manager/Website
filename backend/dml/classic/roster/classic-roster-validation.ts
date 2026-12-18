export type ClassicRosterPlayer = Readonly<{
  playerId: string;
  position: string;
  price: number;
  eligible: boolean;
}>;

export type ClassicRosterPolicy = Readonly<{
  requiredSquadSize: number;
  allowedPositions: readonly string[];
  maximumPlayersPerPosition?: Readonly<Record<string, number>>;
}>;

/** Squad-size and position limits are supplied by the competition's approved ruleset. */
export function validateClassicRoster(
  players: readonly ClassicRosterPlayer[],
  policy: ClassicRosterPolicy,
): { valid: true; teamValue: number } | { valid: false; reason: string } {
  if (!Number.isInteger(policy.requiredSquadSize) || policy.requiredSquadSize <= 0) {
    return { valid: false, reason: "Classic squad size is not configured" };
  }
  if (players.length !== policy.requiredSquadSize) return { valid: false, reason: "Squad does not meet the configured size" };
  if (new Set(players.map((player) => player.playerId)).size !== players.length) {
    return { valid: false, reason: "A player cannot appear more than once in a squad" };
  }
  const counts = new Map<string, number>();
  let teamValue = 0;
  for (const player of players) {
    if (!player.eligible) return { valid: false, reason: `Player is not eligible: ${player.playerId}` };
    if (!policy.allowedPositions.includes(player.position)) return { valid: false, reason: `Position is not permitted: ${player.position}` };
    if (!Number.isFinite(player.price) || player.price <= 0) return { valid: false, reason: `Invalid player price: ${player.playerId}` };
    counts.set(player.position, (counts.get(player.position) ?? 0) + 1);
    teamValue += player.price;
  }
  for (const [position, maximum] of Object.entries(policy.maximumPlayersPerPosition ?? {})) {
    if (!Number.isInteger(maximum) || maximum < 0) return { valid: false, reason: `Invalid position limit: ${position}` };
    if ((counts.get(position) ?? 0) > maximum) return { valid: false, reason: `Position limit exceeded: ${position}` };
  }
  return { valid: true, teamValue };
}

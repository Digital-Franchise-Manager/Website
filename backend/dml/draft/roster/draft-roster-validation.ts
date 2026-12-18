export type DraftRosterPlayer = Readonly<{
  playerId: string;
  position: string;
  eligible: boolean;
}>;

export type DraftRosterPolicy = Readonly<{
  rosterLimit: number;
  minimumRosterSize?: number;
  maximumPlayersPerPosition?: Readonly<Record<string, number>>;
}>;

/** Draft roster ownership is league-specific; this validator does not use Classic prices or Bank. */
export function validateDraftRoster(
  players: readonly DraftRosterPlayer[],
  policy: DraftRosterPolicy,
): { valid: true } | { valid: false; reason: string } {
  if (!Number.isInteger(policy.rosterLimit) || policy.rosterLimit <= 0) {
    return { valid: false, reason: "Draft roster limit is not configured" };
  }
  if (players.length > policy.rosterLimit) return { valid: false, reason: "Draft roster exceeds its limit" };
  if (policy.minimumRosterSize !== undefined &&
      (!Number.isInteger(policy.minimumRosterSize) || policy.minimumRosterSize < 0 || players.length < policy.minimumRosterSize)) {
    return { valid: false, reason: "Draft roster is below its configured minimum" };
  }
  if (new Set(players.map((player) => player.playerId)).size !== players.length) {
    return { valid: false, reason: "A player cannot be rostered twice in the same league" };
  }
  const counts = new Map<string, number>();
  for (const player of players) {
    if (!player.eligible) return { valid: false, reason: `Player is not eligible: ${player.playerId}` };
    counts.set(player.position, (counts.get(player.position) ?? 0) + 1);
  }
  for (const [position, maximum] of Object.entries(policy.maximumPlayersPerPosition ?? {})) {
    if (!Number.isInteger(maximum) || maximum < 0) return { valid: false, reason: `Invalid position limit: ${position}` };
    if ((counts.get(position) ?? 0) > maximum) return { valid: false, reason: `Position limit exceeded: ${position}` };
  }
  return { valid: true };
}

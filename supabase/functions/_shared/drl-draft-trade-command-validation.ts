export type DraftTradeCommand =
  | { action: "create"; leagueId: string; seasonId: string; recipientMembershipId: string; offeredPlayerIds: string[]; requestedPlayerIds: string[]; expiresAt: string }
  | { action: "accept" | "decline" | "cancel"; tradeId: string }
  | { action: "counter"; tradeId: string; offeredPlayerIds: string[]; requestedPlayerIds: string[]; expiresAt: string };

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const playerIdPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;

function validPlayers(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.length <= 32 &&
    value.every((id) => typeof id === "string" && playerIdPattern.test(id)) &&
    new Set(value).size === value.length;
}

function validExpiry(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) &&
    Date.parse(value) > Date.now() && Date.parse(value) <= Date.now() + 90 * 24 * 60 * 60 * 1000;
}

export function validateDraftTradeCommand(value: unknown):
  | { valid: true; command: DraftTradeCommand }
  | { valid: false } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false };
  const input = value as Record<string, unknown>;
  if (input.action === "create") {
    if (![input.leagueId, input.seasonId, input.recipientMembershipId].every((id) => typeof id === "string" && uuidPattern.test(id)) ||
      !validPlayers(input.offeredPlayerIds) || !validPlayers(input.requestedPlayerIds) ||
      input.offeredPlayerIds.some((id) => input.requestedPlayerIds.includes(id)) || !validExpiry(input.expiresAt)) return { valid: false };
    return { valid: true, command: input as DraftTradeCommand };
  }
  if (["accept", "decline", "cancel"].includes(String(input.action))) {
    if (typeof input.tradeId !== "string" || !uuidPattern.test(input.tradeId)) return { valid: false };
    return { valid: true, command: input as DraftTradeCommand };
  }
  if (input.action === "counter") {
    if (typeof input.tradeId !== "string" || !uuidPattern.test(input.tradeId) ||
      !validPlayers(input.offeredPlayerIds) || !validPlayers(input.requestedPlayerIds) ||
      input.offeredPlayerIds.some((id) => input.requestedPlayerIds.includes(id)) || !validExpiry(input.expiresAt)) return { valid: false };
    return { valid: true, command: input as DraftTradeCommand };
  }
  return { valid: false };
}

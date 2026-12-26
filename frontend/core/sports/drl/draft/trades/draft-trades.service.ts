import { supabase } from "../../../../identity/supabase.client";

export type DraftTradeStatus = "pending" | "accepted" | "declined" | "countered" | "cancelled" | "expired";
export interface DraftTradeProposal {
  id: string; league_id: string; season_id: string; sender_membership_id: string;
  recipient_membership_id: string; offered_player_ids: string[]; requested_player_ids: string[];
  status: DraftTradeStatus; countered_by_trade_id: string | null; created_at: string;
  expires_at: string; responded_at: string | null; accepted_at: string | null;
}
export interface CreateDraftTradeInput {
  leagueId: string; seasonId: string; recipientMembershipId: string;
  offeredPlayerIds: readonly string[]; requestedPlayerIds: readonly string[]; expiresAt: string;
}
type TradeCommandResponse = { tradeId: string; status: DraftTradeStatus; counteredTradeId?: string };

async function submitTradeCommand(body: Record<string, unknown>): Promise<TradeCommandResponse> {
  if (!supabase) throw new Error("DFM services are not configured.");
  const { data, error } = await supabase.functions.invoke("drl-competition-command", { body });
  if (error || !data || typeof data !== "object" || typeof data.tradeId !== "string" ||
      typeof data.status !== "string") {
    throw new Error("The Draft trade command could not be completed.");
  }
  const allowed: DraftTradeStatus[] = ["pending", "accepted", "declined", "countered", "cancelled", "expired"];
  if (!allowed.includes(data.status as DraftTradeStatus)) throw new Error("The Draft trade response was invalid.");
  return {
    tradeId: data.tradeId,
    status: data.status as DraftTradeStatus,
    ...(typeof data.counteredTradeId === "string" ? { counteredTradeId: data.counteredTradeId } : {})
  };
}

function validatePlayers(input: { offeredPlayerIds: readonly string[]; requestedPlayerIds: readonly string[] }): void {
  if (!input.offeredPlayerIds.length || !input.requestedPlayerIds.length) throw new TypeError("Both franchises must include at least one player.");
  const ids = [...input.offeredPlayerIds, ...input.requestedPlayerIds];
  if (ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length) {
    throw new TypeError("Trade player selections must be unique and non-empty.");
  }
}
function validateExpiry(expiresAt: string): void {
  if (!Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.now()) {
    throw new TypeError("Trade expiry must be a future date.");
  }
}

export async function createDraftTradeProposal(input: CreateDraftTradeInput): Promise<string> {
  if (![input.leagueId, input.seasonId, input.recipientMembershipId].every((id) => id.trim())) {
    throw new TypeError("A Draft league, season and recipient are required.");
  }
  validatePlayers(input);
  validateExpiry(input.expiresAt);
  const result = await submitTradeCommand({
    action: "create", leagueId: input.leagueId, seasonId: input.seasonId,
    recipientMembershipId: input.recipientMembershipId,
    offeredPlayerIds: [...input.offeredPlayerIds], requestedPlayerIds: [...input.requestedPlayerIds],
    expiresAt: input.expiresAt
  });
  return result.tradeId;
}

async function runTradeAction(action: "accept" | "decline" | "cancel", tradeId: string) {
  if (!tradeId.trim()) throw new TypeError("A Draft trade ID is required.");
  return submitTradeCommand({ action, tradeId });
}
export function acceptDraftTrade(tradeId: string) { return runTradeAction("accept", tradeId); }
export function declineDraftTrade(tradeId: string) { return runTradeAction("decline", tradeId); }
export function cancelDraftTrade(tradeId: string) { return runTradeAction("cancel", tradeId); }

export async function counterDraftTrade(input: {
  tradeId: string; offeredPlayerIds: readonly string[]; requestedPlayerIds: readonly string[]; expiresAt: string;
}): Promise<{ tradeId: string; counteredTradeId: string; status: "pending" }> {
  if (!input.tradeId.trim()) throw new TypeError("A Draft trade ID is required.");
  validatePlayers(input.offeredPlayerIds, input.requestedPlayerIds);
  validateExpiry(input.expiresAt);
  const result = await submitTradeCommand({
    action: "counter", tradeId: input.tradeId, offeredPlayerIds: [...input.offeredPlayerIds],
    requestedPlayerIds: [...input.requestedPlayerIds], expiresAt: input.expiresAt
  });
  if (!result.counteredTradeId || result.status !== "pending") {
    throw new Error("The Draft counter-offer response was invalid.");
  }
  return { tradeId: result.tradeId, counteredTradeId: result.counteredTradeId, status: "pending" };
}

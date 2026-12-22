import { supabase } from "../../../../identity/supabase.client";

export type DraftTradeStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "countered"
  | "cancelled"
  | "expired";

export interface DraftTradeProposal {
  id: string;
  league_id: string;
  season_id: string;
  sender_membership_id: string;
  recipient_membership_id: string;
  offered_player_ids: string[];
  requested_player_ids: string[];
  status: DraftTradeStatus;
  countered_by_trade_id: string | null;
  created_at: string;
  expires_at: string;
  responded_at: string | null;
  accepted_at: string | null;
}

export interface CreateDraftTradeInput {
  leagueId: string;
  seasonId: string;
  recipientMembershipId: string;
  offeredPlayerIds: readonly string[];
  requestedPlayerIds: readonly string[];
  expiresAt: string;
}

function validateTradeInput(input: CreateDraftTradeInput): void {
  if (!input.leagueId.trim() || !input.seasonId.trim() || !input.recipientMembershipId.trim()) {
    throw new TypeError("A Draft league, season and recipient are required.");
  }
  if (!input.offeredPlayerIds.length || !input.requestedPlayerIds.length) {
    throw new TypeError("Both franchises must include at least one player.");
  }
  const ids = [...input.offeredPlayerIds, ...input.requestedPlayerIds];
  if (ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length) {
    throw new TypeError("Trade player selections must be unique and non-empty.");
  }
  if (!Number.isFinite(Date.parse(input.expiresAt)) || Date.parse(input.expiresAt) <= Date.now()) {
    throw new TypeError("Trade expiry must be a future date.");
  }
}

async function requireSignedInUser(): Promise<string> {
  if (!supabase) throw new Error("DFM services are not configured.");
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new Error("Sign in to use Draft trades.");
  return data.user.id;
}

export async function createDraftTradeProposal(input: CreateDraftTradeInput): Promise<string> {
  if (!supabase) throw new Error("DFM services are not configured.");
  validateTradeInput(input);
  const userId = await requireSignedInUser();

  const { data: membership, error: membershipError } = await supabase
    .from("dfm_drl_draft_memberships")
    .select("id")
    .eq("league_id", input.leagueId)
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (membershipError || !membership) {
    throw new Error("An active Draft league membership is required.");
  }

  const { data, error } = await supabase
    .from("dfm_drl_draft_trade_proposals")
    .insert({
      league_id: input.leagueId,
      season_id: input.seasonId,
      sender_membership_id: membership.id,
      recipient_membership_id: input.recipientMembershipId,
      offered_player_ids: [...input.offeredPlayerIds],
      requested_player_ids: [...input.requestedPlayerIds],
      expires_at: input.expiresAt,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error("The Draft trade proposal could not be submitted.");
  }
  return data.id as string;
}

async function runTradeAction(
  action: "dfm_drl_draft_accept_trade" | "dfm_drl_draft_decline_trade" | "dfm_drl_draft_cancel_trade",
  tradeId: string,
): Promise<{ tradeId: string; status: DraftTradeStatus }> {
  if (!supabase) throw new Error("DFM services are not configured.");
  if (!tradeId.trim()) throw new TypeError("A Draft trade ID is required.");
  await requireSignedInUser();
  const { data, error } = await supabase.rpc(action, { p_trade_id: tradeId });
  if (error || !data || typeof data !== "object") {
    throw new Error("The Draft trade action could not be completed.");
  }
  const result = data as Record<string, unknown>;
  if (typeof result.trade_id !== "string" || typeof result.status !== "string") {
    throw new Error("The Draft trade response was invalid.");
  }
  return { tradeId: result.trade_id, status: result.status as DraftTradeStatus };
}

export function acceptDraftTrade(tradeId: string) {
  return runTradeAction("dfm_drl_draft_accept_trade", tradeId);
}

export function declineDraftTrade(tradeId: string) {
  return runTradeAction("dfm_drl_draft_decline_trade", tradeId);
}

export function cancelDraftTrade(tradeId: string) {
  return runTradeAction("dfm_drl_draft_cancel_trade", tradeId);
}

export async function counterDraftTrade(input: {
  tradeId: string;
  offeredPlayerIds: readonly string[];
  requestedPlayerIds: readonly string[];
  expiresAt: string;
}): Promise<{ tradeId: string; counteredTradeId: string; status: "pending" }> {
  if (!supabase) throw new Error("DFM services are not configured.");
  if (!input.tradeId.trim() || !input.offeredPlayerIds.length || !input.requestedPlayerIds.length) {
    throw new TypeError("A trade and players on both sides are required.");
  }
  const ids = [...input.offeredPlayerIds, ...input.requestedPlayerIds];
  if (ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length) {
    throw new TypeError("Counter-offer player selections must be unique and non-empty.");
  }
  if (!Number.isFinite(Date.parse(input.expiresAt)) || Date.parse(input.expiresAt) <= Date.now()) {
    throw new TypeError("Counter-offer expiry must be a future date.");
  }
  await requireSignedInUser();
  const { data, error } = await supabase.rpc("dfm_drl_draft_counter_trade", {
    p_trade_id: input.tradeId,
    p_offered_player_ids: [...input.offeredPlayerIds],
    p_requested_player_ids: [...input.requestedPlayerIds],
    p_expires_at: input.expiresAt,
  });
  if (error || !data || typeof data !== "object") {
    throw new Error("The Draft counter-offer could not be submitted.");
  }
  const result = data as Record<string, unknown>;
  if (typeof result.trade_id !== "string" || typeof result.countered_trade_id !== "string") {
    throw new Error("The Draft counter-offer response was invalid.");
  }
  return { tradeId: result.trade_id, counteredTradeId: result.countered_trade_id, status: "pending" };
}

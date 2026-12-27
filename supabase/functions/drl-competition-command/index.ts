import { createClient } from "@supabase/supabase-js";
import { jsonResponse, preflightResponse } from "../_shared/http-response.ts";
import { validateDraftTradeCommand } from "../_shared/drl-draft-trade-command-validation.ts";

const allowedOrigin = Deno.env.get("DFM_ALLOWED_ORIGIN");
function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  return !origin || Boolean(allowedOrigin && origin === allowedOrigin);
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return preflightResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "method_not_allowed" });
  if (!originAllowed(request)) return jsonResponse(403, { error: "origin_not_allowed" });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return jsonResponse(401, { error: "authentication_required" });
  const accessToken = authorization.slice(7).trim();
  if (!accessToken || accessToken.length > 8192) return jsonResponse(401, { error: "authentication_required" });

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 8192) return jsonResponse(413, { error: "request_too_large" });
    body = JSON.parse(raw);
  } catch {
    return jsonResponse(400, { error: "invalid_json" });
  }
  const validation = validateDraftTradeCommand(body);
  if (!validation.valid) return jsonResponse(400, { error: "invalid_trade_command" });

  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !publishableKey) return jsonResponse(503, { error: "service_unavailable" });

  const client = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } }
  });
  const { data: authData, error: authError } = await client.auth.getUser(accessToken);
  if (authError || !authData.user || authData.user.is_anonymous) {
    return jsonResponse(401, { error: "authentication_required" });
  }

  const command = validation.command;
  if (command.action === "create") {
    const { data: membership, error: membershipError } = await client
      .from("dfm_drl_draft_memberships")
      .select("id")
      .eq("league_id", command.leagueId)
      .eq("user_id", authData.user.id)
      .eq("status", "active")
      .maybeSingle();
    if (membershipError || !membership) return jsonResponse(403, { error: "active_membership_required" });

    const { data, error } = await client.from("dfm_drl_draft_trade_proposals").insert({
      league_id: command.leagueId,
      season_id: command.seasonId,
      sender_membership_id: membership.id,
      recipient_membership_id: command.recipientMembershipId,
      offered_player_ids: command.offeredPlayerIds,
      requested_player_ids: command.requestedPlayerIds,
      expires_at: command.expiresAt
    }).select("id").single();
    if (error || !data?.id) return jsonResponse(400, { error: "trade_proposal_rejected" });
    return jsonResponse(200, { tradeId: data.id, status: "pending" });
  }

  const rpc = command.action === "accept" ? "dfm_drl_draft_accept_trade"
    : command.action === "decline" ? "dfm_drl_draft_decline_trade"
    : command.action === "cancel" ? "dfm_drl_draft_cancel_trade"
    : "dfm_drl_draft_counter_trade";
  const args = command.action === "counter"
    ? { p_trade_id: command.tradeId, p_offered_player_ids: command.offeredPlayerIds,
        p_requested_player_ids: command.requestedPlayerIds, p_expires_at: command.expiresAt }
    : { p_trade_id: command.tradeId };
  const { data, error } = await client.rpc(rpc, args);
  if (error || !data || typeof data !== "object") return jsonResponse(400, { error: "trade_command_rejected" });
  const result = data as Record<string, unknown>;
  if (typeof result.trade_id !== "string" || typeof result.status !== "string") {
    return jsonResponse(502, { error: "invalid_trade_response" });
  }
  return jsonResponse(200, {
    tradeId: result.trade_id,
    status: result.status,
    ...(typeof result.countered_trade_id === "string" ? { counteredTradeId: result.countered_trade_id } : {})
  });
});

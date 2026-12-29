import { createClient } from "@supabase/supabase-js";
import { jsonResponse, preflightResponse } from "../_shared/http-response.ts";
import { validateFranchisePatch } from "../_shared/franchise-validation.mjs";

type FranchisePatch = {
  primary_name: string;
  secondary_name: string;
  abbreviation: string;
  primary_colour: string;
  secondary_colour: string;
  tertiary_colour?: string;
  accent_colour?: string;
};

const allowedOrigin = Deno.env.get("DFM_ALLOWED_ORIGIN");

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return Boolean(allowedOrigin && origin === allowedOrigin);
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return preflightResponse();
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "method_not_allowed" });
  }
  if (!isAllowedOrigin(request)) {
    return jsonResponse(403, { error: "origin_not_allowed" });
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return jsonResponse(401, { error: "authentication_required" });
  }

  const accessToken = authorization.slice("Bearer ".length).trim();
  if (!accessToken || accessToken.length > 8192) {
    return jsonResponse(401, { error: "authentication_required" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) {
    return jsonResponse(503, { error: "service_unavailable" });
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 4096) {
      return jsonResponse(413, { error: "request_too_large" });
    }
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: "invalid_json" });
  }

  const validation = validateFranchisePatch(body);
  if (!validation.valid) {
    return jsonResponse(400, { error: validation.issue });
  }

  const client = createClient(supabaseUrl, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  });

  const { data: userResult, error: userError } = await client.auth.getUser(accessToken);
  if (userError || !userResult.user || userResult.user.is_anonymous) {
    return jsonResponse(401, { error: "authentication_required" });
  }

  const { data: logoSelection, error: logoSelectionError } = await client
    .from("dfm_franchise_logo_generations")
    .select("id")
    .eq("user_id", userResult.user.id)
    .eq("status", "selected")
    .not("selected_concept_id", "is", null)
    .limit(1);

  if (logoSelectionError || !logoSelection?.length) {
    return jsonResponse(409, { error: "franchise_logo_selection_required" });
  }

  const { data, error } = await client.rpc("dfm_save_franchise", {
    p_patch: validation.value as FranchisePatch
  });

  if (error || !data || typeof data !== "object") {
    // Database error details are intentionally not returned to the caller.
    return jsonResponse(400, { error: "franchise_request_rejected" });
  }

  const record = Array.isArray(data) ? data[0] : data;
  if (!record || typeof record !== "object") {
    return jsonResponse(500, { error: "franchise_response_unavailable" });
  }

  const row = record as Record<string, unknown>;
  return jsonResponse(200, {
    franchise: {
      primaryName: row.primary_name,
      secondaryName: row.secondary_name,
      abbreviation: row.abbreviation,
      primaryColour: row.primary_colour,
      secondaryColour: row.secondary_colour,
      tertiaryColour: row.tertiary_colour ?? null,
      accentColour: row.accent_colour ?? null,
      launched: row.launched_at !== null && row.launched_at !== undefined
    }
  });
});

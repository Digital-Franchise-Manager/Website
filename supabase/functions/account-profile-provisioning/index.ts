import { createClient } from "@supabase/supabase-js";
import { jsonResponse, preflightResponse } from "../_shared/http-response.ts";
import { validateAccountProfile } from "../_shared/account-profile-validation.mjs";

const allowedOrigin = Deno.env.get("DFM_ALLOWED_ORIGIN");

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return Boolean(allowedOrigin && origin === allowedOrigin);
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return preflightResponse();
  if (request.method !== "POST") return jsonResponse(405, { error: "method_not_allowed" });
  if (!isAllowedOrigin(request)) return jsonResponse(403, { error: "origin_not_allowed" });

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return jsonResponse(401, { error: "authentication_required" });
  const accessToken = authorization.slice("Bearer ".length).trim();
  if (!accessToken || accessToken.length > 8192) return jsonResponse(401, { error: "authentication_required" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) return jsonResponse(503, { error: "service_unavailable" });

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 2048) return jsonResponse(413, { error: "request_too_large" });
    body = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: "invalid_json" });
  }

  const validation = validateAccountProfile(body);
  if (!validation.valid) return jsonResponse(400, { error: validation.issue });

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: "Bearer " + accessToken } }
  });

  const { data: userResult, error: userError } = await userClient.auth.getUser(accessToken);
  const user = userResult?.user;
  if (userError || !user || user.is_anonymous) return jsonResponse(401, { error: "authentication_required" });
  if (!user.email_confirmed_at) return jsonResponse(403, { error: "email_confirmation_required" });

  try {
    const [assuranceResult, factorsResult] = await Promise.all([
      userClient.auth.mfa.getAuthenticatorAssuranceLevel(),
      userClient.auth.mfa.listFactors()
    ]);
    if (assuranceResult.error || factorsResult.error) return jsonResponse(503, { error: "security_check_unavailable" });

    const hasVerifiedFactor = (factorsResult.data?.all ?? []).some((factor) => factor.status === "verified");
    if (hasVerifiedFactor && assuranceResult.data?.currentLevel !== "aal2") {
      return jsonResponse(403, { error: "additional_verification_required" });
    }
  } catch {
    return jsonResponse(503, { error: "security_check_unavailable" });
  }

  // The service-role key is server-only and is never accepted from or returned to the browser.
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });

  const profile = {
    user_id: user.id,
    first_name: validation.value.first_name,
    last_name: validation.value.last_name,
    postcode: validation.value.postcode
  };

  const { error: insertError } = await adminClient.from("dfm_account_profiles").insert(profile);
  if (insertError) {
    // Idempotent retry: never overwrite an existing profile through this route.
    const { data: existing, error: lookupError } = await adminClient
      .from("dfm_account_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (lookupError || !existing) return jsonResponse(409, { error: "profile_provisioning_rejected" });
    return jsonResponse(200, { profile: { status: "already_exists" } });
  }

  return jsonResponse(201, { profile: { status: "created" } });
});

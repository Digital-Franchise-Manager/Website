import { createClient } from "@supabase/supabase-js";
import { jsonResponse, preflightResponse } from "../_shared/http-response.ts";
import { validateAccountProfile } from "../_shared/account-profile-validation.mjs";

const allowedOrigin = Deno.env.get("DFM_ALLOWED_ORIGIN");

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return Boolean(allowedOrigin && origin === allowedOrigin);
}

function getDefaultKey(environmentName: string): string | null {
  const raw = Deno.env.get(environmentName);
  if (!raw) return null;
  try {
    const keys = JSON.parse(raw) as Record<string, unknown>;
    const value = keys.default;
    return typeof value === "string" && value.length > 0 ? value : null;
  } catch {
    return null;
  }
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
  const publishableKey = getDefaultKey("SUPABASE_PUBLISHABLE_KEYS");
  const secretKey = getDefaultKey("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !publishableKey || !secretKey) return jsonResponse(503, { error: "service_unavailable" });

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

  const userClient = createClient(supabaseUrl, publishableKey, {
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

  // The secret key is sent only as an apikey header from this server-side function.
  const profile = {
    user_id: user.id,
    first_name: validation.value.first_name,
    last_name: validation.value.last_name,
    postcode: validation.value.postcode,
    date_of_birth: validation.value.date_of_birth
  };
  const restUrl = new URL("/rest/v1/dfm_account_profiles", supabaseUrl);

  let insertResponse: Response;
  try {
    insertResponse = await fetch(restUrl, {
      method: "POST",
      headers: {
        apikey: secretKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(profile)
    });
  } catch {
    return jsonResponse(503, { error: "profile_service_unavailable" });
  }

  if (insertResponse.ok) return jsonResponse(201, { profile: { status: "created" } });

  // Idempotent retry: never overwrite an existing profile through this route.
  const lookupUrl = new URL("/rest/v1/dfm_account_profiles", supabaseUrl);
  lookupUrl.searchParams.set("select", "user_id");
  lookupUrl.searchParams.set("user_id", "eq." + user.id);
  lookupUrl.searchParams.set("limit", "1");

  try {
    const lookupResponse = await fetch(lookupUrl, {
      method: "GET",
      headers: { apikey: secretKey, Accept: "application/json" }
    });
    if (!lookupResponse.ok) return jsonResponse(409, { error: "profile_provisioning_rejected" });
    const existing = await lookupResponse.json();
    if (!Array.isArray(existing) || existing.length === 0) {
      return jsonResponse(409, { error: "profile_provisioning_rejected" });
    }
    return jsonResponse(200, { profile: { status: "already_exists" } });
  } catch {
    return jsonResponse(503, { error: "profile_service_unavailable" });
  }
});

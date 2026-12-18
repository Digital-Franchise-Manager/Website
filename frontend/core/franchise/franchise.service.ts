import type { FranchiseIdentityInput, FranchiseIdentityRecord } from "./franchise.types";

type SupabasePublicConfig = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
};

function getPublicConfig(): { url: string; anonKey: string } {
  const env = (import.meta as ImportMeta & { env?: SupabasePublicConfig }).env;
  const url = env?.VITE_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey || !/^https:\/\//i.test(url)) {
    throw new Error("Franchise services are not configured.");
  }

  return { url, anonKey };
}

/**
 * Creates or updates the authenticated user's franchise identity.
 * The access token must come from the active Supabase Auth session.
 * This function never accepts or sends a client-supplied owner ID.
 */
export async function createFranchise(
  input: FranchiseIdentityInput,
  accessToken: string
): Promise<FranchiseIdentityRecord> {
  if (!accessToken || accessToken.length > 8192) {
    throw new Error("Sign in is required to create a franchise.");
  }

  const { url, anonKey } = getPublicConfig();
  const response = await fetch(`${url}/functions/v1/franchise-onboarding`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "apikey": anonKey,
      "Content-Type": "application/json"
    },
    cache: "no-store",
    body: JSON.stringify({
      primary_name: input.primaryName,
      secondary_name: input.secondaryName,
      abbreviation: input.abbreviation,
      primary_colour: input.primaryColour,
      secondary_colour: input.secondaryColour,
      ...(input.tertiaryColour ? { tertiary_colour: input.tertiaryColour } : {}),
      ...(input.accentColour ? { accent_colour: input.accentColour } : {})
    })
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok || !payload || typeof payload !== "object" || !("franchise" in payload)) {
    throw new Error("The franchise request could not be completed. Check your sign-in and details.");
  }

  const franchise = (payload as { franchise: unknown }).franchise;
  if (!franchise || typeof franchise !== "object") {
    throw new Error("The franchise service returned an invalid response.");
  }

  return franchise as FranchiseIdentityRecord;
}

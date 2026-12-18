import { supabase } from "../identity/supabase.client";
import type { FranchiseIdentityInput, FranchiseIdentityRecord } from "./franchise.types";

/**
 * Calls the trusted franchise Edge Function using the authenticated session
 * managed by the shared Supabase client. No token or owner ID is accepted from
 * component state, and no privileged key is used in the browser.
 */
export async function createFranchise(
  input: FranchiseIdentityInput
): Promise<FranchiseIdentityRecord> {
  if (!supabase) {
    throw new Error("Franchise services are not configured.");
  }

  const { data, error } = await supabase.functions.invoke("franchise-onboarding", {
    body: {
      primary_name: input.primaryName,
      secondary_name: input.secondaryName,
      abbreviation: input.abbreviation,
      primary_colour: input.primaryColour,
      secondary_colour: input.secondaryColour,
      ...(input.tertiaryColour ? { tertiary_colour: input.tertiaryColour } : {}),
      ...(input.accentColour ? { accent_colour: input.accentColour } : {})
    }
  });

  if (error || !data || typeof data !== "object" || !("franchise" in data)) {
    throw new Error("The franchise request could not be completed. Check your sign-in and details.");
  }

  const franchise = (data as { franchise: unknown }).franchise;
  if (!franchise || typeof franchise !== "object") {
    throw new Error("The franchise service returned an invalid response.");
  }

  return franchise as FranchiseIdentityRecord;
}

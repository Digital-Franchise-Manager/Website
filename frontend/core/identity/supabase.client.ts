import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type PublicSupabaseEnvironment = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
};

function readPublicEnvironment(): { url: string; publishableKey: string } | null {
  const env = (import.meta as ImportMeta & { env?: PublicSupabaseEnvironment }).env;
  const url = env?.VITE_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const publishableKey = env?.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey || !/^https:\/\//i.test(url)) return null;
  return { url, publishableKey };
}

const publicEnvironment = readPublicEnvironment();

/**
 * Browser-only Supabase client. The publishable key is public client
 * configuration; never place a service-role or secret key in VITE_ variables.
 * Supabase Auth persists and refreshes the browser session automatically.
 */
export const supabase: SupabaseClient | null = publicEnvironment
  ? createClient(publicEnvironment.url, publicEnvironment.publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    })
  : null;

export const authConfigurationError = supabase
  ? null
  : "DFM authentication is not configured. Add the public Supabase URL and publishable key to the environment.";

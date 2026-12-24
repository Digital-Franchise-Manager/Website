import type { Session } from "@supabase/supabase-js";
import type { DrlPlayerCatalogue } from "./player-pool.types";

export async function loadDrlPlayerCatalogue(session: Session, signal?: AbortSignal): Promise<DrlPlayerCatalogue> {
  const response = await fetch("/resources/players", {
    method: "GET",
    headers: { authorization: `Bearer ${session.access_token}`, accept: "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    signal
  });
  if (response.status === 401) throw new Error("Your session has expired. Sign in again to load the player pool.");
  if (!response.ok) throw new Error("The player pool could not be loaded. Please try again.");
  const payload = await response.json() as DrlPlayerCatalogue;
  if (!Array.isArray(payload.players) || payload.source !== "JARVIS") throw new Error("The player catalogue response was invalid.");
  return payload;
}

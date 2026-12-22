import { supabase } from "../identity/supabase.client";
import type { CoachesMessage, MessageActionStatus } from "./coaches-lounge.types";

export async function loadCoachesMessages(userId: string): Promise<CoachesMessage[]> {
  if (!supabase) throw new Error("DFM messaging is not configured.");
  const { data, error } = await supabase
    .from("dfm_coaches_lounge_messages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error("The Coaches Lounge inbox could not be loaded.");
  return (data ?? []) as CoachesMessage[];
}

export async function updateMessage(
  userId: string,
  messageId: string,
  changes: { read_at?: string | null; archived_at?: string | null; action_status?: MessageActionStatus }
): Promise<void> {
  if (!supabase) throw new Error("DFM messaging is not configured.");
  const { error } = await supabase
    .from("dfm_coaches_lounge_messages")
    .update(changes)
    .eq("id", messageId)
    .eq("user_id", userId);
  if (error) throw new Error("That message could not be updated. Please try again.");
}

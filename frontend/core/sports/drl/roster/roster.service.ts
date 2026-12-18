import { DRL_POSITIONS, STARTER_REQUIREMENTS, type RosterEntry, type RosterValidation } from "./roster.types";

/** Client-side completeness checks only. Trusted eligibility, salary and ownership checks remain server responsibilities. */
export function validateRosterDraft(entries: readonly RosterEntry[], mode: "classic" | "draft"): RosterValidation {
  const errors: string[] = [];
  const expectedCount = mode === "classic" ? 21 : 17;
  if (entries.length !== expectedCount) errors.push(`Expected ${expectedCount} roster slots.`);
  const populated = entries.filter((entry) => entry.playerId.trim().length > 0);
  const ids = populated.map((entry) => entry.playerId.trim());
  if (new Set(ids).size !== ids.length) errors.push("A player can only occupy one roster slot.");
  if (populated.length !== expectedCount) errors.push(`Assign a player to every slot (${populated.length}/${expectedCount}).`);
  for (const entry of populated) {
    if (!entry.position || !DRL_POSITIONS.includes(entry.position)) errors.push(`Select a valid position for ${entry.playerId.trim()}.`);
  }
  const starters = populated.filter((entry) => entry.slot === "STARTER");
  const counts = Object.fromEntries(DRL_POSITIONS.map((position) => [position, starters.filter((entry) => entry.position === position).length])) as Record<(typeof DRL_POSITIONS)[number], number>;
  for (const [position, required] of Object.entries(STARTER_REQUIREMENTS)) {
    if (counts[position as keyof typeof counts] !== required) errors.push(`Starting ${position} requires exactly ${required} player(s).`);
  }
  if (mode === "classic" && entries.filter((entry) => entry.slot === "EMG").length !== 4) errors.push("Classic requires four separate emergency slots.");
  if (mode === "draft" && entries.some((entry) => entry.slot === "EMG")) errors.push("Draft does not have separate EMG slots; select emergencies from the four INT players.");
  return { valid: errors.length === 0, errors: [...new Set(errors)], playerCount: populated.length };
}

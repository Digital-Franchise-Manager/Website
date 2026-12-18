export const DRL_POSITIONS = ["HOK", "MID", "EDG", "HLF", "CTR", "WFB"] as const;
export type DrlPosition = typeof DRL_POSITIONS[number];
export type StarterSlot = { readonly id: string; readonly slot: "STARTER"; playerId: string; position: DrlPosition | ""; };
export type InterchangeSlot = { readonly id: string; readonly slot: "INT"; playerId: string; position: DrlPosition | ""; emergencySelected?: boolean; };
export type EmergencySlot = { readonly id: string; readonly slot: "EMG"; playerId: string; position: DrlPosition | ""; };
export type RosterEntry = StarterSlot | InterchangeSlot | EmergencySlot;
export type RosterValidation = { readonly valid: boolean; readonly errors: readonly string[]; readonly playerCount: number; };
export const STARTER_REQUIREMENTS: Readonly<Record<DrlPosition, number>> = Object.freeze({ HOK: 1, MID: 3, EDG: 2, HLF: 2, CTR: 2, WFB: 3 });
export function createRosterSlots(includeClassicEmergencies: boolean): RosterEntry[] {
  const starters = Object.entries(STARTER_REQUIREMENTS).flatMap(([position, count]) => Array.from({ length: count }, (_, index) => ({ id: `starter-${position}-${index + 1}`, slot: "STARTER" as const, playerId: "", position: position as DrlPosition })));
  const interchange = Array.from({ length: 4 }, (_, index) => ({ id: `int-${index + 1}`, slot: "INT" as const, playerId: "", position: "" as const | DrlPosition, ...(includeClassicEmergencies ? {} : { emergencySelected: false }) }));
  const emergencies = includeClassicEmergencies ? Array.from({ length: 4 }, (_, index) => ({ id: `emg-${index + 1}`, slot: "EMG" as const, playerId: "", position: "" as const | DrlPosition })) : [];
  return [...starters, ...interchange, ...emergencies];
}

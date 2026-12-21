export type DrlRecruitmentRole = "SCOUT" | "MANAGER" | "OFFICER";
export type DrlRecruitmentMode = "CLASSIC" | "DRAFT";
export type RecruitmentProspectStatus = "IDENTIFIED" | "SHORTLISTED" | "REFERRED" | "CLOSED";
export interface RecruitmentRoleState { franchiseRank: number; role: DrlRecruitmentRole; }
export interface RecruitmentProspect { id: string; playerId: string; playerName: string; mode: DrlRecruitmentMode; status: RecruitmentProspectStatus; notes: string; createdAt: string; }
export const RECRUITMENT_ROLE_REQUIREMENTS: Readonly<Record<DrlRecruitmentRole, number>> = Object.freeze({ SCOUT: 1, MANAGER: 3, OFFICER: 5 });
export const RECRUITMENT_ROLE_ORDER: readonly DrlRecruitmentRole[] = Object.freeze(["SCOUT", "MANAGER", "OFFICER"]);
export function roleForRank(rank: number): DrlRecruitmentRole | null {
  if (!Number.isInteger(rank) || rank < 1) return null;
  if (rank >= 5) return "OFFICER";
  if (rank >= 3) return "MANAGER";
  return "SCOUT";
}
export function canUpgradeRecruitmentRole(state: RecruitmentRoleState): boolean {
  const index = RECRUITMENT_ROLE_ORDER.indexOf(state.role);
  if (index < 0 || index === RECRUITMENT_ROLE_ORDER.length - 1) return false;
  return state.franchiseRank >= RECRUITMENT_ROLE_REQUIREMENTS[RECRUITMENT_ROLE_ORDER[index + 1]];
}
export function upgradeRecruitmentRole(state: RecruitmentRoleState): RecruitmentRoleState {
  const index = RECRUITMENT_ROLE_ORDER.indexOf(state.role);
  if (index < 0 || index === RECRUITMENT_ROLE_ORDER.length - 1) throw new Error("No further Recruitment role upgrade is available.");
  const nextRole = RECRUITMENT_ROLE_ORDER[index + 1];
  const requiredRank = RECRUITMENT_ROLE_REQUIREMENTS[nextRole];
  if (!Number.isInteger(state.franchiseRank) || state.franchiseRank < requiredRank) throw new Error(`Recruitment ${nextRole.toLowerCase()} requires Franchise Rank ${requiredRank}.`);
  return { ...state, role: nextRole };
}
export function canPerformRecruitmentAction(role: DrlRecruitmentRole, action: "IDENTIFY" | "SHORTLIST" | "REFER"): boolean {
  if (action === "IDENTIFY") return true;
  if (action === "SHORTLIST") return role === "MANAGER" || role === "OFFICER";
  return role === "OFFICER";
}
export function createRecruitmentProspect(input: Omit<RecruitmentProspect, "status">): RecruitmentProspect {
  const playerId = input.playerId.trim(), playerName = input.playerName.trim();
  if (!playerId || playerId.length > 80) throw new Error("A valid player identifier is required.");
  if (!playerName || playerName.length > 120) throw new Error("A player name between 1 and 120 characters is required.");
  if (input.notes.length > 1000) throw new Error("Recruitment notes cannot exceed 1,000 characters.");
  if (input.mode !== "CLASSIC" && input.mode !== "DRAFT") throw new Error("A valid DRL competition mode is required.");
  return { ...input, playerId, playerName, notes: input.notes.trim(), status: "IDENTIFIED" };
}
export function transitionRecruitmentProspect(prospect: RecruitmentProspect, nextStatus: RecruitmentProspectStatus, role: DrlRecruitmentRole): RecruitmentProspect {
  const allowed: Record<RecruitmentProspectStatus, RecruitmentProspectStatus[]> = {
    IDENTIFIED: ["SHORTLISTED", "CLOSED"], SHORTLISTED: ["REFERRED", "CLOSED"], REFERRED: ["CLOSED"], CLOSED: [],
  };
  if (!allowed[prospect.status].includes(nextStatus)) throw new Error("Invalid recruitment prospect status transition.");
  if (nextStatus === "SHORTLISTED" && !canPerformRecruitmentAction(role, "SHORTLIST")) throw new Error("Recruitment Manager or Officer permission is required to shortlist prospects.");
  if (nextStatus === "REFERRED" && !canPerformRecruitmentAction(role, "REFER")) throw new Error("Recruitment Officer permission is required to refer prospects.");
  return { ...prospect, status: nextStatus };
}

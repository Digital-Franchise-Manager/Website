export type DrlRecruitmentRole = "SCOUT" | "MANAGER" | "OFFICER";
export type DrlRecruitmentMode = "CLASSIC" | "DRAFT";
export type RecruitmentProspectStatus = "IDENTIFIED" | "SHORTLISTED" | "REFERRED" | "CLOSED";
export interface DrlRecruitmentRoleSummary { franchiseId: string; franchiseRank: number; role: DrlRecruitmentRole; updatedAt: string; }
export interface DrlRecruitmentProspect {
  id: string; franchiseId: string; playerId: string; playerName: string;
  mode: DrlRecruitmentMode; status: RecruitmentProspectStatus; notes: string; createdAt: string;
}

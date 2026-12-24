import type { LeagueRecord, LeagueMember } from "./leagues.types.js";

export function validateClassicLeague(league: LeagueRecord, members: readonly LeagueMember[]) {
  if (
    league.mode !== "classic" ||
    members.some(member => member.leagueId !== league.leagueId) ||
    members.filter(member => member.role === "owner" && member.status === "active").length !== 1
  ) throw new Error("Invalid Classic league membership");

  const activeUsers = members.filter(member => member.status === "active").map(member => member.userId);
  const activeFranchises = members.filter(member => member.status === "active").map(member => member.franchiseId);
  if (new Set(activeUsers).size !== activeUsers.length || new Set(activeFranchises).size !== activeFranchises.length) {
    throw new Error("Duplicate active Classic league membership");
  }
}

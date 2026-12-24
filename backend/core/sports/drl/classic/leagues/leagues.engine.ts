import type { LeagueRecord, LeagueMember, LeagueInvitation } from "./leagues.types.js";

export function createClassicLeague(league: LeagueRecord, owner: LeagueMember) {
  if (
    league.mode !== "classic" || !league.leagueId.trim() || !league.name.trim() ||
    !league.configId.trim() || !league.configVersion.trim() || !league.createdBy.trim() ||
    owner.leagueId !== league.leagueId || owner.userId !== league.createdBy ||
    owner.franchiseId !== owner.userId || owner.role !== "owner" || owner.status !== "active" ||
    !owner.userId.trim()
  ) throw new TypeError("Invalid Classic league");

  return Object.freeze({
    league: Object.freeze({ ...league }),
    members: Object.freeze([Object.freeze({ ...owner })])
  });
}

export function addClassicMember(members: readonly LeagueMember[], member: LeagueMember) {
  if (
    !member.leagueId.trim() || !member.userId.trim() || !member.franchiseId.trim() ||
    member.userId !== member.franchiseId || member.status !== "active" ||
    member.role !== "member" ||
    members.some(existing => existing.leagueId === member.leagueId && existing.status !== "removed" &&
      (existing.userId === member.userId || existing.franchiseId === member.franchiseId))
  ) throw new Error("Duplicate or invalid membership");

  return Object.freeze([...members.map(item => Object.freeze({ ...item })), Object.freeze({ ...member })]);
}

export function changeClassicMemberRole(
  members: readonly LeagueMember[], leagueId: string, actorId: string, targetId: string, role: LeagueMember["role"]
) {
  const actor = members.find(item => item.leagueId === leagueId && item.userId === actorId && item.status === "active");
  const target = members.find(item => item.leagueId === leagueId && item.userId === targetId && item.status === "active");
  if (!actor || actor.role !== "owner" || !target || target.role === "owner" || role === "owner") {
    throw new Error("Only the active owner can change non-owner roles");
  }
  return Object.freeze(members.map(item => item === target ? Object.freeze({ ...item, role }) : Object.freeze({ ...item })));
}

export function createClassicInvitation(invitation: LeagueInvitation, actor: LeagueMember, now: number): LeagueInvitation {
  if (
    actor.leagueId !== invitation.leagueId || actor.status !== "active" ||
    !["owner", "commissioner", "admin"].includes(actor.role) ||
    !invitation.invitationId.trim() || !Number.isFinite(now) ||
    !Number.isFinite(Date.parse(invitation.expiresAt)) || Date.parse(invitation.expiresAt) <= now ||
    Boolean(invitation.invitedUserId) === Boolean(invitation.invitedEmailHash)
  ) throw new Error("Invitation not authorised or invalid");

  return Object.freeze({ ...invitation, createdBy: actor.userId, status: "pending" });
}

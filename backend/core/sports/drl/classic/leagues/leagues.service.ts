import { addClassicMember, createClassicInvitation, createClassicLeague, changeClassicMemberRole } from "./leagues.engine.js";
import type { LeagueRecord, LeagueMember, LeagueInvitation } from "./leagues.types.js";
import { ClassicLeagueRepository } from "./leagues.repository.js";

export class ClassicLeagueService {
  constructor(private readonly repository: ClassicLeagueRepository) {}

  async create(league: LeagueRecord, owner: LeagueMember): Promise<void> {
    const validated = createClassicLeague(league, owner);
    await this.repository.createLeague(validated.league, validated.members[0]);
  }

  async addMember(leagueId: string, member: LeagueMember): Promise<void> {
    const current = await this.repository.listMembers(leagueId);
    const next = addClassicMember(current, { ...member, leagueId });
    await this.repository.addMember(next[next.length - 1]);
  }

  async changeRole(leagueId: string, actorId: string, targetId: string, role: LeagueMember["role"]): Promise<void> {
    const members = await this.repository.listMembers(leagueId);
    changeClassicMemberRole(members, leagueId, actorId, targetId, role);
    await this.repository.updateMember(leagueId, targetId, { role });
  }

  async invite(invitation: LeagueInvitation, actorId: string, now = Date.now()): Promise<void> {
    const members = await this.repository.listMembers(invitation.leagueId);
    const actor = members.find(member => member.userId === actorId);
    if (!actor) throw new Error("Invitation not authorised");
    await this.repository.createInvitation(createClassicInvitation(invitation, actor, now));
  }

  async hasActiveMembership(leagueId: string, userId: string): Promise<boolean> {
    const members = await this.repository.listMembers(leagueId);
    return members.some(member => member.userId === userId && member.status === "active");
  }
}

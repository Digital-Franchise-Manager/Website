import {
  addClassicMember,
  createClassicInvitation,
  createClassicLeague,
  changeClassicMemberRole
} from "./leagues.engine.js";
import type { LeagueRecord, LeagueMember, LeagueInvitation } from "./leagues.types.js";
import { ClassicLeagueRepository } from "./leagues.repository.js";

export class ClassicLeagueService {
  constructor(private readonly repository: ClassicLeagueRepository) {}

  async create(league: LeagueRecord, owner: LeagueMember): Promise<string> {
    const actorId = await this.repository.getCurrentUserId();
    if (owner.userId !== actorId || owner.franchiseId !== actorId || league.createdBy !== actorId) {
      throw new Error("The authenticated user must own the initial Classic franchise");
    }
    const validated = createClassicLeague(league, owner);
    return this.repository.createLeague(validated.league);
  }

  async addMember(leagueId: string, member: LeagueMember): Promise<void> {
    const actorId = await this.repository.getCurrentUserId();
    if (member.userId !== member.franchiseId) {
      throw new Error("A Classic membership must reference the user's own franchise");
    }
    const current = await this.repository.listMembers(leagueId);
    const next = addClassicMember(current, { ...member, leagueId });
    await this.repository.addMember(next[next.length - 1]);
    void actorId;
  }

  async changeRole(leagueId: string, targetId: string, role: LeagueMember["role"]): Promise<void> {
    const actorId = await this.repository.getCurrentUserId();
    const members = await this.repository.listMembers(leagueId);
    changeClassicMemberRole(members, leagueId, actorId, targetId, role);
    await this.repository.updateMemberRole(leagueId, targetId, role);
  }

  async invite(invitation: LeagueInvitation): Promise<void> {
    const actorId = await this.repository.getCurrentUserId();
    const members = await this.repository.listMembers(invitation.leagueId);
    const actor = members.find(member => member.userId === actorId);
    if (!actor) throw new Error("Invitation not authorised");
    await this.repository.createInvitation(createClassicInvitation(invitation, actor, Date.now()));
  }

  async hasActiveMembership(leagueId: string): Promise<boolean> {
    const actorId = await this.repository.getCurrentUserId();
    const members = await this.repository.listMembers(leagueId);
    return members.some(member => member.userId === actorId && member.status === "active");
  }
}

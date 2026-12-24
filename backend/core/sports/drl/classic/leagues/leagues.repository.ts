import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeagueRecord, LeagueMember, LeagueInvitation } from "./leagues.types.js";

type Row = Record<string, unknown>;
const leagueTable = "dfm_drl_classic_leagues";
const memberTable = "dfm_drl_classic_memberships";
const invitationTable = "dfm_drl_classic_invitations";

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`Invalid ${field} returned by persistence`);
  return value;
}

export class ClassicLeagueRepository {
  constructor(private readonly client: SupabaseClient) {}

  async getLeague(leagueId: string): Promise<LeagueRecord | null> {
    const { data, error } = await this.client.from(leagueTable).select("*").eq("id", leagueId).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as Row;
    return {
      leagueId: requiredString(row.id, "league id"),
      mode: "classic",
      name: requiredString(row.name, "league name"),
      privacy: row.privacy === "public" ? "public" : "private",
      status: requiredString(row.status, "league status") as LeagueRecord["status"],
      configId: requiredString(row.config_id, "config id"),
      configVersion: requiredString(row.config_version, "config version"),
      createdBy: requiredString(row.created_by, "creator id")
    };
  }

  async listMembers(leagueId: string): Promise<readonly LeagueMember[]> {
    const { data, error } = await this.client.from(memberTable).select("*").eq("league_id", leagueId);
    if (error) throw error;
    return (data ?? []).map((item: Row) => ({
      leagueId: requiredString(item.league_id, "membership league id"),
      userId: requiredString(item.user_id, "membership user id"),
      franchiseId: requiredString(item.franchise_id, "membership franchise id"),
      role: requiredString(item.membership_role, "membership role") as LeagueMember["role"],
      status: requiredString(item.status, "membership status") as LeagueMember["status"],
      ...(typeof item.joined_at === "string" ? { joinedAt: item.joined_at } : {})
    }));
  }

  async createLeague(league: LeagueRecord, owner: LeagueMember): Promise<void> {
    if (league.mode !== "classic" || owner.role !== "owner" || owner.status !== "active") {
      throw new TypeError("A Classic league must be created with its active owner");
    }
    const { data, error } = await this.client.from(leagueTable).insert({
      name: league.name,
      privacy: league.privacy,
      status: league.status,
      config_id: league.configId,
      config_version: league.configVersion,
      created_by: league.createdBy
    }).select("id").single();
    if (error) throw error;
    const leagueId = requiredString((data as Row).id, "created league id");
    const { error: memberError } = await this.client.from(memberTable).insert({
      league_id: leagueId,
      user_id: owner.userId,
      franchise_id: owner.franchiseId,
      membership_role: "owner",
      status: "active",
      joined_at: owner.joinedAt ?? new Date().toISOString()
    });
    if (memberError) throw memberError;
  }

  async addMember(member: LeagueMember): Promise<void> {
    const { error } = await this.client.from(memberTable).insert({
      league_id: member.leagueId,
      user_id: member.userId,
      franchise_id: member.franchiseId,
      membership_role: member.role,
      status: member.status,
      joined_at: member.status === "active" ? member.joinedAt ?? new Date().toISOString() : null
    });
    if (error) throw error;
  }

  async updateMember(leagueId: string, userId: string, changes: Partial<Pick<LeagueMember, "role" | "status" | "joinedAt">>): Promise<void> {
    const update: Row = {};
    if (changes.role !== undefined) update.membership_role = changes.role;
    if (changes.status !== undefined) update.status = changes.status;
    if (changes.joinedAt !== undefined) update.joined_at = changes.joinedAt;
    if (changes.status === "active" && changes.joinedAt === undefined) update.joined_at = new Date().toISOString();
    const { error } = await this.client.from(memberTable).update(update).eq("league_id", leagueId).eq("user_id", userId);
    if (error) throw error;
  }

  async createInvitation(invitation: LeagueInvitation): Promise<void> {
    const { error } = await this.client.from(invitationTable).insert({
      id: invitation.invitationId,
      league_id: invitation.leagueId,
      invited_user_id: invitation.invitedUserId ?? null,
      invited_email_hash: invitation.invitedEmailHash ?? null,
      created_by: invitation.createdBy,
      expires_at: invitation.expiresAt,
      status: invitation.status
    });
    if (error) throw error;
  }
}

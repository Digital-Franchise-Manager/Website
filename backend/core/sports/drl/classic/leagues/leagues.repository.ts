import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeagueRecord, LeagueMember, LeagueInvitation } from "./leagues.types.js";

type Row = Record<string, unknown>;
const leagueTable = "dfm_drl_classic_leagues";
const memberTable = "dfm_drl_classic_memberships";
const invitationTable = "dfm_drl_classic_invitations";

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`Invalid ${field} returned by persistence`);
  }
  return value;
}

export class ClassicLeagueRepository {
  constructor(private readonly client: SupabaseClient) {}

  async getCurrentUserId(): Promise<string> {
    const { data, error } = await this.client.auth.getUser();
    if (error) throw error;
    const userId = data.user?.id;
    if (!userId) throw new Error("An authenticated user is required");
    return userId;
  }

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

  async createLeague(league: LeagueRecord): Promise<string> {
    if (league.mode !== "classic") throw new TypeError("Only Classic leagues can be persisted here");
    const { data, error } = await this.client.rpc("dfm_create_classic_league_with_owner", {
      league_name: league.name,
      league_privacy: league.privacy,
      league_status: league.status,
      league_config_id: league.configId,
      league_config_version: league.configVersion
    });
    if (error) throw error;
    return requiredString(data, "created league id");
  }

  async addMember(member: LeagueMember): Promise<void> {
    const { error } = await this.client.rpc("dfm_add_classic_member", {
      target_league_id: member.leagueId,
      target_user_id: member.userId,
      target_franchise_id: member.franchiseId
    });
    if (error) throw error;
  }

  async updateMemberRole(leagueId: string, userId: string, role: LeagueMember["role"]): Promise<void> {
    const { error } = await this.client.rpc("dfm_change_classic_member_role", {
      target_league_id: leagueId,
      target_user_id: userId,
      new_role: role
    });
    if (error) throw error;
  }

  async createInvitation(invitation: LeagueInvitation): Promise<void> {
    const { error } = await this.client.rpc("dfm_create_classic_invitation", {
      invitation_id: invitation.invitationId,
      target_league_id: invitation.leagueId,
      target_user_id: invitation.invitedUserId ?? null,
      target_email_hash: invitation.invitedEmailHash ?? null,
      invitation_expires_at: invitation.expiresAt
    });
    if (error) throw error;
  }
}

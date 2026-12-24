export type LeagueStatus = "forming" | "active" | "completed" | "archived";
export type LeagueRole = "owner" | "commissioner" | "admin" | "member";
export type LeagueMemberStatus = "invited" | "active" | "removed";

export interface LeagueRecord {
  readonly leagueId: string;
  readonly mode: "classic" | "draft";
  readonly name: string;
  readonly privacy: "private" | "public";
  readonly status: LeagueStatus;
  readonly configId: string;
  readonly configVersion: string;
  readonly createdBy: string;
}

export interface LeagueMember {
  readonly leagueId: string;
  readonly userId: string;
  readonly franchiseId: string;
  readonly role: LeagueRole;
  readonly status: LeagueMemberStatus;
  readonly joinedAt?: string;
}

export interface LeagueInvitation {
  readonly invitationId: string;
  readonly leagueId: string;
  readonly invitedUserId?: string;
  readonly invitedEmailHash?: string;
  readonly createdBy: string;
  readonly expiresAt: string;
  readonly status: "pending" | "accepted" | "declined" | "expired";
}

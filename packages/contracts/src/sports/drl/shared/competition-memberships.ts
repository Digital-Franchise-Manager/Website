import { validateDrlDataProvenance, type DrlDataProvenance, type DrlDataState } from "./competition-data.js";

export type DrlClassicMembershipStatus = "invited" | "active" | "removed";
export type DrlDraftMembershipStatus = "pending" | "active" | "removed";
export type DrlClassicMembershipRole = "owner" | "commissioner" | "admin" | "member";
export type DrlDraftMembershipRole = "commissioner" | "manager";
export type DrlClassicLeagueStatus = "forming" | "active" | "completed" | "archived";
export type DrlDraftLeagueStatus = "setup" | "active" | "archived";

/**
 * Safe, user-scoped Classic membership projection.
 * The server must derive the subject user from the verified Supabase session;
 * callers must not be able to supply or override that identity.
 */
export interface DrlClassicCompetitionMembershipRecord {
  readonly mode: "classic";
  readonly membershipId: string;
  readonly competitionId: string;
  readonly competitionName: string;
  readonly membershipRole: DrlClassicMembershipRole;
  readonly membershipStatus: DrlClassicMembershipStatus;
  readonly competitionStatus: DrlClassicLeagueStatus;
  readonly joinedAt?: string | null;
  readonly invitationExpiresAt?: string | null;
}

/**
 * Safe, user-scoped Draft membership projection.
 * Draft participation/season state is deliberately not conflated with the
 * league membership status.
 */
export interface DrlDraftCompetitionMembershipRecord {
  readonly mode: "draft";
  readonly membershipId: string;
  readonly competitionId: string;
  readonly competitionName: string;
  readonly membershipRole: DrlDraftMembershipRole;
  readonly membershipStatus: DrlDraftMembershipStatus;
  readonly competitionStatus: DrlDraftLeagueStatus;
  readonly createdAt?: string | null;
  readonly approvedAt?: string | null;
}

export type DrlCompetitionMembershipRecord =
  | DrlClassicCompetitionMembershipRecord
  | DrlDraftCompetitionMembershipRecord;

/**
 * One mode per response keeps Classic and Draft membership reads isolated.
 * The envelope is for the authenticated user's own memberships only.
 */
export interface DrlCompetitionMembershipEnvelope {
  readonly mode: "classic" | "draft";
  readonly state: DrlDataState;
  readonly generatedAt: string;
  readonly source: DrlDataProvenance;
  readonly records: readonly DrlCompetitionMembershipRecord[];
  readonly errorCode?: "SOURCE_UNAVAILABLE" | "INVALID_SOURCE_DATA" | "ACCESS_DENIED" | "UNKNOWN";
}

const nonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const validDate = (value: unknown): value is string =>
  nonEmpty(value) && Number.isFinite(Date.parse(value));

export function validateDrlCompetitionMembership(
  value: DrlCompetitionMembershipRecord,
): void {
  if (!nonEmpty(value.membershipId) || !nonEmpty(value.competitionId) ||
      !nonEmpty(value.competitionName)) {
    throw new TypeError("Invalid DRL competition membership identity.");
  }

  if (value.mode === "classic") {
    if (!["owner", "commissioner", "admin", "member"].includes(value.membershipRole) ||
        !["invited", "active", "removed"].includes(value.membershipStatus) ||
        !["forming", "active", "completed", "archived"].includes(value.competitionStatus) ||
        (value.joinedAt != null && !validDate(value.joinedAt)) ||
        (value.invitationExpiresAt != null && !validDate(value.invitationExpiresAt))) {
      throw new TypeError("Invalid Classic competition membership.");
    }
    if (value.membershipStatus === "active" && !value.joinedAt) {
      throw new TypeError("Active Classic membership requires joinedAt.");
    }
    return;
  }

  if (!["commissioner", "manager"].includes(value.membershipRole) ||
      !["pending", "active", "removed"].includes(value.membershipStatus) ||
      !["setup", "active", "archived"].includes(value.competitionStatus) ||
      (value.createdAt != null && !validDate(value.createdAt)) ||
      (value.approvedAt != null && !validDate(value.approvedAt))) {
    throw new TypeError("Invalid Draft competition membership.");
  }
  if (value.membershipStatus === "active" && !value.approvedAt) {
    throw new TypeError("Active Draft membership requires approvedAt.");
  }
}

export function validateDrlCompetitionMembershipEnvelope(
  value: DrlCompetitionMembershipEnvelope,
): void {
  validateDrlDataProvenance(value.source);
  if (!["classic", "draft"].includes(value.mode) ||
      !["available", "empty", "stale", "unavailable", "error"].includes(value.state) ||
      !validDate(value.generatedAt) || !Array.isArray(value.records) ||
      (value.state === "error" && !value.errorCode) ||
      (value.state !== "available" && value.records.length > 0)) {
    throw new TypeError("Invalid DRL competition membership envelope.");
  }

  const seen = new Set<string>();
  for (const record of value.records) {
    validateDrlCompetitionMembership(record);
    if (record.mode !== value.mode) {
      throw new TypeError("Competition membership mode does not match its envelope.");
    }
    if (seen.has(record.membershipId)) {
      throw new TypeError("Duplicate competition membership in read model.");
    }
    seen.add(record.membershipId);
  }
}

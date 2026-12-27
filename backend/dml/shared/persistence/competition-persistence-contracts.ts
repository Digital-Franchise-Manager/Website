export type CompetitionMode = "classic" | "draft";

export type CompetitionCommandKind =
  | "classic_trade"
  | "draft_trade"
  | "draft_waiver_batch"
  | "competition_settings";

export type CompetitionCommandScope = Readonly<{
  mode: CompetitionMode;
  leagueId: string;
  seasonId?: string;
}>;

/**
 * Construct this envelope only after a trusted server adapter has verified the
 * Supabase access token and derived actorUserId from auth.getUser()/JWT claims.
 * Never accept actorUserId, role, membership or scope as authoritative client input.
 */
export type VerifiedCompetitionCommand = Readonly<{
  schemaVersion: 1;
  commandId: string;
  idempotencyKey: string;
  payloadDigest: string;
  kind: CompetitionCommandKind;
  scope: CompetitionCommandScope;
  actorUserId: string;
  expectedVersion?: number;
  submittedAt: string;
}>;

export type CompetitionCommitReceipt = Readonly<{
  commandId: string;
  eventId: string;
  idempotencyKey: string;
  payloadDigest: string;
  mode: CompetitionMode;
  leagueId: string;
  committedAt: string;
  aggregateVersion: number;
}>;

export type CompetitionPersistenceResult =
  | Readonly<{ status: "committed"; receipt: CompetitionCommitReceipt }>
  | Readonly<{ status: "replayed"; receipt: CompetitionCommitReceipt }>
  | Readonly<{ status: "conflict"; code: "idempotency_payload_mismatch" | "version_conflict" | "state_conflict" }>
  | Readonly<{ status: "rejected"; code: "not_authorised" | "invalid_command" | "policy_unavailable" | "unsupported_operation" }>;

export type CompetitionPersistencePort = Readonly<{
  /**
   * Implementations must execute the complete command atomically, re-check
   * actor membership/role and mode/league/season scope inside the transaction,
   * enforce a unique idempotency key per command scope, and append immutable
   * audit/event history in the same transaction as state changes.
   *
   * A replay with the same payloadDigest returns the original receipt. Reuse
   * of an idempotency key with a different digest returns a conflict.
   * Settings commands must compare expectedVersion and increment it atomically.
   * No implementation may report "committed" before the database transaction
   * has committed successfully.
   */
  commit(command: VerifiedCompetitionCommand): Promise<CompetitionPersistenceResult>;
}>;

export type CompetitionCommandValidation =
  | Readonly<{ valid: true }>
  | Readonly<{ valid: false; reason: string }>;

const idPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const digestPattern = /^[a-f0-9]{64}$/i;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateCompetitionCommand(
  command: VerifiedCompetitionCommand,
): CompetitionCommandValidation {
  if (command.schemaVersion !== 1) return { valid: false, reason: "Unsupported command schema version" };
  if (!idPattern.test(command.commandId) || !idPattern.test(command.idempotencyKey)) {
    return { valid: false, reason: "Command identity is invalid" };
  }
  if (!digestPattern.test(command.payloadDigest)) return { valid: false, reason: "Payload digest is invalid" };
  if (!uuidPattern.test(command.actorUserId) || !uuidPattern.test(command.scope.leagueId)) {
    return { valid: false, reason: "Verified actor or league scope is invalid" };
  }
  if (command.scope.seasonId !== undefined && !uuidPattern.test(command.scope.seasonId)) {
    return { valid: false, reason: "Season scope is invalid" };
  }
  if (!Number.isFinite(Date.parse(command.submittedAt))) {
    return { valid: false, reason: "Command timestamp is invalid" };
  }
  if (command.kind === "classic_trade" && command.scope.mode !== "classic") {
    return { valid: false, reason: "Classic trade requires Classic scope" };
  }
  if ((command.kind === "draft_trade" || command.kind === "draft_waiver_batch") && command.scope.mode !== "draft") {
    return { valid: false, reason: "Draft transaction requires Draft scope" };
  }
  if (command.kind === "competition_settings" && !Number.isInteger(command.expectedVersion)) {
    return { valid: false, reason: "Settings command requires an expected version" };
  }
  if (command.expectedVersion !== undefined && (!Number.isInteger(command.expectedVersion) || command.expectedVersion < 0)) {
    return { valid: false, reason: "Expected version is invalid" };
  }
  return { valid: true };
}

import type { ProviderStatisticRecord, StatisticsPipelineInput } from "./statistics.types.js";

export function validateProviderStatistic(record: ProviderStatisticRecord): string[] {
  const errors: string[] = [];
  if (!record.providerCode.trim() || !record.externalPlayerId.trim() ||
      !record.matchId.trim() || !record.eventName.trim()) errors.push("Required identifiers and event name must be non-empty.");
  if (!Number.isSafeInteger(record.quantity) || record.quantity < 0) errors.push("Quantity must be a non-negative safe integer.");
  if (record.sourceRecordId !== undefined && !record.sourceRecordId.trim()) errors.push("sourceRecordId cannot be blank.");
  if (record.occurredAt !== undefined && !Number.isFinite(Date.parse(record.occurredAt))) errors.push("occurredAt must be a valid date.");
  return errors;
}

export function validatePipelineEnvelope(input: StatisticsPipelineInput): string[] {
  const errors: string[] = [];
  if (!input.snapshotId.trim() || !input.providerCode.trim() || !input.matchId.trim()) {
    errors.push("Snapshot, provider and match identifiers are required.");
  }
  if (!Number.isSafeInteger(input.revision) || input.revision < 1) errors.push("Revision must be a positive integer.");
  if (!Number.isFinite(Date.parse(input.capturedAt))) errors.push("capturedAt must be a valid date.");
  if (input.supersedesSnapshotId && input.supersedesSnapshotId === input.snapshotId) {
    errors.push("A snapshot cannot supersede itself.");
  }
  return errors;
}

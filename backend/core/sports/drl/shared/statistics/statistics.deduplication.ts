import type { ProviderStatisticRecord } from "./statistics.types.js";

/** Stable fingerprint for records without a provider-issued record ID. */
export function statisticFingerprint(record: ProviderStatisticRecord): string {
  return [
    record.providerCode,
    record.matchId,
    record.externalPlayerId,
    record.eventName,
    String(record.quantity),
    record.occurredAt ?? ""
  ].map(value => encodeURIComponent(value)).join("|");
}

export function duplicateStatisticReason(
  record: ProviderStatisticRecord,
  seenSourceIds: Set<string>,
  seenFingerprints: Set<string>
): "duplicate_record" | null {
  if (record.sourceRecordId) {
    if (seenSourceIds.has(record.sourceRecordId)) return "duplicate_record";
    seenSourceIds.add(record.sourceRecordId);
    return null;
  }
  const fingerprint = statisticFingerprint(record);
  if (seenFingerprints.has(fingerprint)) return "duplicate_record";
  seenFingerprints.add(fingerprint);
  return null;
}

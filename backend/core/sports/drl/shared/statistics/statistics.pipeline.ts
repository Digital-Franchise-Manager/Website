import { validatePipelineEnvelope, validateProviderStatistic } from "./statistics.validation.js";
import { normaliseProviderStatistic } from "./statistics.normaliser.js";
import { duplicateStatisticReason } from "./statistics.deduplication.js";
import type { StatisticsPipelineInput, StatisticsPipelineResult, QuarantinedStatistic } from "./statistics.types.js";

/**
 * Pure ingestion/normalisation stage. The caller owns durable immutable storage,
 * provider permissions, source authentication and score publication decisions.
 */
export function ingestStatistics(input: StatisticsPipelineInput): StatisticsPipelineResult {
  const envelopeErrors = validatePipelineEnvelope(input);
  if (envelopeErrors.length > 0) throw new TypeError(envelopeErrors.join(" "));

  const seenSourceIds = new Set<string>();
  const seenFingerprints = new Set<string>();
  const statistics: StatisticsPipelineResult["snapshot"]["statistics"][number][] = [];
  const quarantined: QuarantinedStatistic[] = [];

  for (const record of input.records) {
    if (record.providerCode !== input.providerCode || record.matchId !== input.matchId) {
      quarantined.push({ record, reason: "invalid_record" });
      continue;
    }
    if (validateProviderStatistic(record).length > 0) {
      quarantined.push({ record, reason: "invalid_quantity" });
      continue;
    }
    const duplicate = duplicateStatisticReason(record, seenSourceIds, seenFingerprints);
    if (duplicate) {
      quarantined.push({ record, reason: duplicate });
      continue;
    }
    const normalised = normaliseProviderStatistic(
      record, input.playerMappings, input.eventMappings, record.occurredAt ?? input.capturedAt
    );
    if (normalised.status === "quarantined") {
      quarantined.push({ record, reason: normalised.reason });
      continue;
    }
    statistics.push({
      playerId: normalised.value.playerId,
      providerCode: record.providerCode,
      matchId: record.matchId,
      eventCode: normalised.value.eventCode,
      quantity: record.quantity,
      ...(record.sourceRecordId ? { sourceRecordId: record.sourceRecordId } : {})
    });
  }

  return {
    snapshot: {
      snapshotId: input.snapshotId,
      revision: input.revision,
      supersedesSnapshotId: input.supersedesSnapshotId ?? null,
      providerCode: input.providerCode,
      matchId: input.matchId,
      capturedAt: input.capturedAt,
      publicationStatus: input.publicationStatus,
      statistics,
      quarantined
    },
    acceptedCount: statistics.length,
    quarantinedCount: quarantined.length
  };
}

import { resolveExternalPlayer } from "../players/player.mapping.js";
import type { ExternalPlayerMapping } from "../players/player.types.js";
import type { ProviderStatisticRecord, ProviderEventMapping } from "./statistics.types.js";
import { validateProviderStatistic } from "./statistics.validation.js";

export type NormalisationResult =
  | { readonly status: "normalised"; readonly value: { playerId: string; eventCode: string } }
  | { readonly status: "quarantined"; readonly reason: "invalid_record" | "unmapped_player" | "ambiguous_player" | "unmapped_event" | "ambiguous_event" };

export function normaliseProviderStatistic(
  record: ProviderStatisticRecord,
  mappings: readonly ExternalPlayerMapping[],
  eventMappings: readonly ProviderEventMapping[],
  effectiveAt: string
): NormalisationResult {
  if (validateProviderStatistic(record).length > 0) return { status: "quarantined", reason: "invalid_record" };

  const player = resolveExternalPlayer(record.providerCode, record.externalPlayerId, effectiveAt, mappings);
  if (player.status === "unmapped") return { status: "quarantined", reason: "unmapped_player" };
  if (player.status === "ambiguous") return { status: "quarantined", reason: "ambiguous_player" };

  const events = eventMappings.filter(mapping =>
    mapping.providerCode === record.providerCode &&
    mapping.externalEventName === record.eventName &&
    Number.isFinite(Date.parse(mapping.effectiveFrom)) &&
    Date.parse(mapping.effectiveFrom) <= Date.parse(effectiveAt) &&
    (mapping.effectiveTo == null ||
      (Number.isFinite(Date.parse(mapping.effectiveTo)) && Date.parse(effectiveAt) <= Date.parse(mapping.effectiveTo)))
  );
  const codes = [...new Set(events.map(event => event.canonicalEventCode))];
  if (codes.length === 0) return { status: "quarantined", reason: "unmapped_event" };
  if (codes.length !== 1) return { status: "quarantined", reason: "ambiguous_event" };
  return { status: "normalised", value: { playerId: player.playerId!, eventCode: codes[0]! } };
}

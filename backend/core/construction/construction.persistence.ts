import type { ConstructionState, ConstructionAsset, ConstructionTransaction } from "./construction.engine";

export const CONSTRUCTION_SNAPSHOT_VERSION = 1;
const MAX_SNAPSHOT_BYTES = 5 * 1024 * 1024;
const MAX_ASSETS = 1000;
const MAX_TRANSACTIONS = 5000;

export type ConstructionSnapshotResult =
  | { ok: true; state: ConstructionState; migratedLegacy: boolean }
  | { ok: false; reason: string };

const finiteNonNegative = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;
const finitePositive = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;
const nonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const validDate = (value: unknown): value is string =>
  nonEmpty(value) && Number.isFinite(Date.parse(value));
const departments = ["HOME", "FACILITY", "ASSETS", "INFRASTRUCTURE"];
const statuses = ["OPERATIONAL", "UNDER_CONSTRUCTION", "DECOMMISSIONED"];
const ownership = ["OWNED", "LEASED", "FINANCED"];
const methods = ["PURCHASE", "LEASE", "FINANCE", "STARTER"];

function isAsset(value: unknown): value is ConstructionAsset {
  if (!value || typeof value !== "object") return false;
  const asset = value as Record<string, unknown>;
  const position = asset.position as Record<string, unknown> | null;
  const footprint = asset.footprint as Record<string, unknown> | null;
  return nonEmpty(asset.id) && nonEmpty(asset.catalogueId) && nonEmpty(asset.name)
    && departments.includes(String(asset.department))
    && !!position && Number.isFinite(position.x) && Number.isFinite(position.z) && Number.isFinite(position.rotation)
    && !!footprint && finitePositive(footprint.width) && finitePositive(footprint.depth) && finitePositive(footprint.height)
    && statuses.includes(String(asset.status)) && ownership.includes(String(asset.ownership))
    && methods.includes(String(asset.acquisitionMethod))
    && finiteNonNegative(asset.purchasePriceAUD) && finiteNonNegative(asset.outstandingAUD)
    && finiteNonNegative(asset.leaseMonthlyAUD) && finiteNonNegative(asset.leaseMonthsRemaining)
    && validDate(asset.createdAt) && validDate(asset.updatedAt)
    && typeof asset.protectedStarterAsset === "boolean";
}

function isTransaction(value: unknown): value is ConstructionTransaction {
  if (!value || typeof value !== "object") return false;
  const transaction = value as Record<string, unknown>;
  return nonEmpty(transaction.id) && nonEmpty(transaction.assetId)
    && [...methods, "DEMOLITION"].includes(String(transaction.method))
    && finiteNonNegative(transaction.amountAUD) && finiteNonNegative(transaction.depositAUD)
    && finiteNonNegative(transaction.monthlyAUD) && finiteNonNegative(transaction.interestRateAnnual)
    && finiteNonNegative(transaction.termMonths) && validDate(transaction.timestamp);
}

function isConstructionState(value: unknown, expectedFranchiseId: string): value is ConstructionState {
  if (!value || typeof value !== "object") return false;
  const state = value as Record<string, unknown>;
  const property = state.property as Record<string, unknown> | null;
  return state.franchiseId === expectedFranchiseId
    && !!property && finitePositive(property.width) && finitePositive(property.depth)
    && property.units === "metres" && typeof property.dimensionsProvisional === "boolean"
    && finiteNonNegative(state.treasuryAUD) && finiteNonNegative(state.creditLimitAUD)
    && ["BUILD", "EDIT", "DEMOLISH"].includes(String(state.mode))
    && ["GRID", "FREE"].includes(String(state.placementMode))
    && finitePositive(state.gridSize)
    && Array.isArray(state.assets) && state.assets.length <= MAX_ASSETS && state.assets.every(isAsset)
    && Array.isArray(state.transactions) && state.transactions.length <= MAX_TRANSACTIONS
    && state.transactions.every(isTransaction);
}

/** Encodes a validated prototype snapshot. This is local backup/storage data, not an authority boundary. */
export function encodeConstructionSnapshot(state: ConstructionState): string {
  if (!isConstructionState(state, state.franchiseId)) {
    throw new TypeError("Construction state failed snapshot validation.");
  }
  return JSON.stringify({
    schemaVersion: CONSTRUCTION_SNAPSHOT_VERSION,
    savedAt: new Date().toISOString(),
    state,
  });
}

/** Reads versioned snapshots and valid legacy raw-state saves without trusting their contents. */
export function decodeConstructionSnapshot(raw: string, expectedFranchiseId: string): ConstructionSnapshotResult {
  if (!nonEmpty(expectedFranchiseId)) return { ok: false, reason: "A valid franchise scope is required." };
  if (typeof raw !== "string" || raw.length > MAX_SNAPSHOT_BYTES) {
    return { ok: false, reason: "Saved construction data is missing or exceeds the 5 MB safety limit." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "Saved construction data is not valid JSON. The original save has been preserved." };
  }
  if (!parsed || typeof parsed !== "object") {
    return { ok: false, reason: "Saved construction data has an unsupported format. The original save has been preserved." };
  }
  const envelope = parsed as Record<string, unknown>;
  if (envelope.schemaVersion === CONSTRUCTION_SNAPSHOT_VERSION) {
    if (!isConstructionState(envelope.state, expectedFranchiseId)) {
      return { ok: false, reason: "Saved construction data failed integrity or franchise-scope checks. The original save has been preserved." };
    }
    return { ok: true, state: envelope.state, migratedLegacy: false };
  }
  if (envelope.schemaVersion === undefined && isConstructionState(parsed, expectedFranchiseId)) {
    return { ok: true, state: parsed, migratedLegacy: true };
  }
  return { ok: false, reason: "Saved construction data uses an unsupported version or franchise scope. The original save has been preserved." };
}

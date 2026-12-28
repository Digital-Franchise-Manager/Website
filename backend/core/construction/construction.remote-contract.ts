/**
 * Transport contract for future server-authoritative construction layouts.
 *
 * This module validates payload shape only. It does not authenticate callers,
 * prove inventory ownership, or persist data. The server must derive the owner
 * from auth.uid(), lock the owner-scoped layout row, verify every inventory
 * record/item key, and compare expectedRevision inside one transaction.
 */
export const PROPERTY_LAYOUT_VERSION = 1;
export const MAX_PROPERTY_LAYOUT_BYTES = 2 * 1024 * 1024;
export const MAX_PROPERTY_LAYOUT_ASSETS = 1000;

export interface PropertyLayoutAsset {
  /** Existing server inventory UUID; never a browser-generated local asset ID. */
  inventoryId: string;
  /** Canonical server catalogue key, not the local 3D catalogue ID. */
  itemKey: string;
  position: { x: number; z: number; rotation: number };
  footprint: { width: number; depth: number };
}

export interface PropertyLayoutDocument {
  schemaVersion: typeof PROPERTY_LAYOUT_VERSION;
  expectedRevision: number;
  property: { width: number; depth: number; units: "metres" };
  assets: PropertyLayoutAsset[];
}

export type PropertyLayoutValidation =
  | { valid: true; document: PropertyLayoutDocument }
  | { valid: false; reason: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ITEM_KEY = /^[a-z][a-z0-9_]{2,63}$/;
const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const positive = (value: unknown): value is number =>
  finite(value) && value > 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function insideProperty(asset: PropertyLayoutAsset, width: number, depth: number): boolean {
  const c = Math.cos(asset.position.rotation);
  const s = Math.sin(asset.position.rotation);
  const halfWidth = (Math.abs(c) * asset.footprint.width + Math.abs(s) * asset.footprint.depth) / 2;
  const halfDepth = (Math.abs(s) * asset.footprint.width + Math.abs(c) * asset.footprint.depth) / 2;
  return asset.position.x - halfWidth >= -width / 2
    && asset.position.x + halfWidth <= width / 2
    && asset.position.z - halfDepth >= -depth / 2
    && asset.position.z + halfDepth <= depth / 2;
}

/**
 * Validates an untrusted client payload before server-side ownership checks.
 * The returned document is a narrow projection; unknown fields are discarded.
 */
export function validatePropertyLayoutDocument(input: unknown): PropertyLayoutValidation {
  if (!isRecord(input)) return { valid: false, reason: "Layout payload must be an object." };
  if (input.schemaVersion !== PROPERTY_LAYOUT_VERSION) {
    return { valid: false, reason: "Unsupported property layout version." };
  }
  if (typeof input.expectedRevision !== "number" || !Number.isSafeInteger(input.expectedRevision) || input.expectedRevision < 0) {
    return { valid: false, reason: "Expected revision must be a non-negative safe integer." };
  }
  if (!isRecord(input.property) || !positive(input.property.width) || !positive(input.property.depth)
    || input.property.width > 2000 || input.property.depth > 2000 || input.property.units !== "metres") {
    return { valid: false, reason: "Property dimensions or units are invalid." };
  }
  if (!Array.isArray(input.assets) || input.assets.length > MAX_PROPERTY_LAYOUT_ASSETS) {
    return { valid: false, reason: "Asset list is invalid or exceeds the supported limit." };
  }

  const ids = new Set<string>();
  const assets: PropertyLayoutAsset[] = [];
  for (const candidate of input.assets) {
    if (!isRecord(candidate) || !UUID.test(String(candidate.inventoryId)) || !ITEM_KEY.test(String(candidate.itemKey))) {
      return { valid: false, reason: "Every layout asset must reference a valid inventory UUID and catalogue key." };
    }
    if (ids.has(candidate.inventoryId as string)) {
      return { valid: false, reason: "Duplicate inventory asset references are not allowed." };
    }
    if (!isRecord(candidate.position) || !finite(candidate.position.x) || !finite(candidate.position.z)
      || !finite(candidate.position.rotation) || Math.abs(candidate.position.rotation) > Math.PI * 2000) {
      return { valid: false, reason: "Asset position or rotation is invalid." };
    }
    if (!isRecord(candidate.footprint) || !positive(candidate.footprint.width)
      || !positive(candidate.footprint.depth) || candidate.footprint.width > 2000
      || candidate.footprint.depth > 2000) {
      return { valid: false, reason: "Asset footprint is invalid." };
    }

    const asset: PropertyLayoutAsset = {
      inventoryId: candidate.inventoryId as string,
      itemKey: candidate.itemKey as string,
      position: {
        x: candidate.position.x,
        z: candidate.position.z,
        rotation: candidate.position.rotation,
      },
      footprint: {
        width: candidate.footprint.width,
        depth: candidate.footprint.depth,
      },
    };
    if (!insideProperty(asset, input.property.width, input.property.depth)) {
      return { valid: false, reason: `Asset ${asset.inventoryId} extends beyond the property boundary.` };
    }
    ids.add(asset.inventoryId);
    assets.push(asset);
  }

  const document: PropertyLayoutDocument = {
    schemaVersion: PROPERTY_LAYOUT_VERSION,
    expectedRevision: input.expectedRevision as number,
    property: {
      width: input.property.width,
      depth: input.property.depth,
      units: "metres",
    },
    assets,
  };
  if (new TextEncoder().encode(JSON.stringify(document)).byteLength > MAX_PROPERTY_LAYOUT_BYTES) {
    return { valid: false, reason: "Property layout exceeds the 2 MB safety limit." };
  }
  return { valid: true, document };
}

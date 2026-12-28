import test from "node:test";
import assert from "node:assert/strict";
import {
  PROPERTY_LAYOUT_VERSION,
  validatePropertyLayoutDocument,
} from "../../backend/core/construction/construction.remote-contract.ts";

const inventoryId = "9e11a4d8-68ce-4f93-92ce-14c3d0f1a100";
const secondInventoryId = "9e11a4d8-68ce-4f93-92ce-14c3d0f1a101";
const valid = () => ({
  schemaVersion: PROPERTY_LAYOUT_VERSION,
  expectedRevision: 0,
  property: { width: 520, depth: 420, units: "metres" },
  assets: [{
    inventoryId,
    itemKey: "merchandise_store",
    position: { x: 100, z: 80, rotation: 0 },
    footprint: { width: 12, depth: 9 },
  }],
});

test("remote layout contract accepts a narrow, valid server inventory projection", () => {
  const input = valid();
  input.assets[0].displayName = "untrusted extra field";
  const result = validatePropertyLayoutDocument(input);
  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.document.expectedRevision, 0);
    assert.equal(result.document.assets[0].itemKey, "merchandise_store");
    assert.equal("displayName" in result.document.assets[0], false);
  }
});

test("remote layout contract rejects unsupported versions and invalid revisions", () => {
  const unsupported = valid();
  unsupported.schemaVersion = 2;
  assert.equal(validatePropertyLayoutDocument(unsupported).valid, false);
  const negative = valid();
  negative.expectedRevision = -1;
  assert.equal(validatePropertyLayoutDocument(negative).valid, false);
  const unsafe = valid();
  unsafe.expectedRevision = Number.MAX_SAFE_INTEGER + 1;
  assert.equal(validatePropertyLayoutDocument(unsafe).valid, false);
});

test("remote layout contract rejects malformed or duplicate inventory references", () => {
  const malformed = valid();
  malformed.assets[0].inventoryId = "browser-local-id";
  assert.equal(validatePropertyLayoutDocument(malformed).valid, false);
  const duplicate = valid();
  duplicate.assets.push({ ...duplicate.assets[0], position: { x: 130, z: 80, rotation: 0 } });
  assert.equal(validatePropertyLayoutDocument(duplicate).valid, false);
  const invalidKey = valid();
  invalidKey.assets[0].itemKey = "Asset-Merch";
  assert.equal(validatePropertyLayoutDocument(invalidKey).valid, false);
});

test("remote layout contract enforces rotated property boundaries", () => {
  const outside = valid();
  outside.assets[0].position = { x: 258, z: 0, rotation: Math.PI / 2 };
  assert.equal(validatePropertyLayoutDocument(outside).valid, false);
  const inside = valid();
  inside.assets[0].position = { x: 0, z: 0, rotation: Math.PI / 2 };
  assert.equal(validatePropertyLayoutDocument(inside).valid, true);
});

test("remote layout contract rejects invalid geometry and oversized asset collections", () => {
  const badFootprint = valid();
  badFootprint.assets[0].footprint.width = 0;
  assert.equal(validatePropertyLayoutDocument(badFootprint).valid, false);
  const tooMany = valid();
  tooMany.assets = Array.from({ length: 1001 }, (_, index) => ({
    inventoryId: `9e11a4d8-68ce-4f93-92ce-14c3d0f${String(index).padStart(3, "0")}`,
    itemKey: "asset_item",
    position: { x: 0, z: 0, rotation: 0 },
    footprint: { width: 1, depth: 1 },
  }));
  assert.equal(validatePropertyLayoutDocument(tooMany).valid, false);
});

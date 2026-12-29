import test from "node:test";
import assert from "node:assert/strict";
import { DFM_CATALOGUE } from "../../backend/core/construction/construction.engine.ts";
import { FACILITY_OBJECT_REGISTRY, getFacilityObjectDefinition, resolveFacilityObject } from "../../frontend/core/franchise/precinct/facilityRegistry.ts";

test("every construction catalogue item has exactly one stable facility definition", () => {
  assert.equal(FACILITY_OBJECT_REGISTRY.length, DFM_CATALOGUE.length);
  assert.equal(new Set(FACILITY_OBJECT_REGISTRY.map(item => item.catalogueId)).size, DFM_CATALOGUE.length);
  for (const item of DFM_CATALOGUE) assert.equal(getFacilityObjectDefinition(item.id)?.catalogueId, item.id);
});

test("definition IDs are independent of Three.js object and mesh names", () => {
  const definition = getFacilityObjectDefinition("home-clubhouse-basic");
  assert.equal(definition?.definitionId, "dfm.catalogue.home-clubhouse-basic");
  const instance = resolveFacilityObject({ id:"asset-instance-123",catalogueId:"home-clubhouse-basic",name:"My Clubhouse" });
  assert.equal(instance?.instanceId, "asset-instance-123");
  assert.equal(instance?.definitionId, definition?.definitionId);
  assert.equal(instance?.displayName, "My Clubhouse");
});

test("key facility types resolve to their intended management workspaces", () => {
  assert.equal(getFacilityObjectDefinition("home-clubhouse-basic")?.workspaceKind, "clubhouse");
  assert.equal(getFacilityObjectDefinition("facility-training-field")?.workspaceKind, "home-ground");
  assert.equal(getFacilityObjectDefinition("infra-carpark")?.workspaceKind, "carpark");
  assert.equal(getFacilityObjectDefinition("facility-medical")?.workspaceKind, "medical");
  assert.equal(getFacilityObjectDefinition("facility-junior-academy")?.workspaceKind, "academy");
  assert.equal(getFacilityObjectDefinition("facility-secondary-field")?.workspaceKind, "training");
});

test("unknown catalogue IDs are not silently assigned an identity", () => {
  assert.equal(getFacilityObjectDefinition("not-a-dfm-catalogue-item"), null);
  assert.equal(resolveFacilityObject({ id:"asset-1",catalogueId:"not-a-dfm-catalogue-item",name:"Unknown" }), null);
});

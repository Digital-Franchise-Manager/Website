import test from "node:test";
import assert from "node:assert/strict";
import { createFacilityObjectRegistry, getFacilityObjectDefinition, resolveFacilityObject } from "../../frontend/core/franchise/precinct/facilityRegistry.ts";

const catalogue = [
  { id:"home-clubhouse-basic", name:"Starter Clubhouse", category:"Clubhouse", department:"HOME" },
  { id:"facility-training-field", name:"Main Field", category:"Sports Fields", department:"FACILITY" },
  { id:"facility-secondary-field", name:"Second Field", category:"Sports Fields", department:"FACILITY" },
  { id:"infra-carpark", name:"Car Park", category:"Parking", department:"INFRASTRUCTURE" },
  { id:"facility-medical", name:"Medical Centre", category:"Medical", department:"FACILITY" },
  { id:"facility-junior-academy", name:"Youth Academy", category:"Academy", department:"FACILITY" },
  { id:"facility-secondary-field", name:"Second Field", category:"Sports Fields", department:"FACILITY" },
];

test("every supplied construction catalogue item has one stable facility definition", () => {
  const registry = createFacilityObjectRegistry(catalogue);
  assert.equal(registry.length, catalogue.length);
  for (const item of catalogue) assert.equal(getFacilityObjectDefinition(item.id, registry)?.catalogueId, item.id);
});
test("definition IDs are independent of Three.js object and mesh names", () => {
  const registry = createFacilityObjectRegistry(catalogue);
  const definition = getFacilityObjectDefinition("home-clubhouse-basic", registry);
  assert.equal(definition?.definitionId, "dfm.catalogue.home-clubhouse-basic");
  const instance = resolveFacilityObject({ id:"asset-instance-123",catalogueId:"home-clubhouse-basic",name:"My Clubhouse" }, registry);
  assert.equal(instance?.instanceId, "asset-instance-123");
  assert.equal(instance?.definitionId, definition?.definitionId);
  assert.equal(instance?.displayName, "My Clubhouse");
});
test("key facility types resolve to intended management workspaces", () => {
  const registry = createFacilityObjectRegistry(catalogue);
  assert.equal(getFacilityObjectDefinition("home-clubhouse-basic", registry)?.workspaceKind, "clubhouse");
  assert.equal(getFacilityObjectDefinition("facility-training-field", registry)?.workspaceKind, "home-ground");
  assert.equal(getFacilityObjectDefinition("infra-carpark", registry)?.workspaceKind, "carpark");
  assert.equal(getFacilityObjectDefinition("facility-medical", registry)?.workspaceKind, "medical");
  assert.equal(getFacilityObjectDefinition("facility-junior-academy", registry)?.workspaceKind, "academy");
});
test("unknown catalogue IDs are not silently assigned an identity", () => {
  const registry = createFacilityObjectRegistry(catalogue);
  assert.equal(getFacilityObjectDefinition("not-a-dfm-catalogue-item", registry), null);
  assert.equal(resolveFacilityObject({ id:"asset-1",catalogueId:"not-a-dfm-catalogue-item",name:"Unknown" }, registry), null);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("construction UI commits catalogue assets only through a Building Planner proposal", async () => {
  const studio = await read("../../frontend/core/franchise/ConstructionStudio.tsx");
  const viewport = await read("../../frontend/core/franchise/ThreeConstructionViewport.tsx");
  assert.match(studio, /planBuildingLocation\(state, item, placementRotation\)/);
  assert.match(studio, /placeConstructionAsset\(state, selectedItem\.id, buildingPlan\.position, assetId\)/);
  assert.match(studio, /buildingPlan=\{buildingPlan\}/);
  assert.match(viewport, /Ground taps never create or move assets/);
  assert.doesNotMatch(viewport, /callbacksRef\.current\.onBuild\(/);
  assert.doesNotMatch(viewport, /callbacksRef\.current\.onMove\(/);
});

test("planner uses shared named precinct geometry rather than hard-coded coordinate ranges", async () => {
  const engine = await read("../../backend/core/construction/construction.engine.ts");
  const layout = await read("../../backend/core/construction/precinct-layout.ts");
  assert.match(engine, /DFM_PRECINCT_DEVELOPMENT_ZONES/);
  assert.match(layout, /DFM_PRECINCT_PROTECTED_FOOTPRINTS/);
  assert.match(layout, /east-campus/);
  assert.match(layout, /west-campus/);
  assert.match(layout, /south-campus/);
});

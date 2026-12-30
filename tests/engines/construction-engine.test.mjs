import test from "node:test";
import assert from "node:assert/strict";
import {
  DFM_CATALOGUE,
  createInitialConstructionState,
  setConstructionMode,
  setPlacementMode,
  snapCoordinate,
  validateAssetPlacement,
  placeConstructionAsset,
  editConstructionAsset,
  demolishConstructionAsset,
  acquireConstructionAsset,
  planBuildingLocation,
} from "../../backend/dist/core/construction/construction.engine.js";

test("purchase catalogue separates facilities, commercial assets and infrastructure with unique valid entries", () => {
  assert.ok(DFM_CATALOGUE.length >= 75);
  const ids = DFM_CATALOGUE.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const department of ["FACILITY", "ASSETS", "INFRASTRUCTURE"]) {
    assert.ok(DFM_CATALOGUE.some((item) => item.department === department), `Missing ${department} catalogue entries`);
  }
  assert.equal(DFM_CATALOGUE.some((item) => item.department === "HOME"), false, "HOME is an owned-property register, not a purchase department.");
  assert.deepEqual(
    DFM_CATALOGUE.filter((item) => item.department === "ASSETS").map((item) => item.name).sort(),
    ["Entertainment Precinct", "Hotel", "Kids Playground", "Leagues Club", "Merchandise Store", "Motel", "Pub", "Residential Apartments"].sort(),
  );
  for (const item of DFM_CATALOGUE) {
    assert.ok(item.footprint.width > 0 && item.footprint.depth > 0 && item.footprint.height > 0, `Invalid footprint for ${item.id}`);
    assert.ok(item.constructionDays > 0, `Invalid construction duration for ${item.id}`);
    assert.equal(item.financeAvailable, true);
    assert.equal(item.purchasePriceAUD, null, "Unknown real-world prices must not be fabricated.");
    assert.equal(item.leaseMonthlyAUD, null, "Unknown lease rates must not be fabricated.");
  }
});

test("HOME ownership register is populated from every starter property asset", () => {
  const state = createInitialConstructionState("franchise-001", 100000);
  assert.deepEqual(state.assets.map((asset) => asset.id), [
    "starter-clubhouse", "starter-main-field", "starter-small-carpark",
  ]);
  assert.equal(state.assets[0].name, "Clubhouse · Change Rooms · Canteen");
  assert.equal(state.assets[1].footprint.width, 116);
  assert.equal(state.assets[1].footprint.depth, 68);
  assert.equal(state.assets.every((asset) => asset.protectedStarterAsset), true);
  assert.deepEqual(state.assets.map((asset) => asset.department), ["HOME", "FACILITY", "INFRASTRUCTURE"]);
});

test("grid and free placement modes both work", () => {
  let state = createInitialConstructionState("franchise-001");
  assert.equal(snapCoordinate(4.4, state), 4);
  state = setPlacementMode(state, "FREE");
  assert.equal(snapCoordinate(4.4, state), 4.4);
});

test("placement rejects property-boundary violations and collisions", () => {
  const state = createInitialConstructionState("franchise-001");
  const item = { footprint: { width: 116, depth: 68, height: 0.12 } };
  assert.equal(validateAssetPlacement(state, item, { x: 0, z: -35, rotation: 0 }).valid, false);
  assert.equal(validateAssetPlacement(state, item, { x: 245, z: 0, rotation: 0 }).valid, false);
  assert.equal(validateAssetPlacement(state, item, { x: 120, z: 0, rotation: 0 }).valid, true);
});

test("build mode places catalogue items and rejects other modes", () => {
  const state = createInitialConstructionState("franchise-001");
  const built = placeConstructionAsset(state, "facility-gym", { x: 100, z: 0, rotation: 0 }, "asset-gym-001");
  assert.equal(built.assets.length, 4);
  assert.equal(built.assets[3].status, "UNDER_CONSTRUCTION");
  assert.throws(() => placeConstructionAsset(setConstructionMode(state, "EDIT"), "facility-gym", { x: 100, z: 0, rotation: 0 }, "asset-gym-002"), /Build mode/);
});

test("edit mode moves movable assets and prevents moving fixed field infrastructure", () => {
  let state = createInitialConstructionState("franchise-001");
  state = placeConstructionAsset(state, "facility-gym", { x: 100, z: 0, rotation: 0 }, "asset-gym-001");
  state = setConstructionMode(state, "EDIT");
  state = editConstructionAsset(state, "asset-gym-001", { x: 110, z: 0, rotation: 0 });
  assert.equal(state.assets.find((asset) => asset.id === "asset-gym-001").position.x, 110);
  assert.throws(() => editConstructionAsset(state, "starter-main-field", { x: 5, z: -35, rotation: 0 }), /cannot be moved after construction/);
});

test("demolition decommissions assets but protects starter property assets", () => {
  let state = createInitialConstructionState("franchise-001");
  state = placeConstructionAsset(state, "facility-gym", { x: 100, z: 0, rotation: 0 }, "asset-gym-001");
  state = setConstructionMode(state, "DEMOLISH");
  state = demolishConstructionAsset(state, "asset-gym-001");
  assert.equal(state.assets.find((asset) => asset.id === "asset-gym-001").status, "DECOMMISSIONED");
  assert.throws(() => demolishConstructionAsset(state, "starter-main-field"), /starter property assets/);
});

test("outright, lease and finance acquisitions are recorded with upfront cash controls", () => {
  let state = createInitialConstructionState("franchise-001", 50000);
  state = placeConstructionAsset(state, "facility-gym", { x: 100, z: 0, rotation: 0 }, "asset-gym-001");
  state = { ...state, creditLimitAUD: 100000 };
  state = acquireConstructionAsset(state, "asset-gym-001", { method: "FINANCE", amountAUD: 80000, depositAUD: 10000, monthlyAUD: 1500, termMonths: 60, interestRateAnnual: 6 }, "tx-001");
  assert.equal(state.treasuryAUD, 40000);
  assert.equal(state.assets.find((asset) => asset.id === "asset-gym-001").ownership, "FINANCED");
  assert.equal(state.assets.find((asset) => asset.id === "asset-gym-001").outstandingAUD, 70000);
  assert.equal(state.transactions.length, 1);

  state = placeConstructionAsset(state, "asset-scoreboard", { x: 130, z: 0, rotation: 0 }, "asset-scoreboard-001");
  state = acquireConstructionAsset(state, "asset-scoreboard-001", { method: "LEASE", amountAUD: 12000, monthlyAUD: 350, termMonths: 36 }, "tx-002");
  assert.equal(state.assets.find((asset) => asset.id === "asset-scoreboard-001").ownership, "LEASED");
  assert.equal(state.assets.find((asset) => asset.id === "asset-scoreboard-001").leaseMonthsRemaining, 36);
});


import {
  encodeConstructionSnapshot,
  decodeConstructionSnapshot,
  CONSTRUCTION_SNAPSHOT_VERSION,
} from "../../backend/dist/core/construction/construction.persistence.js";

test("construction snapshots round-trip through the versioned local format", () => {
  const state = createInitialConstructionState("franchise-001", 25000);
  const encoded = encodeConstructionSnapshot(state);
  const decoded = decodeConstructionSnapshot(encoded, "franchise-001");
  assert.equal(decoded.ok, true);
  assert.equal(decoded.migratedLegacy, false);
  assert.equal(decoded.state.franchiseId, state.franchiseId);
  assert.deepEqual(decoded.state.assets, state.assets);
  assert.equal(JSON.parse(encoded).schemaVersion, CONSTRUCTION_SNAPSHOT_VERSION);
});

test("construction snapshot reader migrates valid legacy raw-state saves", () => {
  const state = createInitialConstructionState("franchise-001");
  const decoded = decodeConstructionSnapshot(JSON.stringify(state), "franchise-001");
  assert.equal(decoded.ok, true);
  assert.equal(decoded.migratedLegacy, true);
  assert.deepEqual(decoded.state, state);
});

test("construction snapshot reader rejects cross-franchise and malformed data", () => {
  const state = createInitialConstructionState("franchise-001");
  assert.equal(decodeConstructionSnapshot(encodeConstructionSnapshot(state), "franchise-002").ok, false);
  assert.equal(decodeConstructionSnapshot("{not-json", "franchise-001").ok, false);
  assert.equal(decodeConstructionSnapshot(JSON.stringify({ schemaVersion: 999, state }), "franchise-001").ok, false);
});

test("construction snapshot reader rejects invalid asset values and oversized payloads", () => {
  const state = createInitialConstructionState("franchise-001");
  const invalid = structuredClone(state);
  invalid.assets[0].position.x = Number.NaN;
  const invalidEnvelope = JSON.stringify({ schemaVersion: CONSTRUCTION_SNAPSHOT_VERSION, savedAt: new Date().toISOString(), state: invalid });
  assert.equal(decodeConstructionSnapshot(invalidEnvelope, "franchise-001").ok, false);
  assert.equal(decodeConstructionSnapshot("x".repeat(5 * 1024 * 1024 + 1), "franchise-001").ok, false);
});


test("precinct planner allocates a compliant location inside a designated development zone", () => {
  const state = createInitialConstructionState("franchise-001");
  const item = DFM_CATALOGUE.find(entry => entry.id === "facility-gym");
  const plan = planBuildingLocation(state, item);
  assert.equal(plan.itemId, item.id);
  assert.ok(plan.zone.includes("development"));
  assert.equal(validateAssetPlacement(state, item, plan.position).valid, true);
  assert.notDeepEqual(plan.position, { x: 100, z: 0, rotation: 0 });
});

test("planner respects footprints, collisions and property limits, and fails closed when no zone is available", () => {
  const state = createInitialConstructionState("franchise-001");
  const item = DFM_CATALOGUE.find(entry => entry.id === "facility-gym");
  const plan = planBuildingLocation(state, item, Math.PI / 2);
  assert.equal(validateAssetPlacement(state, item, plan.position).valid, true);
  const blocked = { ...state, assets: [...state.assets, { ...state.assets[0], id: "blocker", position: { x: 0, z: 0, rotation: 0 }, footprint: { width: 520, depth: 420, height: 1 } }] };
  assert.throws(() => planBuildingLocation(blocked, item), /could not find a compliant location/);
});

test("masterplan planner uses named site zones and keeps allocations outside protected facilities", () => {
  const state = createInitialConstructionState("franchise-001");
  const item = DFM_CATALOGUE.find(entry => entry.id === "facility-gym");
  const plan = planBuildingLocation(state, item);
  assert.match(plan.zone, /development campus/);
  assert.equal(validateAssetPlacement(state, item, plan.position).valid, true);
  assert.ok(Math.abs(plan.position.x) > 120 || plan.position.z > 150);
});

test("starter property footprints align with the DFM precinct concept layout", () => {
  const state = createInitialConstructionState("franchise-001");
  assert.deepEqual(state.assets.map(asset => [asset.id, asset.position.x, asset.position.z]), [
    ["starter-clubhouse", -12, -143],
    ["starter-main-field", 0, -58],
    ["starter-small-carpark", -105, -145],
  ]);
});

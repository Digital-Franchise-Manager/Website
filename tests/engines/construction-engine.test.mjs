import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialConstructionState,
  setConstructionMode,
  setPlacementMode,
  snapCoordinate,
  validateAssetPlacement,
  placeConstructionAsset,
  editConstructionAsset,
  demolishConstructionAsset,
  acquireConstructionAsset,
} from "../../backend/dist/core/construction/construction.engine.js";

test("new franchise receives exactly the clubhouse, main field and small car park", () => {
  const state = createInitialConstructionState("franchise-001", 100000);
  assert.deepEqual(state.assets.map((asset) => asset.id), [
    "starter-clubhouse", "starter-main-field", "starter-small-carpark",
  ]);
  assert.equal(state.assets[0].name, "Clubhouse · Change Rooms · Canteen");
  assert.equal(state.assets[1].footprint.width, 116);
  assert.equal(state.assets[1].footprint.depth, 68);
  assert.equal(state.assets.every((asset) => asset.protectedStarterAsset), true);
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

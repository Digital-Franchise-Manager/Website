import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialFranchiseProgression,
  isProgressionActionAvailable,
  purchaseOfficeHqUpgrade,
  purchaseFranchiseHqUpgrade,
  purchaseProperty,
  upgradeProperty,
  hireBuildingDeveloper,
  redevelopPub,
  canPurchaseStadiumUpgrade,
  requestStadium, approveStadiumRequest, rejectStadiumRequest, completeStadiumAcquisition,
  redevelopMotelToHotel,
  purchaseMatchdayAsset,
} from "../../backend/dist/core/franchise/progression/franchise-progression.engine.js";

test("starts with only clubhouse, field and small car park owned at level one", () => {
  const state = createInitialFranchiseProgression();
  assert.equal(state.userRank, 1);
  assert.deepEqual(state.properties.filter((p) => p.status === "owned").map((p) => [p.id, p.level]), [
    ["headquarters", 1], ["field", 1], ["car-park", 1],
  ]);
});
test("Gym unlocks at Rank 2 independently of Office HQ", () => {
  const state = { ...createInitialFranchiseProgression(), userRank: 2 };
  assert.equal(isProgressionActionAvailable(state, "gym"), true);
  assert.equal(isProgressionActionAvailable(state, "pub"), false);
});
test("Office HQ is a Rank 3 upgrade and becomes HQ level four", () => {
  const rankTwo = { ...createInitialFranchiseProgression(), userRank: 2 };
  assert.throws(() => purchaseOfficeHqUpgrade(rankTwo), /Rank 3/);
  const upgraded = purchaseOfficeHqUpgrade({ ...rankTwo, userRank: 3 });
  assert.equal(upgraded.officeHqPurchased, true);
  assert.equal(upgraded.properties.find((p) => p.id === "headquarters").name, "Small Office HQ");
  assert.equal(upgraded.properties.find((p) => p.id === "headquarters").level, 4);
});
test("Franchise HQ is locked until Rank 5 and requires the Large Office HQ stage", () => {
  let state = purchaseOfficeHqUpgrade({ ...createInitialFranchiseProgression(), userRank: 3 });
  state = upgradeProperty(state, "headquarters");
  assert.equal(state.properties.find((p) => p.id === "headquarters").name, "Large Office HQ");
  assert.throws(() => upgradeProperty(state, "headquarters"), /Rank 5/);
  assert.throws(() => purchaseFranchiseHqUpgrade({ ...state, userRank: 4 }), /Rank 5/);
  state = purchaseFranchiseHqUpgrade({ ...state, userRank: 5 });
  assert.equal(state.franchiseHqPurchased, true);
  assert.equal(state.properties.find((p) => p.id === "headquarters").name, "Small Franchise HQ Tower");
  assert.equal(state.properties.find((p) => p.id === "headquarters").level, 6);
});
test("HQ levels advance independently and stop at level seven", () => {
  let state = purchaseOfficeHqUpgrade({ ...createInitialFranchiseProgression(), userRank: 3 });
  state = upgradeProperty(state, "headquarters");
  assert.equal(state.properties.find((p) => p.id === "headquarters").name, "Large Office HQ");
  state = purchaseFranchiseHqUpgrade({ ...state, userRank: 5 });
  state = upgradeProperty(state, "headquarters");
  assert.equal(state.properties.find((p) => p.id === "headquarters").name, "Large Franchise HQ Tower");
  assert.throws(() => upgradeProperty(state, "headquarters"), /maximum level 7/);
});
test("Pub requires Rank 2 and owned Office HQ; Leagues Club redevelopment requires Building Developer", () => {
  let state = { ...createInitialFranchiseProgression(), userRank: 3 };
  assert.equal(isProgressionActionAvailable(state, "pub"), false);
  state = purchaseOfficeHqUpgrade(state);
  assert.equal(isProgressionActionAvailable(state, "pub"), true);
  state = purchaseProperty(state, "pub");
  assert.throws(() => redevelopPub(state, "join-on", true), /Building Developer/);
  state = hireBuildingDeveloper(state);
  state = redevelopPub(state, "join-on", true);
  assert.equal(state.pubRedevelopment, "join-on");
  assert.equal(state.restaurantAttachedToLeaguesClub, true);
});
test("Stadium request, approval, rejection and completion are separate; only completion grants ownership and pin", () => {
  let state = { ...createInitialFranchiseProgression(), userRank: 3 };
  assert.throws(() => requestStadium(state), /Office HQ/);
  state = purchaseOfficeHqUpgrade(state);
  state = requestStadium(state);
  assert.equal(state.stadiumRequestStatus, "pending");
  assert.equal(state.properties.find((p) => p.id === "stadium").status, "locked");
  assert.equal(state.properties.find((p) => p.id === "stadium").locationPin, false);
  assert.throws(() => completeStadiumAcquisition(state), /approval/);
  state = rejectStadiumRequest(state);
  assert.equal(state.stadiumRequestStatus, "rejected");
  state = requestStadium(state);
  state = approveStadiumRequest(state);
  assert.equal(state.properties.find((p) => p.id === "stadium").status, "locked");
  state = completeStadiumAcquisition(state);
  assert.equal(state.stadiumRequestStatus, "completed");
  assert.equal(state.properties.find((p) => p.id === "stadium").status, "owned");
  assert.equal(state.properties.find((p) => p.id === "stadium").locationPin, true);
  state = { ...state, stadiumFacilities: { grandstands: 5, corners: 5, pitch: 5 } };
  assert.equal(canPurchaseStadiumUpgrade(state), true);
  assert.throws(() => purchaseProperty(state, "stadium"), /request, approval and completion/);
});
test("motel-to-hotel requires Office HQ and Building Developer and preserves the property pin", () => {
  let state = purchaseOfficeHqUpgrade({ ...createInitialFranchiseProgression(), userRank: 3 });
  state = purchaseProperty(state, "motel");
  assert.throws(() => redevelopMotelToHotel(state), /Building Developer/);
  state = hireBuildingDeveloper(state);
  state = redevelopMotelToHotel(state);
  const motel = state.properties.find((p) => p.id === "motel");
  assert.equal(motel.name, "Luxury Hotel");
  assert.equal(motel.locationPin, true);
  assert.equal(state.motelRedeveloped, true);
});
test("Rank 3 match-day assets are individually acquired", () => {
  let state = purchaseOfficeHqUpgrade({ ...createInitialFranchiseProgression(), userRank: 3 });
  state = purchaseMatchdayAsset(state, "squad-bus");
  state = purchaseMatchdayAsset(state, "fan-bus");
  state = purchaseMatchdayAsset(state, "led-scoreboards");
  state = purchaseMatchdayAsset(state, "team-mascot");
  state = purchaseMatchdayAsset(state, "cheerleading-squad");
  assert.equal(state.squadBusCount, 1);
  assert.equal(state.fanBusOwned, true);
  assert.equal(state.ledScoreboardsOwned, true);
  assert.equal(state.teamMascotOwned, true);
  assert.equal(state.cheerleadingSquadOwned, true);
});
test("non-HQ property upgrades do not change other assets", () => {
  let state = createInitialFranchiseProgression();
  const field = state.properties.find((p) => p.id === "field");
  state = upgradeProperty(state, "field");
  assert.equal(state.properties.find((p) => p.id === "field").level, 2);
  assert.equal(state.properties.find((p) => p.id === "car-park").level, 1);
  assert.equal(state.properties.find((p) => p.id === "headquarters").level, 1);
  assert.equal(field.level, 1);
});

import { BUILDING_CATALOGUE, getBuildingPlannerCapacity, canStartBuildingProject as canStartCatalogueProject, startBuildingProject, completeBuildingProject } from "../../backend/dist/core/franchise/workforce/building-planner.engine.js";
import { DFM_CATALOGUE } from "../../backend/dist/core/construction/construction.engine.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  WORKFORCE_ROLES, SECURITY_CAPABILITIES, getCareerTitle, validateStaffAssignment,
  calculateWeeklyPayroll, promoteStaffMember, getBuildingProjectCapacity,
  canStartBuildingProject, assertOperationalOnlyEffect,
} from "../../backend/dist/core/franchise/workforce/franchise-workforce.engine.js";

test("canonical executive and recruitment roles replace the former separate positions", () => {
  assert.ok(WORKFORCE_ROLES.some((role) => role.id === "club-executive"));
  assert.ok(WORKFORCE_ROLES.some((role) => role.id === "recruitment-professional"));
  assert.equal(WORKFORCE_ROLES.some((role) => ["club-president", "club-director", "general-manager", "recruitment-scout"].includes(role.id)), false);
});

test("all hireable roles expose five career ranks", () => {
  for (const role of WORKFORCE_ROLES) assert.equal(role.rankTitles.length, 5);
  assert.equal(getCareerTitle("security", 5), "Security Manager");
  assert.equal(getCareerTitle("building-planner", 1), "Trade Apprentice");
});

test("facility assignment is restricted to the role's permitted facilities", () => {
  const valid = { id: "staff-1", roleId: "hospitality-staff", facilityId: "hotel", careerRank: 1, baseWeeklySalary: 800, active: true };
  assert.doesNotThrow(() => validateStaffAssignment(valid));
  assert.throws(() => validateStaffAssignment({ ...valid, facilityId: "merchandise-store" }), /cannot be assigned/);
});

test("weekly payroll increases with career rank using the configured base salary", () => {
  const junior = { id: "staff-1", roleId: "security", facilityId: "stadium", careerRank: 1, baseWeeklySalary: 1000, active: true };
  const senior = { ...junior, careerRank: 3 };
  assert.equal(calculateWeeklyPayroll([junior]), 1000);
  assert.equal(calculateWeeklyPayroll([senior]), 3000);
  assert.equal(calculateWeeklyPayroll([{ ...senior, active: false }]), 0);
});

test("promotion advances one rank and preserves employee assignment", () => {
  const staff = { id: "staff-1", roleId: "bartender", facilityId: "leagues-club", careerRank: 1, baseWeeklySalary: 700, active: true };
  assert.equal(promoteStaffMember(staff, 2).careerRank, 2);
  assert.throws(() => promoteStaffMember(staff, 4), /exactly one/);
});

test("security ranks progressively improve CCTV, guard and access-control profiles", () => {
  assert.equal(SECURITY_CAPABILITIES.length, 5);
  assert.equal(SECURITY_CAPABILITIES[0].cctvProfile, "basic");
  assert.equal(SECURITY_CAPABILITIES[4].cctvProfile, "integrated");
  assert.equal(SECURITY_CAPABILITIES[0].guardProfile, "small");
  assert.equal(SECURITY_CAPABILITIES[4].guardProfile, "maximum-configured");
});

test("building planner capacity is one, two and three concurrent projects at ranks 1, 3 and 5", () => {
  assert.equal(getBuildingProjectCapacity(1).maxConcurrentProjects, 1);
  assert.equal(getBuildingProjectCapacity(3).maxConcurrentProjects, 2);
  assert.equal(getBuildingProjectCapacity(5).maxConcurrentProjects, 3);
  assert.equal(getBuildingProjectCapacity(3).buildingPlannerSlots, 2);
});

test("new builds require configured cost, duration, rank and fanbase; upgrades use facility management", () => {
  const project = { id: "new-medical-centre", category: "facilities", title: "Medical Centre", price: 10000, buildTimeDays: 30, requiredFranchiseRank: 3, requiredFanbase: 2500, isUpgrade: false };
  assert.equal(canStartBuildingProject(project, 3, 2500, 1), true);
  assert.equal(canStartBuildingProject(project, 3, 2499, 1), false);
  assert.equal(canStartBuildingProject(project, 3, 2500, 2), false);
  assert.equal(canStartBuildingProject({ ...project, isUpgrade: true }, 3, 2500, 0), false);
  assert.equal(canStartBuildingProject({ ...project, price: 0 }, 3, 2500, 0), false);
});

test("workforce and facility effects cannot be applied to sporting or fantasy outcomes", () => {
  assert.throws(() => assertOperationalOnlyEffect("player attributes"), /cannot affect/);
  assert.throws(() => assertOperationalOnlyEffect("match result"), /cannot affect/);
  assert.doesNotThrow(() => assertOperationalOnlyEffect("venue operating efficiency"));
});

test("Building Planner has three catalogue categories and leaves unpriced projects unavailable", () => {
  assert.deepEqual([...new Set(BUILDING_CATALOGUE.map(item => item.category))].sort(), ["assets", "facilities", "infrastructure"]);
  const field = BUILDING_CATALOGUE.find(item => item.id === "main-field");
  assert.ok(field);
  assert.equal(canStartCatalogueProject(field, { franchiseRank: 1, fanbase: 0, plannerCount: 1, projects: [] }), false);
  assert.equal(field.price, null);
  assert.equal(field.buildTimeDays, null);
});

test("Building Planner staffing and project capacity increase at franchise ranks 1, 3 and 5", () => {
  assert.deepEqual(getBuildingPlannerCapacity(1), { plannerSlots: 1, activeProjectLimit: 1 });
  assert.deepEqual(getBuildingPlannerCapacity(3), { plannerSlots: 2, activeProjectLimit: 2 });
  assert.deepEqual(getBuildingPlannerCapacity(5), { plannerSlots: 3, activeProjectLimit: 3 });
});

test("Building Planner project lifecycle requires configured catalogue values and active capacity", () => {
  const entry = { id: "test-facility", category: "facilities", title: "Test Facility", description: "Test", price: 12000, buildTimeDays: 14, requiredFranchiseRank: 3, requiredFanbase: 2500, isUpgrade: false };
  const state = { franchiseRank: 3, fanbase: 2500, plannerCount: 2, projects: [] };
  assert.equal(canStartCatalogueProject(entry, state), true);
  const started = startBuildingProject(entry, state, "project-1");
  assert.equal(started.projects[0].status, "under-construction");
  assert.equal(completeBuildingProject(started, "project-1").projects[0].status, "completed");
  assert.equal(canStartCatalogueProject(entry, { ...state, projects: [started.projects[0], { ...started.projects[0], id: "project-2" }] }), false);
  assert.equal(canStartCatalogueProject({ ...entry, isUpgrade: true }, state), false);
});


test("Building Planner and Construction Studio use one canonical catalogue", () => {
  assert.equal(BUILDING_CATALOGUE.length, DFM_CATALOGUE.length);
  assert.equal(new Set(BUILDING_CATALOGUE.map(item => item.id)).size, BUILDING_CATALOGUE.length);
  assert.deepEqual(
    [...new Set(BUILDING_CATALOGUE.map(item => item.category))].sort(),
    ["assets", "facilities", "infrastructure"],
  );
  const assetNames = BUILDING_CATALOGUE.filter(item => item.category === "assets").map(item => item.title).sort();
  assert.deepEqual(assetNames, [
    "Entertainment Precinct", "Hotel", "Kids Playground", "Leagues Club",
    "Merchandise Store", "Motel", "Pub", "Residential Apartments",
  ].sort());
  assert.ok(BUILDING_CATALOGUE.every(item =>
    item.price === null && item.buildTimeDays === null
      && item.requiredFranchiseRank === null && item.requiredFanbase === null
  ), "Unapproved finance and unlock values must remain unavailable in the shared planner.");
});

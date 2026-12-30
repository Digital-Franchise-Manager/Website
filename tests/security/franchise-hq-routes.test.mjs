import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  FRANCHISE_HQ_ROUTES,
  isFranchiseHqPath,
  normaliseAppPath,
  resolveFranchiseHqRoute
} from "../../frontend/core/franchise/hqRoutes.ts";

test("Franchise HQ exposes the complete 21-module route register", () => {
  assert.equal(FRANCHISE_HQ_ROUTES.length, 21);
  assert.equal(new Set(FRANCHISE_HQ_ROUTES.map(route => route.id)).size, 21);
  assert.equal(new Set(FRANCHISE_HQ_ROUTES.map(route => route.label)).size, 21);
});

test("canonical HQ routes resolve and preserve preview status", () => {
  assert.equal(resolveFranchiseHqRoute("/hq")?.id, "dashboard");
  assert.equal(resolveFranchiseHqRoute("/hq/workforce")?.status, "implemented-preview");
  assert.equal(resolveFranchiseHqRoute("/hq/treasury")?.id, "treasury");
  assert.equal(resolveFranchiseHqRoute("/hq/administration")?.id, "administration");
  assert.equal(resolveFranchiseHqRoute("/hq/logo-studio")?.id, "logo-studio");
  assert.equal(resolveFranchiseHqRoute("/hq/logo-studio")?.status, "implemented-preview");
  assert.equal(resolveFranchiseHqRoute("/hq/stat-centre")?.id, "stat-centre");
  assert.equal(resolveFranchiseHqRoute("/hq/stat-centre")?.status, "implemented-preview");
  assert.equal(resolveFranchiseHqRoute("/hq/construction")?.status, "implemented-preview");
  assert.equal(resolveFranchiseHqRoute("/hq/construction/project-123")?.id, "construction");
});

test("parameterised detail routes resolve without accepting incomplete paths", () => {
  assert.equal(resolveFranchiseHqRoute("/hq/assets/asset-123")?.id, "assets");
  assert.equal(resolveFranchiseHqRoute("/hq/properties/property-123")?.id, "properties");
  assert.equal(resolveFranchiseHqRoute("/hq/construction/project-123")?.id, "construction");
  assert.equal(resolveFranchiseHqRoute("/hq/treasury/approvals/request-123")?.id, "treasury-approvals");
  assert.equal(resolveFranchiseHqRoute("/hq/properties"), null);
});

test("path normalisation handles trailing slashes and query strings", () => {
  assert.equal(normaliseAppPath("/hq/workforce/?tab=directory"), "/hq/workforce");
  assert.equal(resolveFranchiseHqRoute("/hq/workforce/?tab=directory")?.id, "workforce");
});

test("HQ path detection does not capture unrelated application routes", () => {
  assert.equal(isFranchiseHqPath("/hq/strategy"), true);
  assert.equal(isFranchiseHqPath("/stadium"), false);
  assert.equal(isFranchiseHqPath("/account"), false);
});

test("Stat Centre route renders its own protected workspace without Franchise Overview", async () => {
  const app = await readFile(new URL("../../frontend/core/app/App.tsx", import.meta.url), "utf8");
  assert.match(app, /hqRoute\?\.id === "stat-centre" \? <ProtectedRoute><StatCentre \/><\/ProtectedRoute>/);
  assert.match(app, /hqRoute\?\.id !== "logo-studio" && hqRoute\?\.id !== "stat-centre"/);
});


test("Construction route mounts the protected interactive 3D workspace", async () => {
  const app = await readFile(new URL("../../frontend/core/app/App.tsx", import.meta.url), "utf8");
  const studio = await readFile(new URL("../../frontend/core/franchise/ConstructionStudio.tsx", import.meta.url), "utf8");
  assert.match(app, /import ConstructionStudio from "\.\.\/franchise\/ConstructionStudio"/);
  assert.match(app, /hqRoute\?\.id === "construction" \? <ProtectedRoute><ConstructionStudio franchiseId=\{user\?\.id \?\? "authenticated-local-preview"\} \/><\/ProtectedRoute>/);
  assert.match(app, /Open 3D Construction &amp; Development/);
  assert.match(studio, /<ThreeConstructionViewport/);
  assert.match(studio, /dfm-rugby-facility-masterplan\.html/);
});

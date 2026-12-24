import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const navigation = await readFile(
  new URL("../../frontend/core/sports/drl/DrlCompetitionNavigation.tsx", import.meta.url),
  "utf8",
);
const gateway = await readFile(
  new URL("../../frontend/core/sports/drl/index.tsx", import.meta.url),
  "utf8",
);

test("DRL navigation defines all requested competition workspaces", () => {
  for (const label of [
    "Team View", "Matchups", "Fixture", "Live Match", "Results",
    "Standings", "Waivers / Trades", "Stats", "Match", "Venues", "Settings",
  ]) assert.ok(navigation.includes(`label: "${label}"`), `Missing navigation item: ${label}`);
});

test("Classic and Draft use explicit independent navigation modes", () => {
  assert.match(gateway, /DrlCompetitionNavigation mode="classic"/);
  assert.match(gateway, /DrlCompetitionNavigation mode="draft"/);
  assert.match(navigation, /DrlCompetitionMode = "classic" \\| "draft"/);
});

test("unconnected workspaces are labelled and do not fabricate competition data", () => {
  assert.match(navigation, /Integration pending/);
  assert.match(navigation, /No sample scores, player statistics, standings or transactions are being fabricated/);
});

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

const compact = (source) => source.replace(/\\s+/g, "");

test("DRL navigation defines all requested competition workspaces", () => {
  const source = compact(navigation);
  for (const label of [
    "Team View", "Matchups", "Fixture", "Live Match", "Results",
    "Standings", "Waivers / Trades", "Stats", "Match", "Venues", "Settings",
  ]) {
    assert.ok(source.includes('label:"' + label + '"'), "Missing navigation item: " + label);
  }
  assert.ok(source.includes('id:"team",label:"Team View"'));
});

test("Classic and Draft use explicit independent navigation modes", () => {
  const source = compact(gateway);
  assert.match(navigation, /DrlCompetitionMode\\s*=\\s*"classic"\\s*\\|\\s*"draft"/);
  assert.ok(source.includes('constmode=view==="classic"?"classic":"draft"'), "competition mode must derive from the selected gateway");
  assert.ok(source.includes("DrlCompetitionNavigationmode={mode}"), "navigation must receive the active competition mode");
  assert.ok(source.includes('mode==="classic"?<ClassicRoster/>:<DraftRoster/>'), "Team View must render the matching independent roster");
  assert.ok(source.includes('onClick={()=>changeView("classic")}'), "Classic entry must select Classic mode");
  assert.ok(source.includes('onClick={()=>changeView("draft")}'), "Draft entry must select Draft mode");
});

test("Team View is the default section and remains selectable", () => {
  const source = compact(gateway);
  const navSource = compact(navigation);
  assert.ok(source.includes('useState<DrlCompetitionSection>("team")'));
  assert.ok(navSource.includes('id:"team",label:"Team View"'));
  assert.ok(navSource.includes("onClick={()=>onChange(section.id)}"));
});

test("unconnected workspaces are labelled and do not fabricate competition data", () => {
  assert.match(navigation, /Integration pending/);
  assert.match(navigation, /No sample scores, player statistics, standings or transactions are being fabricated/);
});

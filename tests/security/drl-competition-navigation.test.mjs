import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const navigation = await readFile(new URL("../../frontend/core/sports/drl/DrlCompetitionNavigation.tsx", import.meta.url), "utf8");
const gateway = await readFile(new URL("../../frontend/core/sports/drl/index.tsx", import.meta.url), "utf8");
const compact = (source) => source.replace(/\s+/g, "");

test("DRL navigation defines all requested competition workspaces", () => {
  for (const label of [
    "Team View & Roster", "Match Centre", "Marketplace", "Standings", "Stat Centre", "Settings",
  ]) {
    assert.ok(navigation.includes('label: "' + label + '"'), "Missing primary navigation area: " + label);
  }
  assert.ok(navigation.includes('id: "team", label: "Team View & Roster"'));
  assert.ok(compact(navigation).includes("<span>Inbox</span>"));
});

test("Classic and Draft use explicit independent navigation modes", () => {
  const source = compact(gateway);
  assert.match(navigation, /DrlCompetitionMode\s*=\s*"classic"\s*\|\s*"draft"/);
  assert.ok(source.includes('constmode=view==="classic"?"classic":"draft"'));
  assert.ok(source.includes("DrlCompetitionNavigationmode={mode}"));
  assert.ok(source.includes('mode==="classic"?<ClassicRoster/>:<DraftRoster/>'));
  assert.ok(source.includes('onClick={()=>changeView("classic")}'));
  assert.ok(source.includes('onClick={()=>changeView("draft")}'));
});

test("Team View is the default section and remains selectable", () => {
  const source = compact(gateway);
  const navSource = navigation;
  assert.ok(source.includes('useState<DrlCompetitionSection>("team")'));
  assert.ok(navigation.includes('id: "team", label: "Team View & Roster"'));
  assert.ok(navSource.includes("onClick={() => onChange(target)"));
});

test("unconnected workspaces are labelled and do not fabricate competition data", () => {
  assert.match(navigation, /Integration pending/);
  assert.match(navigation, /No sample scores, player statistics, standings or transactions are being fabricated/);
});

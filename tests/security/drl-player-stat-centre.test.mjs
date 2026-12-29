import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../../frontend/core/sports/drl/players/DrlPlayerStatCentre.tsx", import.meta.url), "utf8");

test("player Stat Centre loads the authenticated shared JARVIS catalogue", () => {
  assert.match(source, /loadDrlPlayerCatalogue\(session, controller\.signal\)/);
  assert.match(source, /source boundary/i);
  assert.match(source, /setPlayers\(result\.players\)/);
});

test("player Stat Centre exposes the approved positional and club filters", () => {
  for (const position of ["WFB", "CTR", "HLF", "EDG", "MID", "HOK"]) assert.ok(source.includes('"'+position+'"'));
  assert.match(source, /All NRL clubs/);
  assert.match(source, /Search player name/);
});

test("player Stat Centre exposes approved metric columns without fabricating missing values", () => {
  for (const label of ["Average", "Total points", "Value", "TPC", "PPM", "BE"]) assert.ok(source.includes(label));
  assert.match(source, /Statistics source boundary/);
  assert.match(source, /not included in that response/);
  assert.match(source, /Awaiting statistics source/);
});

test("player Stat Centre supports reset, profiles and side-by-side comparison", () => {
  assert.match(source, /Reset filters/);
  assert.match(source, /Player comparison/);
  assert.match(source, /role="dialog"/);
  assert.match(source, /Match-by-match history/);
});

test("Draft Stat Centre does not render Classic-only price, TPC or BE metrics", () => {
  assert.match(source, /const showClassicPricing = mode !== "draft"/);
  assert.match(source, /showClassicPricing \? <><label><span>Minimum Classic value/);
  assert.match(source, /Classic pricing metrics are shown only in the Classic Stat Centre/);
});

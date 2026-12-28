import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("standalone masterplan selects a low-power profile for compact and touch devices", () => {
  assert.match(source, /matchMedia\('\(max-width: 700px\)'\)\.matches\|\|window\.matchMedia\('\(pointer: coarse\)'\)\.matches/);
  assert.match(source, /powerPreference:isCompactScreen\?'low-power':'high-performance'/);
  assert.match(source, /antialias:!isCompactScreen/);
});

test("mobile masterplan rendering caps pixel ratio and disables shadow rendering", () => {
  assert.match(source, /maxPixelRatio=isCompactScreen\?1\.15:1\.6/);
  assert.match(source, /renderer\.shadowMap\.enabled=!isCompactScreen/);
  assert.match(source, /sun\.castShadow=!isCompactScreen/);
});

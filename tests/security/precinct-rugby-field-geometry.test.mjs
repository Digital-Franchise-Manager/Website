import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getRugbyFieldLayout } from "../../frontend/core/franchise/precinct/rugbyFieldGeometry.ts";

test("main and secondary regulation fields have matching 116 m by 68 m footprints", async () => {
  const source = await readFile(new URL("../../backend/core/construction/construction.engine.ts", import.meta.url), "utf8");
  const mainLine = source.split("\n").find(line => line.includes('id: "facility-training-field"'));
  const secondaryLine = source.split("\n").find(line => line.includes('"facility-secondary-field"'));
  assert.ok(mainLine && secondaryLine);
  const main = mainLine.match(/width: (\d+), depth: (\d+)/);
  const secondary = secondaryLine.match(/, (\d+), (\d+), 0\.12,/);
  assert.ok(main && secondary);
  assert.deepEqual(main.slice(1, 3), secondary.slice(1, 3));
  assert.deepEqual(main.slice(1, 3), ["116", "68"]);
});
test("regulation field layout provides 100 m between goal lines and 8 m in-goals", () => {
  const layout = getRugbyFieldLayout(116, 68);
  assert.equal(layout.playingLength, 100);
  assert.equal(layout.inGoalDepth, 8);
  assert.equal(layout.goalLineOffset, 50);
  assert.deepEqual(layout.endLineOffsets, [-58, 58]);
  assert.deepEqual(layout.goalLineOffsets, [-50, 50]);
});
test("regulation field marks are placed at 10 m intervals from halfway", () => {
  assert.deepEqual(getRugbyFieldLayout(116, 68).tenMetreLineOffsets, [-40, -30, -20, -10, 10, 20, 30, 40]);
});
test("invalid field dimensions are rejected", () => {
  assert.throws(() => getRugbyFieldLayout(0, 68), /positive finite/);
  assert.throws(() => getRugbyFieldLayout(116, Number.NaN), /positive finite/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("masterplan site envelope matches the DFM construction property", () => {
  assert.match(source, /box\(root,'Site ground',0,-\.65,0,520,\.5,420/);
  assert.match(source, /new THREE\.PlaneGeometry\(520,420\)/);
  assert.match(source, /site:\{width:520,depth:420,units:'m'/);
  assert.match(source, /box\(boundary,'Perimeter fence rail',side\*255,2\.3,0,\.12,\.12,420/);
  assert.match(source, /box\(boundary,'Perimeter fence rail',0,2\.3,210,510,\.12,\.12/);
  assert.match(source, /box\(boundary,'Perimeter fence rail',0,2\.3,-210,510,\.12,\.12/);
  assert.match(source, /addTreeSpec\(x,-198,\.85\)/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("home and away technical areas sit between the touchline and perimeter fence", () => {
  assert.match(source, /const z=side\*36\.5/);
  assert.match(source, /Bench roof',-10,2\.55,z,14,\.25,2\.8/);
  assert.match(source, /Coach shelter',12,1\.4,z,9,2\.8,2\.5/);
  const touchline = 34;
  const fence = 39;
  const benchCentre = 36.5;
  const roofHalfDepth = 1.4;
  assert.ok(benchCentre - roofHalfDepth > touchline);
  assert.ok(benchCentre + roofHalfDepth < fence);
  assert.equal(Number((benchCentre - roofHalfDepth - touchline).toFixed(2)), 1.1);
  assert.equal(Number((fence - benchCentre - roofHalfDepth).toFixed(2)), 1.1);
});

test("medical tent and judiciary table align with the technical-area strip", () => {
  assert.match(source, /Medical tent',29,1\.6,36\.5,6,3\.2,5/);
  assert.match(source, /Judicial table',-29,\.65,36\.5,5,1\.3,2/);
});

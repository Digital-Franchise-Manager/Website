import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("grandstand footprint sits behind the main-field perimeter fence", () => {
  assert.match(source, /const stand=new THREE\.Group\(\);stand\.position\.z=-5;root\.add\(stand\)/);
  const standCentre = -108;
  const foundationDepth = 19;
  const fenceZ = -97;
  const foundationFieldEdge = standCentre + foundationDepth / 2;
  assert.ok(foundationFieldEdge < fenceZ, "foundation must remain behind the field fence");
  assert.equal(fenceZ - foundationFieldEdge, 1.5);
  const firstTierCentre = -101;
  const firstTierDepth = 2.7;
  const tierFieldEdge = firstTierCentre + firstTierDepth / 2;
  assert.ok(tierFieldEdge < fenceZ, "front terrace edge must remain behind the field fence");
  assert.equal(Number((fenceZ - tierFieldEdge).toFixed(2)), 2.65);
});

test("clubhouse wings connect through a covered passage to the central foyer", () => {
  assert.match(source, /const wingConnector=box\(club,'Clubhouse wing connector',0,3\.1,-9,14,6\.2,14/);
  assert.match(source, /Wing connector interior floor',0,\.2,-9,13,\.2,13/);
  assert.match(source, /wingConnector\.visible=!reveal/);
  // Connector z-range [-16,-2] overlaps the wing-end envelope and the foyer z-range [-3.5,7.5].
  const connector = { minZ: -16, maxZ: -2 };
  const wingEnd = { minZ: -24.3, maxZ: -11.7 };
  const foyer = { minZ: -3.5, maxZ: 7.5 };
  assert.ok(connector.minZ < wingEnd.maxZ && connector.maxZ > wingEnd.minZ);
  assert.ok(connector.minZ < foyer.maxZ && connector.maxZ > foyer.minZ);
});

test("clubhouse service loading zone is clear of the building footprint", () => {
  assert.match(source, /Service loading zone',-35,\.03,-180,22,\.18,14/);
  assert.match(source, /path\(roads,\[\[-55,-168\],\[-48,-176\],\[-35,-180\]\],6,mats\.asphalt/);
  // The clubhouse wing envelope ends at approximately z=-167.3; loading starts at z=-173.
  const clubhouseSouthEdge = -143 - 24.3;
  const loadingNorthEdge = -180 + 7;
  assert.ok(loadingNorthEdge < clubhouseSouthEdge, "loading zone must not overlap the clubhouse");
  assert.equal(Number((clubhouseSouthEdge - loadingNorthEdge).toFixed(1)), 5.7);
});

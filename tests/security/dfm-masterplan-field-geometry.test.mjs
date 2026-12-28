import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("both rugby league fields use the same regulation concept dimensions", () => {
  assert.match(source, /overallLength:116,width:68,playingLength:100,inGoal:8/);
  assert.match(source, /box\(g,name\+' field surface',0,-\.08,0,116,\.14,68/);
  assert.match(source, /makeField\('Main field',-58\);makeField\('Training field',58\);/);
  assert.match(source, /lineSeg\(g,-50,-34,-50,34/);
  assert.match(source, /lineSeg\(g,50,-34,50,34/);
  assert.match(source, /for\(const x of \[-50,50\]\)/);
});

test("each field has an 8 metre in-goal at both ends", () => {
  assert.match(source, /box\(g,'Left in-goal',-54,\.012,0,8,\.025,67\.7/);
  assert.match(source, /box\(g,'Right in-goal',54,\.012,0,8,\.025,67\.7/);
  assert.match(source, /FIELD_SPEC\.inGoal:8/);
});

test("the site model retains the 520 by 420 metre property envelope", () => {
  assert.match(source, /box\(root,'Site ground',0,-\.65,0,520,\.5,420/);
  assert.match(source, /site:\{width:520,depth:420,units:'m'/);
});

test("the two fields are served by eight floodlight towers, four per field", () => {
  assert.match(source, /for\(const cz of \[-58,58\]\)for\(const x of \[-49,49\]\)for\(const z of \[cz-40,cz\+40\]\)buildTower/);
  assert.match(source, /Floodlight mast',0,18,0,\.28,\.48,35/);
  assert.match(source, /for\(let i=0;i<8;i\+\+\)\{const l=box\(g,'Floodlight luminaire'/);
});

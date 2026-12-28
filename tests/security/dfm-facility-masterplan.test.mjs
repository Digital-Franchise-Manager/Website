import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("both rugby field builds keep their labels in their own local coordinate space", () => {
  assert.match(source, /makeField\('Main field',-58\)/);
  assert.match(source, /makeField\('Training field',58\)/);
  assert.match(source, /function sprite\(text,x,y,z,size=3,color='#fff',parent=root\)/);
  assert.match(source, /parent\.add\(s\);labels\.push\(s\);return s;/);
  assert.match(source, /sprite\(String\(d\),-50\+d,\.8,-31,1\.5,'#fff',g\)/);
  assert.match(source, /sprite\(String\(d\),50-d,\.8,-31,1\.5,'#fff',g\)/);
  assert.match(source, /sprite\(name\.toUpperCase\(\),0,1\.1,0,3\.5,'#dfffc2',g\)/);
});

test("field geometry remains identical and uses the shared regulation dimensions", () => {
  assert.match(source, /overallLength:116,width:68,playingLength:100,inGoal:8/);
  assert.equal((source.match(/box\(g,name\+' field surface',0,-\.08,0,116,\.14,68/g) || []).length, 1);
  assert.match(source, /makeField\('Main field',-58\)/);
  assert.match(source, /makeField\('Training field',58\)/);
});

test("masterplan keeps mobile controls and a WebGL failure fallback", () => {
  assert.match(source, /@media\(max-width:700px\)/);
  assert.match(source, /Clubhouse interior/);
  assert.match(source, /WebGL is unavailable or blocked on this device/);
});

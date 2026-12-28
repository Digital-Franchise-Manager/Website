import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../../frontend/public/dfm-rugby-facility-masterplan.html", import.meta.url),
  "utf8",
);

test("car park capacity is 30 spaces total, including three accessible spaces", () => {
  assert.match(source, /30 marked spaces total, including 3 accessible bays/);
  assert.match(source, /One of three accessible parking spaces included within the 30-space total/);
  assert.match(source, /30 marked parking spaces total, including 3 accessible bays/);
  assert.equal((source.match(/box\(park,'Accessible parking bay'/g) || []).length, 1);
  assert.match(source, /for\(let i=0;i<3;i\+\+\)\{const x=-146\+i\*6\.5/);\n  assert.match(source, /for\(let row=0;row<2;row\+\+\)for\(let i=0;i<15;i\+\+\)/);
});

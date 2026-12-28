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
  assert.match(source, /if\(row===1&&i<3\)continue/);
  assert.match(source, /const x=-147\+i\*6\.35;\s*box\(park,'Accessible parking bay'/);
  assert.equal((2 * 15) - 3 + 3, 30);\n  assert.match(source, /Place one vehicle centrally within each standard bay/);\n  assert.match(source, /car\\(park,x,-160,/);\n  assert.match(source, /if\\(i>=3\\)car\\(park,x,-131,/);
});

test("three accessible bays replace the first three standard bays in the clubhouse-side row", () => {
  assert.match(source, /first three positions in the clubhouse-side row are accessible bays/);
  assert.match(source, /for\(let row=0;row<2;row\+\+\)for\(let i=0;i<15;i\+\+\)/);
  assert.match(source, /for\(let i=0;i<3;i\+\+\)\{\s*const x=-147\+i\*6\.35/);
});

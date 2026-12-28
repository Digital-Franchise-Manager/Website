import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(
  new URL("../../frontend/core/franchise/ThreeConstructionViewport.tsx", import.meta.url),
  "utf8",
);

test("construction viewport selects a lower-cost render profile on mobile", () => {
  assert.match(source, /\(max-width: 768px\), \(pointer: coarse\)/);
  assert.match(source, /antialias: !isMobileRenderProfile/);
  assert.match(source, /powerPreference: isMobileRenderProfile \? "low-power" : "high-performance"/);
  assert.match(source, /isMobileRenderProfile \? 1\.15 : 1\.6/);
  assert.match(source, /renderer\.shadowMap\.enabled = !isMobileRenderProfile/);
});

test("construction viewport pauses animation while the document is backgrounded", () => {
  assert.match(source, /document\.addEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(source, /else cancelAnimationFrame\(frame\)/);
  assert.match(source, /document\.removeEventListener\("visibilitychange", onVisibilityChange\)/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const navigation = readFileSync(new URL("../../frontend/core/app/BottomNavigation.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../../frontend/core/app/App.tsx", import.meta.url), "utf8");

test("authenticated quick navigation contains exactly the four agreed destinations", () => {
  const ids = [...navigation.matchAll(/\{ id: "([^"]+)", label: "([^"]+)", path: "([^"]+)"/g)];
  assert.deepEqual(ids.map(([, id, label, path]) => [id, label, path]), [
    ["hq", "Franchise HQ", "/hq"],
    ["inbox", "Inbox", "/inbox"],
    ["match-centre", "Match Centre", "/match-centre"],
    ["competition", "Competition", "/competition"],
  ]);
  assert.equal(ids.length, 4);
});

test("quick navigation is rendered only inside the authenticated workspace shell", () => {
  assert.match(app, /<BottomNavigation activePath=\{activePath\} onNavigate=\{navigatePath\} \/>/);
  assert.match(app, /if \(!session\) return <PublicLanding \/>;/);
});

test("Competition opens the DRL competition gateway and Match Centre has an honest empty state", () => {
  assert.match(app, /if \(normalised === "\/competition"\) return "drl";/);
  assert.match(app, /if \(normalised === "\/match-centre"\) return "match-centre";/);
  assert.match(app, /No active live match is currently available in this workspace\./);
});

test("navigation exposes no permanent sidebar", () => {
  assert.doesNotMatch(navigation, /sidebar|aside/i);
  assert.match(navigation, /aria-label="Main navigation"/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, validateManifest } from "../../scripts/import-drl-player-photos.mjs";

test("parses quoted CSV values and escaped quotes", () => {
  const rows = parseCsv('player_id,first_name,last_name\n500002,Daniel,"O""Brien"\n');
  assert.equal(rows[0].last_name, 'O"Brien');
});

test("strips a UTF-8 BOM from the mapping CSV header", () => {
  const rows = parseCsv("\uFEFFplayer_id,target_object_path,mime_type,sha256\n500002,players/500002.webp,image/webp,aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n");
  assert.equal(rows[0].player_id, "500002");
});

test("validates the player photo manifest structure", () => {
  const rows = [{
    player_id: "500002",
    target_object_path: "players/500002.webp",
    mime_type: "image/webp",
    sha256: "a".repeat(64)
  }];
  assert.equal(validateManifest(rows), 1);
});

test("rejects duplicate IDs and unsafe object paths", () => {
  const base = { player_id: "500002", target_object_path: "players/500002.webp", mime_type: "image/webp", sha256: "a".repeat(64) };
  assert.throws(() => validateManifest([base, { ...base }]), /Duplicate player ID/);
  assert.throws(() => validateManifest([{ ...base, target_object_path: "../500002.webp" }]), /Invalid object path/);
});

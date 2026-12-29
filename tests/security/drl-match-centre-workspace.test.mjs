import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../../frontend/core/sports/drl/", import.meta.url);
const workspace = await readFile(new URL("DrlMatchCentre.tsx", root), "utf8");
const gateway = await readFile(new URL("index.tsx", root), "utf8");
const styles = await readFile(new URL("../../../styles/workspaces.css", root), "utf8");

test("Match Centre uses a dedicated workspace for all four match views", () => {
  assert.match(gateway, /DrlMatchCentre/);
  assert.match(gateway, /section=\{competitionSection\}/);
  for (const view of ['"fixture"', '"matchups"', '"live-match"', '"results"']) assert.ok(workspace.includes(view));
  assert.match(workspace, /aria-label="Match Centre sections"/);
});

test("Match Centre validates competition-scoped read models before rendering", () => {
  assert.match(workspace, /validateDrlReadModelEnvelope\(envelope\)/);
  assert.match(workspace, /envelope\.competitionId !== competitionId \|\| envelope\.mode !== mode/);
  assert.match(workspace, /stateMessage\(state\)/);
  assert.match(workspace, /No unverified data is displayed/);
});

test("Match Centre supports team and venue search, round filtering and reset", () => {
  assert.match(workspace, /Search teams or venues/);
  assert.match(workspace, /All rounds/);
  assert.ok(workspace.includes('setQuery(""); setRound("all");'));
});

test("Match Centre presents fixture metadata, scores, status and result publication", () => {
  for (const field of ["homeTeamId", "awayTeamId", "homeScore", "awayScore", "scheduledAt", "venueId", "publicationStatus"]) assert.ok(workspace.includes(field));
  assert.match(workspace, /drl-match-card-teams/);
  assert.match(workspace, /LIVE MATCH/);
  assert.doesNotMatch(workspace, /Math\\.random/);
});

test("Match Centre has responsive landscape and portrait stadium backgrounds", () => {
  assert.match(styles, /dfm_match_centre_landscape\.jpg/);
  assert.match(styles, /dfm_match_centre_portrait\.jpg/);
  assert.match(styles, /\.drl-match-card-grid/);
  assert.match(styles, /@media\(max-width:640px\)/);
});

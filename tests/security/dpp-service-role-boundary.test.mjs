import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);

test("service-role Supabase adapter is not re-exported by the shared DPP barrel", async () => {
  const barrel = await readFile(new URL("backend/core/sports/drl/shared/dual-positions/index.ts", root), "utf8");
  assert.doesNotMatch(barrel, /dual-position\.supabase\.repository/);
});

test("frontend source does not import the privileged DPP Supabase adapter", async () => {
  const files = [
    "frontend/core/sports/drl/classic/ClassicRoster.tsx",
    "frontend/core/sports/drl/draft/DraftRoster.tsx",
    "frontend/core/sports/drl/roster/roster.service.ts",
    "frontend/core/sports/drl/players/player-pool.service.ts"
  ];
  for (const file of files) {
    const source = await readFile(new URL(file, root), "utf8");
    assert.doesNotMatch(source, /dual-position\.supabase\.repository|SupabaseDppAssessmentRepository/);
  }
});

test("reviewer authorisation migration denies client access and enforces an active reviewer", async () => {
  const sql = await readFile(new URL("supabase/migrations/20261225000200_drl_dpp_reviewer_authorisation.sql", root), "utf8");
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /revoke all on public\.drl_dpp_reviewers from public, anon, authenticated/i);
  assert.match(sql, /r\.active = true/);
  assert.match(sql, /r\.revoked_at is null/);
  assert.match(sql, /raise exception 'dpp_reviewer_not_authorised'/);
});

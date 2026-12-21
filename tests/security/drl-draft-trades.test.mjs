import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const tradeMigration = await readFile(
  new URL("../../supabase/migrations/20261222130000_dfm_drl_draft_trades.sql", import.meta.url),
  "utf8",
);
const responseMigration = await readFile(
  new URL("../../supabase/migrations/20261222133000_dfm_drl_draft_trade_responses.sql", import.meta.url),
  "utf8",
);

test("Draft ownership and trade records enable RLS and deny anonymous access", () => {
  for (const table of ["dfm_drl_draft_player_ownership", "dfm_drl_draft_trade_proposals"]) {
    assert.match(tradeMigration, new RegExp(\`alter table public\\\\.\${table} enable row level security\`, "i"));
  }
  assert.match(tradeMigration, /from anon/i);
  assert.match(tradeMigration, /grant select on public\\.dfm_drl_draft_player_ownership/i);
});

test("trade acceptance is authenticated, recipient-only and season-lock aware", () => {
  assert.match(tradeMigration, /function public\\.dfm_drl_draft_accept_trade/i);
  assert.match(tradeMigration, /security definer\\s+set search_path = ''/i);
  assert.match(tradeMigration, /actor <> recipient_user/i);
  assert.match(tradeMigration, /season\\.trade_locked/i);
  assert.match(tradeMigration, /pg_advisory_xact_lock/i);
  assert.match(tradeMigration, /offered_player_not_owned/i);
  assert.match(tradeMigration, /requested_player_not_owned/i);
  assert.match(tradeMigration, /grant execute on function public\\.dfm_drl_draft_accept_trade\\(uuid\\) to authenticated/i);
});

test("trade response functions are restricted and do not reference Classic systems", () => {
  assert.match(responseMigration, /function public\\.dfm_drl_draft_decline_trade/i);
  assert.match(responseMigration, /function public\\.dfm_drl_draft_cancel_trade/i);
  assert.match(responseMigration, /function public\\.dfm_drl_draft_counter_trade/i);
  assert.match(responseMigration, /set search_path = ''/i);
  assert.doesNotMatch(tradeMigration + responseMigration, /drl_classic|classic_bank|classic_roster/i);
});

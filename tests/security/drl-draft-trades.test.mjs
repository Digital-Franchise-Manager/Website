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
const frontendTradeService = await readFile(
  new URL("../../frontend/core/sports/drl/draft/trades/draft-trades.service.ts", import.meta.url),
  "utf8",
);

test("Draft ownership and trade records enable RLS and deny anonymous access", () => {
  for (const table of ["dfm_drl_draft_player_ownership", "dfm_drl_draft_trade_proposals"]) {
    assert.ok(tradeMigration.includes(`alter table public.${table} enable row level security`));
  }
  assert.ok(tradeMigration.includes("from anon"));
  assert.ok(tradeMigration.includes("grant select on public.dfm_drl_draft_player_ownership"));
});

test("trade acceptance is authenticated, recipient-only and season-lock aware", () => {
  assert.ok(tradeMigration.includes("function public.dfm_drl_draft_accept_trade"));
  assert.ok(tradeMigration.includes("security definer"));
  assert.ok(tradeMigration.includes("set search_path = ''"));
  assert.ok(tradeMigration.includes("actor <> recipient_user"));
  assert.ok(tradeMigration.includes("season.trade_locked"));
  assert.ok(tradeMigration.includes("pg_advisory_xact_lock"));
  assert.ok(tradeMigration.includes("offered_player_not_owned"));
  assert.ok(tradeMigration.includes("requested_player_not_owned"));
  assert.ok(tradeMigration.includes("grant execute on function public.dfm_drl_draft_accept_trade(uuid) to authenticated"));
});

test("counter-offers reject duplicate and cross-side overlapping player IDs in SQL", () => {
  assert.match(
    responseMigration,
    /if\s+p_offered_player_ids\s*&&\s*p_requested_player_ids\s+then\s+raise exception 'duplicate_trade_player'/i,
  );
  assert.match(responseMigration, /count\(distinct value\)/i);
  assert.match(
    frontendTradeService,
    /const ids = \[\.\.\.input\.offeredPlayerIds, \.\.\.input\.requestedPlayerIds\];[\s\S]*new Set\(ids\)\.size !== ids\.length/,
  );
});

test("expired original trade is marked expired and cannot create a counter-offer", () => {
  assert.match(
    responseMigration,
    /if original\.expires_at <= pg_catalog\.now\(\) then[\s\S]*?set status = 'expired'[\s\S]*?return pg_catalog\.jsonb_build_object\('trade_id', original\.id, 'status', 'expired'\);/i,
  );
});

test("trade response functions are restricted and do not reference Classic systems", () => {
  assert.ok(responseMigration.includes("function public.dfm_drl_draft_decline_trade"));
  assert.ok(responseMigration.includes("function public.dfm_drl_draft_cancel_trade"));
  assert.ok(responseMigration.includes("function public.dfm_drl_draft_counter_trade"));
  assert.ok(responseMigration.includes("set search_path = ''"));
  assert.doesNotMatch(tradeMigration + responseMigration, /drl_classic|classic_bank|classic_roster/i);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync("supabase/migrations/20261222003400_dfm_coaches_lounge_messages.sql", "utf8");
const component = readFileSync("frontend/core/coaches-lounge/CoachesLounge.tsx", "utf8");
const service = readFileSync("frontend/core/coaches-lounge/coaches-lounge.service.ts", "utf8");

test("Coaches Lounge messages are protected by owner-scoped RLS", () => {
  assert.match(migration, /references auth\.users\(id\) on delete cascade/i);
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /user_id = \(select auth\.uid\(\)\)/i);
  assert.match(migration, /grant select on table public\.dfm_coaches_lounge_messages to authenticated/i);
  assert.match(migration, /grant update \(read_at, archived_at, action_status\)/i);
  assert.doesNotMatch(migration, /create policy[\s\S]{0,160}for insert/i);
});

test("authenticated message updates are scoped to the signed-in owner", () => {
  assert.match(service, /\.eq\("user_id", userId\)/);
  assert.match(service, /\.eq\("id", messageId\)/);
});

test("Coaches Lounge provides the agreed inbox views and message actions", () => {
  for (const label of ["Personal", "Franchise", "Action Required", "Archived", "History", "Coaching Recommendations", "Trade Requests", "League Updates"]) {
    assert.ok(component.includes(label), `Missing Coaches Lounge feature: ${label}`);
  }
  for (const action of ['action_status: "accepted"', 'action_status: "declined"', 'action_status: "countered"']) {
    assert.ok(component.includes(action), `Missing trade-request action: ${action}`);
  }
});

test("competition unread badges and mode indicators follow DFM rules", () => {
  assert.match(component, /competition\.unread > 9 \? "9\+"/);
  assert.match(component, /b\.unread - a\.unread/);
  assert.match(component, /cl-mode-mark/);
  assert.match(component, /cl-live-indicator/);
});

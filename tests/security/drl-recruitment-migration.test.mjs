import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(
  new URL("../../supabase/migrations/20261221000100_drl_recruitment.sql", import.meta.url),
  "utf8",
);

test("all recruitment tables enable row-level security and expose read-only client grants", () => {
  for (const table of [
    "drl_recruitment_departments",
    "drl_recruitment_memberships",
    "drl_recruitment_prospects",
    "drl_recruitment_audit",
  ]) {
    assert.ok(migration.includes(`alter table public.${table} enable row level security`));
    assert.ok(migration.includes(`revoke all on public.${table} from anon, authenticated`));
    assert.ok(migration.includes(`grant select on public.${table} to authenticated`));
  }
});

test("recruitment RPCs use a fixed search path and explicitly authenticate callers", () => {
  const functions = migration.split("create or replace function").slice(1);
  assert.equal(functions.length, 3);
  for (const fn of functions) {
    assert.ok(fn.includes("security definer set search_path = public, pg_temp"));
    assert.ok(fn.includes("auth.uid()"));
    assert.ok(fn.includes("authentication_required"));
  }
});

test("prospect operations require active recruitment membership and preserve target mode", () => {
  assert.ok(migration.includes("membership_role in ('OWNER','RECRUITMENT_STAFF')"));
  assert.ok(migration.includes("target_mode text not null check (target_mode in ('CLASSIC','DRAFT'))"));
  assert.ok(migration.includes("jsonb_build_object('target_mode', p_target_mode)"));
  assert.ok(migration.includes("jsonb_build_object('from', p.status, 'to', p_next_status, 'target_mode', p.target_mode)"));
});

test("recruitment RPC execution is limited to authenticated callers", () => {
  assert.ok(migration.includes("revoke all on function public.drl_recruitment_upgrade_role(uuid) from public, anon"));
  assert.ok(migration.includes("revoke all on function public.drl_recruitment_create_prospect(uuid,text,text,text,text) from public, anon"));
  assert.ok(migration.includes("revoke all on function public.drl_recruitment_transition_prospect(uuid,uuid,text) from public, anon"));
  assert.equal(migration.split("grant execute on function public.drl_recruitment_").length - 1, 3);
});

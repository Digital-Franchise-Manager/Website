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
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`));
    assert.match(migration, new RegExp(`revoke all on public\\.${table} from anon, authenticated`));
    assert.match(migration, new RegExp(`grant select on public\\.${table} to authenticated`));
  }
});

test("recruitment RPCs use a fixed search path and explicitly authenticate callers", () => {
  const functions = migration.match(/create or replace function[\\s\\S]*?\\$\\$;/g) ?? [];
  assert.equal(functions.length, 3);
  for (const fn of functions) {
    assert.match(fn, /security definer set search_path = public, pg_temp/i);
    assert.match(fn, /auth\\.uid\\(\\)/);
    assert.match(fn, /not authorised|authentication_required/i);
  }
});

test("prospect operations require active recruitment membership and preserve target mode", () => {
  assert.match(migration, /membership_role in \\('OWNER','RECRUITMENT_STAFF'\\)/);
  assert.match(migration, /target_mode text not null check \\(target_mode in \\('CLASSIC','DRAFT'\\)\\)/);
  assert.match(migration, /jsonb_build_object\\('target_mode', p_target_mode\\)/);
  assert.match(migration, /jsonb_build_object\\('from', p\\.status, 'to', p_next_status, 'target_mode', p\\.target_mode\\)/);
});

test("recruitment RPC execution is limited to authenticated callers", () => {
  assert.match(migration, /revoke all on function public\\.drl_recruitment_upgrade_role\\(uuid\\) from public, anon/i);
  assert.match(migration, /revoke all on function public\\.drl_recruitment_create_prospect\\(uuid,text,text,text,text\\) from public, anon/i);
  assert.match(migration, /revoke all on function public\\.drl_recruitment_transition_prospect\\(uuid,uuid,text\\) from public, anon/i);
  assert.equal((migration.match(/grant execute on function public\\.drl_recruitment_/g) ?? []).length, 3);
});

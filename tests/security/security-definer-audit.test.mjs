import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const auditSql = readFileSync(
  new URL("../../supabase/audit/read_only_security_audit.sql", import.meta.url),
  "utf8"
);

test("security-definer audit scopes function review to public-schema functions", () => {
  assert.match(auditSql, /p\.prosecdef/);
  assert.match(auditSql, /n\.nspname\s*=\s*'public'/);
  assert.match(auditSql, /p\.prokind\s*=\s*'f'/);
});

test("security-definer audit reports effective execute grants for API roles", () => {
  assert.match(auditSql, /has_function_privilege\('anon',\s*p\.oid,\s*'EXECUTE'\)/);
  assert.match(auditSql, /has_function_privilege\('authenticated',\s*p\.oid,\s*'EXECUTE'\)/);
  assert.match(auditSql, /has_function_privilege\('service_role',\s*p\.oid,\s*'EXECUTE'\)/);
});

test("security-definer audit exposes ownership, volatility and search-path settings", () => {
  assert.match(auditSql, /pg_get_userbyid\(p\.proowner\)/);
  assert.match(auditSql, /p\.provolatile/);
  assert.match(auditSql, /p\.proconfig/);
  assert.match(auditSql, /function_settings/);
});

test("security-definer audit surfaces authentication references for manual review", () => {
  assert.match(auditSql, /position\('auth\.uid' in pg_get_functiondef\(p\.oid\)\)/);
  assert.match(auditSql, /position\('auth\.jwt' in pg_get_functiondef\(p\.oid\)\)/);
  assert.match(auditSql, /function_definition_for_manual_review/);
});

test("foreign-key audit reports candidate leading-column indexes", () => {
  assert.match(auditSql, /pg_index/);
  assert.match(auditSql, /table_indexes_for_manual_coverage_review/);
});

test("security audit SQL remains read-only and does not alter production objects", () => {
  assert.doesNotMatch(auditSql, /\b(insert|update|delete|drop|alter|create|grant|revoke|truncate)\b/i);
  assert.match(auditSql, /SELECT statements only/i);
});

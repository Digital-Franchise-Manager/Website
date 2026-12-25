import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const manifest = JSON.parse(
  await readFile(new URL("../../supabase/migrations/hosted-manifest.json", import.meta.url), "utf8"),
);

test("hosted migration manifest preserves the observed 20-entry ledger", () => {
  assert.equal(manifest.migration_count, 20);
  assert.equal(manifest.migrations.length, manifest.migration_count);
  assert.equal(manifest.recovery_assessment.hosted_entries_total, manifest.migration_count);
  assert.ok(manifest.migrations.every((migration) => migration.applied_in_hosted_ledger === true));
});

test("hosted migration versions and names are unique and well-formed", () => {
  const versions = manifest.migrations.map(({ version }) => version);
  const names = manifest.migrations.map(({ name }) => name);

  assert.equal(new Set(versions).size, versions.length, "duplicate hosted migration version");
  assert.equal(new Set(names).size, names.length, "duplicate hosted migration name");
  for (const version of versions) assert.match(version, /^[0-9]{14}$/);
  for (const name of names) assert.match(name, /^[a-z0-9_]+$/);
});

test("unverified source classifications remain explicit and correctly counted", () => {
  const counts = manifest.migrations.reduce((result, migration) => {
    result[migration.source_file_status] = (result[migration.source_file_status] ?? 0) + 1;
    return result;
  }, {});

  assert.equal(counts.not_recovered, 9);
  assert.equal(counts.version_mismatch_unverified, 8);
  assert.equal(counts.filename_version_match_content_unverified, 3);
  assert.equal(manifest.recovery_assessment.verified_content_equivalence_count, 0);
  assert.equal(manifest.recovery_assessment.original_sql_files_found_for_first_nine, 0);
  assert.equal(manifest.recovery_assessment.hosted_versions_without_exact_local_migration_source_count, 17);
});

test("repository-only candidates are listed separately and never marked as hosted", () => {
  const candidates = manifest.repository_only_migrations;
  const hostedPaths = new Set(
    manifest.migrations.map(({ repository_path }) => repository_path).filter(Boolean),
  );

  assert.equal(candidates.length, 4);
  assert.equal(new Set(candidates.map(({ path }) => path)).size, candidates.length);
  for (const candidate of candidates) {
    assert.ok(candidate.path.startsWith("supabase/migrations/"));
    assert.match(candidate.path.slice("supabase/migrations/".length), /^[0-9]{14}_[a-z0-9_]+[.]sql$/);
    assert.equal(candidate.hosted_ledger_status, "not_present");
    assert.equal(hostedPaths.has(candidate.path), false);
  }
  assert.ok(
    candidates.some(({ path }) => path.endsWith("20261222020000_dfm_account_profile_date_of_birth.sql")),
    "date-of-birth candidate must remain explicitly un-applied",
  );
});

test("the manifest does not claim that production was repaired or changed", () => {
  assert.equal(manifest.production_modified, false);
  assert.equal(manifest.recovery_assessment.production_migrations_applied_or_repaired, 0);
  assert.equal(manifest.source_sql_recovered, false);
});

#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "drl-player-photos";
const PROVIDER = "nrl_fantasy";
const COMPETITION = "DRL";
const CONCURRENCY = 6;

export function parseCsv(source) {
  source = source.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch !== "\r") field += ch;
  }
  if (quoted) throw new Error("Mapping CSV contains an unterminated quoted field.");
  if (field.length || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  if (!header?.length) throw new Error("Mapping CSV is empty.");
  return body.filter(cells => cells.some(Boolean)).map(cells =>
    Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ""]))
  );
}

export function validateManifest(rows) {
  const ids = new Set(), paths = new Set();
  for (const row of rows) {
    if (!/^\d+$/.test(row.player_id ?? "")) throw new Error("Invalid external player ID in mapping CSV.");
    if (ids.has(row.player_id)) throw new Error(`Duplicate player ID in mapping CSV: ${row.player_id}`);
    if (!/^players\/[0-9]+\.webp$/.test(row.target_object_path ?? "")) throw new Error(`Invalid object path for player ${row.player_id}.`);
    if (paths.has(row.target_object_path)) throw new Error(`Duplicate object path: ${row.target_object_path}`);
    if (row.mime_type !== "image/webp") throw new Error(`Unsupported image MIME type for player ${row.player_id}.`);
    if (!/^([a-f0-9]{64})$/.test(row.sha256 ?? "")) throw new Error(`Invalid SHA-256 for player ${row.player_id}.`);
    ids.add(row.player_id); paths.add(row.target_object_path);
  }
  return rows.length;
}

async function eachLimit(items, limit, task) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      await task(items[index], index);
    }
  });
  await Promise.all(workers);
}

async function ensureBucket(admin) {
  const existing = await admin.storage.getBucket(BUCKET);
  if (!existing.error) {
    if (!existing.data.public) throw new Error(`Storage bucket '${BUCKET}' exists but is private. Refusing to change its access mode automatically.`);
    return;
  }
  const created = await admin.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: "1MB",
    allowedMimeTypes: ["image/webp"]
  });
  if (created.error && !/already exists|duplicate/i.test(created.error.message)) {
    throw new Error(`Could not create player photo bucket: ${created.error.message}`);
  }
  const verified = await admin.storage.getBucket(BUCKET);
  if (verified.error || !verified.data.public) throw new Error("Player photo bucket could not be verified as public-read.");
}

async function main() {
  const args = process.argv.slice(2);
  const valueAfter = (flag) => {
    const index = args.indexOf(flag);
    return index < 0 ? null : args[index + 1] ?? null;
  };
  const photoDir = valueAfter("--photos-dir");
  const mappingPath = valueAfter("--mapping-csv");
  const dryRun = args.includes("--dry-run");
  if (args.includes("--help") || !photoDir || !mappingPath) {
    console.log("Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-drl-player-photos.mjs --photos-dir <extracted-archive-root> --mapping-csv <player_photo_mapping.csv> [--dry-run]");
    return;
  }

  const source = await readFile(mappingPath, "utf8");
  const rows = parseCsv(source);
  validateManifest(rows);
  if (rows.length !== 567) throw new Error(`Expected 567 mapped photos; received ${rows.length}.`);

  const photoFiles = await Promise.all(rows.map(async row => {
    const filePath = path.resolve(photoDir, row.target_object_path);
    const bytes = await readFile(filePath);
    const metadata = await stat(filePath);
    const digest = createHash("sha256").update(bytes).digest("hex");
    if (metadata.size !== Number(row.file_size_bytes) || digest !== row.sha256) {
      throw new Error(`Photo integrity check failed for player ${row.player_id}.`);
    }
    return { ...row, bytes };
  }));

  if (dryRun) {
    console.log(JSON.stringify({ dryRun: true, validatedPhotos: photoFiles.length, bucket: BUCKET }, null, 2));
    return;
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in the local environment. Never put these values in the repository or frontend.");
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const providerRows = [];
  for (let offset = 0; offset < rows.length; offset += 100) {
    const ids = rows.slice(offset, offset + 100).map(row => row.player_id);
    const { data, error } = await admin.from("drl_player_provider_ids")
      .select("external_player_id,player_id")
      .eq("provider_code", PROVIDER)
      .in("external_player_id", ids);
    if (error) throw new Error(`Could not resolve player mappings: ${error.message}`);
    providerRows.push(...(data ?? []));
  }

  const byExternalId = new Map();
  for (const mapping of providerRows) {
    const list = byExternalId.get(mapping.external_player_id) ?? [];
    list.push(mapping.player_id);
    byExternalId.set(mapping.external_player_id, list);
  }
  const canonicalIds = new Set();
  for (const row of rows) {
    const matches = [...new Set(byExternalId.get(row.player_id) ?? [])];
    if (matches.length !== 1) throw new Error(`Player ${row.player_id} has ${matches.length} canonical DFM mappings; refusing import.`);
    canonicalIds.add(matches[0]);
  }

  const canonicalPlayers = [];
  const ids = [...canonicalIds];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const { data, error } = await admin.from("drl_players")
      .select("player_id,competition_code")
      .in("player_id", ids);
    if (error) throw new Error(`Could not verify canonical players: ${error.message}`);
    canonicalPlayers.push(...(data ?? []));
  }
  const validCanonicalIds = new Set(canonicalPlayers.filter(player => player.competition_code === COMPETITION).map(player => player.player_id));
  if (validCanonicalIds.size !== rows.length) throw new Error("Canonical player coverage did not match the 567-photo manifest; no upload started.");

  await ensureBucket(admin);

  const uploaded = [];
  await eachLimit(photoFiles, CONCURRENCY, async row => {
    const { error } = await admin.storage.from(BUCKET).upload(row.target_object_path, row.bytes, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true
    });
    if (error) throw new Error(`Upload failed for player ${row.player_id}: ${error.message}`);
    uploaded.push(row);
  });

  const failures = [];
  await eachLimit(uploaded, CONCURRENCY, async row => {
    const canonicalId = [...new Set(byExternalId.get(row.player_id))][0];
    const { data: publicData } = admin.storage.from(BUCKET).getPublicUrl(row.target_object_path);
    const { error } = await admin.from("drl_players")
      .update({
        photo_url: publicData.publicUrl,
        photo_source_code: "dfm_supabase_storage",
        photo_verified_at: new Date().toISOString()
      })
      .eq("player_id", canonicalId)
      .eq("competition_code", COMPETITION);
    if (error) failures.push({ externalPlayerId: row.player_id, message: error.message });
  });
  if (failures.length) throw new Error(`Uploaded ${uploaded.length} photos, but ${failures.length} player records failed to update: ${JSON.stringify(failures)}`);

  const { count, error: verifyError } = await admin.from("drl_players")
    .select("player_id", { count: "exact", head: true })
    .eq("competition_code", COMPETITION)
    .eq("photo_source_code", "dfm_supabase_storage");
  if (verifyError) throw new Error(`Upload completed but database verification failed: ${verifyError.message}`);
  if (count !== 567) throw new Error(`Upload completed but database verification found ${count} stored photo references, expected 567.`);

  console.log(JSON.stringify({ uploaded: uploaded.length, databasePhotoReferences: count, bucket: BUCKET }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}

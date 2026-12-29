# DRL player photo import

The Classic Cup player-photo archive is imported into Supabase Storage by a one-time local admin script. Image binaries and service credentials must never be committed to Git.

## Inputs

- Extract `drl_classic_cup_player_photos_matched.zip` locally. The extraction root must contain `players/<external-player-id>.webp`.
- Keep `player_photo_mapping.csv` alongside the extracted archive.
- The manifest contains 567 photos with expected MIME type, byte size, object path, and SHA-256 checksum.

## Dry run

Set no credentials for the dry run:

```bash
node scripts/import-drl-player-photos.mjs \
  --photos-dir ./path/to/extracted-archive \
  --mapping-csv ./path/to/player_photo_mapping.csv \
  --dry-run
```

The script validates every image against its manifest before connecting to Supabase.

## Upload

Run locally from the repository root. Supply credentials through the local shell environment or a local secret manager. Do not paste credentials into chat, commit them, or place them in a `VITE_*` variable.

```bash
SUPABASE_URL="..." \
SUPABASE_SERVICE_ROLE_KEY="..." \
node scripts/import-drl-player-photos.mjs \
  --photos-dir ./path/to/extracted-archive \
  --mapping-csv ./path/to/player_photo_mapping.csv
```

The script:
1. Validates all 567 image files and checks SHA-256 and file sizes.
2. Resolves each external NRL Fantasy ID through `drl_player_provider_ids`.
3. Requires exactly one canonical DRL player match per image.
4. Creates or verifies the public-read, service-role-write `drl-player-photos` bucket.
5. Uploads images idempotently to `players/<external-player-id>.webp`.
6. Updates `drl_players.photo_url`, `photo_source_code`, and `photo_verified_at`.
7. Verifies 567 database records reference imported photos.

The 21 players without supplied images are not changed by this importer and should use the application's black silhouette fallback.

## Access and operational notes

Player portraits are public display assets, so the bucket is public-read. No client write policy is created; writes are performed with the service-role key by this local admin script. The service-role key bypasses RLS and must remain local and secret. The script refuses to change an existing private bucket's visibility automatically.

A successful import requires the supplied photo-use rights to permit DFM hosting and display. The importer does not establish those rights.

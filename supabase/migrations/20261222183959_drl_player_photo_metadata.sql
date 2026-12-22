alter table public.drl_players
  add column if not exists photo_url text,
  add column if not exists profile_url text,
  add column if not exists photo_source_code text,
  add column if not exists photo_verified_at timestamptz;

create index if not exists drl_players_photo_source_idx
  on public.drl_players (photo_source_code)
  where photo_url is not null;

comment on column public.drl_players.photo_url is
  'Official public NRL or club-hosted player profile image URL; source image remains hosted by its publisher.';
comment on column public.drl_players.profile_url is
  'Official public NRL player profile page URL.';

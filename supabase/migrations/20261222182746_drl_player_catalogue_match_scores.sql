-- DRL shared player catalogue and historical fantasy-score records.
-- This schema is intentionally private to backend/service-role access until
-- source reuse rights and publication scope are approved. No Cloudflare or
-- application deployment is part of this migration.

create table if not exists public.drl_players (
  player_id text primary key check (length(trim(player_id)) between 1 and 128),
  display_name text not null check (length(trim(display_name)) between 1 and 200),
  competition_code text not null default 'DRL',
  active_from timestamptz not null,
  active_to timestamptz,
  created_at timestamptz not null default now(),
  check (active_to is null or active_to >= active_from)
);

create table if not exists public.drl_player_provider_ids (
  provider_code text not null,
  external_player_id text not null,
  player_id text not null references public.drl_players(player_id) on delete restrict,
  effective_from timestamptz not null,
  effective_to timestamptz,
  source_revision text not null,
  primary key (provider_code, external_player_id, effective_from),
  check (effective_to is null or effective_to >= effective_from)
);

create table if not exists public.drl_matches (
  match_id text primary key,
  provider_code text not null,
  provider_match_id text not null,
  season integer not null,
  round_number integer not null check (round_number > 0),
  home_squad_id text not null,
  away_squad_id text not null,
  kickoff_at timestamptz not null,
  match_status text not null,
  venue_name text,
  home_squad_name text,
  away_squad_name text,
  source_revision text not null,
  unique (provider_code, provider_match_id),
  unique (provider_code, season, round_number, home_squad_id),
  unique (provider_code, season, round_number, away_squad_id)
);

create table if not exists public.drl_player_match_fantasy_scores (
  player_id text not null references public.drl_players(player_id) on delete restrict,
  match_id text not null references public.drl_matches(match_id) on delete restrict,
  round_number integer not null check (round_number > 0),
  fantasy_points integer not null,
  provider_rank integer check (provider_rank is null or provider_rank > 0),
  provider_code text not null,
  source_revision text not null,
  captured_at timestamptz not null,
  primary key (player_id, match_id, source_revision)
);

create table if not exists public.drl_player_positions (
  player_id text not null references public.drl_players(player_id) on delete restrict,
  position_code text not null,
  effective_from timestamptz not null,
  effective_to timestamptz,
  source_code text not null,
  source_revision text not null,
  primary key (player_id, position_code, effective_from),
  check (effective_to is null or effective_to >= effective_from)
);

create table if not exists public.drl_player_status_history (
  player_id text not null references public.drl_players(player_id) on delete restrict,
  status text not null,
  effective_from timestamptz not null,
  effective_to timestamptz,
  source_code text not null,
  source_revision text not null,
  primary key (player_id, effective_from),
  check (effective_to is null or effective_to >= effective_from)
);

create table if not exists public.drl_player_club_history (
  player_id text not null references public.drl_players(player_id) on delete restrict,
  club_code text not null,
  effective_from timestamptz not null,
  effective_to timestamptz,
  source_code text not null,
  source_revision text not null,
  primary key (player_id, effective_from),
  check (effective_to is null or effective_to >= effective_from)
);

create table if not exists public.drl_provider_sources (
  source_code text primary key,
  source_name text not null,
  source_uri text,
  licence_reference text,
  approved_for_import boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.drl_provider_batches (
  batch_id uuid primary key default gen_random_uuid(),
  source_code text not null references public.drl_provider_sources(source_code),
  source_revision text not null,
  captured_at timestamptz not null,
  effective_at timestamptz not null,
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  unique (source_code, source_revision)
);

create index if not exists drl_player_match_scores_round_idx
  on public.drl_player_match_fantasy_scores (round_number, match_id);
create index if not exists drl_player_match_scores_player_idx
  on public.drl_player_match_fantasy_scores (player_id, round_number);
create index if not exists drl_matches_season_round_idx
  on public.drl_matches (season, round_number);

alter table public.drl_players enable row level security;
alter table public.drl_player_provider_ids enable row level security;
alter table public.drl_matches enable row level security;
alter table public.drl_player_match_fantasy_scores enable row level security;
alter table public.drl_player_positions enable row level security;
alter table public.drl_player_status_history enable row level security;
alter table public.drl_player_club_history enable row level security;
alter table public.drl_provider_sources enable row level security;
alter table public.drl_provider_batches enable row level security;

-- Staged import only: no browser/API role can read or mutate this dataset.
revoke all on public.drl_players, public.drl_player_provider_ids, public.drl_matches,
  public.drl_player_match_fantasy_scores, public.drl_player_positions,
  public.drl_player_status_history, public.drl_player_club_history,
  public.drl_provider_sources, public.drl_provider_batches
  from public, anon, authenticated;

grant all on public.drl_players, public.drl_player_provider_ids, public.drl_matches,
  public.drl_player_match_fantasy_scores, public.drl_player_positions,
  public.drl_player_status_history, public.drl_player_club_history,
  public.drl_provider_sources, public.drl_provider_batches to service_role;

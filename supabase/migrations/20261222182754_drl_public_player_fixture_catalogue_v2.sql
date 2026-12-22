-- Public NRL Fantasy catalogue extension: squads, rounds, fixture metadata,
-- player availability/pricing and historical price snapshots.

create table if not exists public.drl_squads (
  squad_id text primary key,
  full_name text not null,
  short_name text not null,
  abbreviation text not null,
  source_code text not null,
  source_revision text not null
);

create table if not exists public.drl_rounds (
  season integer not null,
  round_number integer not null check (round_number > 0),
  round_status text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  bye_squad_ids jsonb not null default '[]'::jsonb,
  is_bye boolean not null default false,
  is_final boolean not null default false,
  source_code text not null,
  source_revision text not null,
  primary key (season, round_number),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

alter table public.drl_players
  add column if not exists current_squad_id text,
  add column if not exists original_squad_id text,
  add column if not exists transfer_round integer,
  add column if not exists current_price integer,
  add column if not exists provider_status text,
  add column if not exists is_bye boolean not null default false,
  add column if not exists is_locked boolean not null default false;

alter table public.drl_matches
  add column if not exists fixture_number integer,
  add column if not exists venue_id text,
  add column if not exists home_score integer,
  add column if not exists away_score integer,
  add column if not exists is_postponed boolean not null default false;

create table if not exists public.drl_player_price_history (
  player_id text not null references public.drl_players(player_id) on delete restrict,
  season integer not null,
  round_number integer not null check (round_number > 0),
  price integer not null check (price >= 0),
  source_code text not null,
  source_revision text not null,
  primary key (player_id, season, round_number)
);

create index if not exists drl_players_current_squad_idx
  on public.drl_players (current_squad_id);
create index if not exists drl_player_price_history_round_idx
  on public.drl_player_price_history (season, round_number);

alter table public.drl_squads enable row level security;
alter table public.drl_rounds enable row level security;
alter table public.drl_player_price_history enable row level security;

revoke all on public.drl_squads, public.drl_rounds, public.drl_player_price_history
  from public, anon, authenticated;
grant all on public.drl_squads, public.drl_rounds, public.drl_player_price_history
  to service_role;

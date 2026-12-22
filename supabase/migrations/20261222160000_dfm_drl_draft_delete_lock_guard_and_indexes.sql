-- Correct DELETE handling in Draft lock triggers and cover Draft foreign keys with indexes.
create or replace function public.dfm_guard_drl_draft_membership_lock()
returns trigger
language plpgsql
set search_path = ''
as $fn$
declare
  target_league uuid;
begin
  target_league := case when tg_op = 'DELETE' then old.league_id else new.league_id end;

  if exists (
    select 1 from public.dfm_drl_draft_seasons s
     where s.league_id = target_league and s.status = 'active'
  ) then
    raise exception 'Draft league membership is locked while a season is active'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$fn$;

create or replace function public.dfm_guard_drl_draft_participation_lock()
returns trigger
language plpgsql
set search_path = ''
as $fn$
declare
  target_season uuid;
begin
  target_season := case when tg_op = 'DELETE' then old.season_id else new.season_id end;

  if exists (
    select 1 from public.dfm_drl_draft_seasons s
     where s.id = target_season and s.status = 'active'
  ) then
    raise exception 'Draft season participation is locked after the season starts'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$fn$;

create index if not exists dfm_drl_draft_leagues_created_by_idx
  on public.dfm_drl_draft_leagues(created_by);
create index if not exists dfm_drl_draft_memberships_franchise_user_idx
  on public.dfm_drl_draft_memberships(franchise_user_id);
create index if not exists dfm_drl_draft_participation_membership_league_idx
  on public.dfm_drl_draft_participation(membership_id, league_id);
create index if not exists dfm_drl_draft_participation_season_league_idx
  on public.dfm_drl_draft_participation(season_id, league_id);
create index if not exists dfm_drl_draft_ownership_membership_league_idx
  on public.dfm_drl_draft_player_ownership(membership_id, league_id);
create index if not exists dfm_drl_draft_ownership_season_league_idx
  on public.dfm_drl_draft_player_ownership(season_id, league_id);
create index if not exists dfm_drl_draft_trade_countered_by_idx
  on public.dfm_drl_draft_trade_proposals(countered_by_trade_id)
  where countered_by_trade_id is not null;
create index if not exists dfm_drl_draft_trade_recipient_league_idx
  on public.dfm_drl_draft_trade_proposals(recipient_membership_id, league_id);
create index if not exists dfm_drl_draft_trade_season_league_idx
  on public.dfm_drl_draft_trade_proposals(season_id, league_id);
create index if not exists dfm_drl_draft_trade_sender_league_idx
  on public.dfm_drl_draft_trade_proposals(sender_membership_id, league_id);

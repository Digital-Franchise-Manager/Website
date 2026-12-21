-- Close Draft lifecycle insert gaps and correct ownership policy qualification.

drop policy if exists "Active Draft participants can read current season ownership"
  on public.dfm_drl_draft_player_ownership;

create policy "Active Draft participants can read current season ownership"
on public.dfm_drl_draft_player_ownership for select to authenticated
using (
  exists (
    select 1
      from public.dfm_drl_draft_memberships m
      join public.dfm_drl_draft_participation p
        on p.membership_id = m.id and p.league_id = m.league_id
     where m.id = dfm_drl_draft_player_ownership.membership_id
       and m.user_id = (select auth.uid())
       and m.status = 'active'
       and p.season_id = dfm_drl_draft_player_ownership.season_id
       and p.status = 'registered'
  )
  or exists (
    select 1
      from public.dfm_drl_draft_leagues l
     where l.id = dfm_drl_draft_player_ownership.league_id
       and l.created_by = (select auth.uid())
  )
);

create or replace function public.dfm_guard_drl_draft_membership_lock()
returns trigger
language plpgsql
set search_path = ''
as $fn$
declare
  target_league uuid;
begin
  target_league := new.league_id;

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

drop trigger if exists dfm_drl_draft_membership_lock on public.dfm_drl_draft_memberships;
create trigger dfm_drl_draft_membership_lock
before insert or update or delete on public.dfm_drl_draft_memberships
for each row execute function public.dfm_guard_drl_draft_membership_lock();

create or replace function public.dfm_guard_drl_draft_participation_lock()
returns trigger
language plpgsql
set search_path = ''
as $fn$
declare
  target_season uuid;
begin
  target_season := new.season_id;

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

drop trigger if exists dfm_drl_draft_participation_lock on public.dfm_drl_draft_participation;
create trigger dfm_drl_draft_participation_lock
before insert or update or delete on public.dfm_drl_draft_participation
for each row execute function public.dfm_guard_drl_draft_participation_lock();

create or replace function public.dfm_drl_draft_accept_trade(p_trade_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  trade public.dfm_drl_draft_trade_proposals%rowtype;
  season public.dfm_drl_draft_seasons%rowtype;
  sender_user uuid;
  recipient_user uuid;
  player_id text;
  sender_count integer;
  recipient_count integer;
begin
  if actor is null then raise exception 'authentication_required' using errcode = '28000'; end if;

  select * into trade from public.dfm_drl_draft_trade_proposals where id = p_trade_id for update;
  if not found then raise exception 'trade_not_found' using errcode = 'P0002'; end if;
  if trade.status <> 'pending' then raise exception 'trade_not_pending' using errcode = '55000'; end if;

  if cardinality(trade.offered_player_ids) <>
       (select count(distinct value)::integer from unnest(trade.offered_player_ids) as value)
     or cardinality(trade.requested_player_ids) <>
       (select count(distinct value)::integer from unnest(trade.requested_player_ids) as value)
     or trade.offered_player_ids && trade.requested_player_ids then
    raise exception 'duplicate_trade_player' using errcode = '23514';
  end if;

  select user_id into sender_user from public.dfm_drl_draft_memberships
   where id = trade.sender_membership_id and league_id = trade.league_id and status = 'active';
  select user_id into recipient_user from public.dfm_drl_draft_memberships
   where id = trade.recipient_membership_id and league_id = trade.league_id and status = 'active';
  if sender_user is null or recipient_user is null or actor <> recipient_user then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  select * into season from public.dfm_drl_draft_seasons
   where id = trade.season_id and league_id = trade.league_id for update;
  if not found or season.status <> 'active' or season.trade_locked then
    raise exception 'draft_trade_lockout' using errcode = '55000';
  end if;
  if trade.expires_at <= pg_catalog.now() then
    update public.dfm_drl_draft_trade_proposals
       set status = 'expired', responded_at = pg_catalog.now()
     where id = trade.id;
    return pg_catalog.jsonb_build_object('trade_id', trade.id, 'status', 'expired');
  end if;

  if not exists (
    select 1 from public.dfm_drl_draft_participation p
     where p.season_id = trade.season_id and p.membership_id = trade.sender_membership_id and p.status = 'registered'
  ) or not exists (
    select 1 from public.dfm_drl_draft_participation p
     where p.season_id = trade.season_id and p.membership_id = trade.recipient_membership_id and p.status = 'registered'
  ) then
    raise exception 'trade_participant_not_registered' using errcode = '55000';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(trade.season_id::text, 0));

  foreach player_id in array trade.offered_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = trade.season_id and o.league_id = trade.league_id
         and o.membership_id = trade.sender_membership_id
         and o.player_id = player_id and o.released_at is null
    ) then raise exception 'offered_player_not_owned' using errcode = '23514'; end if;
  end loop;

  foreach player_id in array trade.requested_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = trade.season_id and o.league_id = trade.league_id
         and o.membership_id = trade.recipient_membership_id
         and o.player_id = player_id and o.released_at is null
    ) then raise exception 'requested_player_not_owned' using errcode = '23514'; end if;
  end loop;

  if season.max_roster_size is not null then
    select count(*) into sender_count from public.dfm_drl_draft_player_ownership
     where season_id = trade.season_id and membership_id = trade.sender_membership_id and released_at is null;
    select count(*) into recipient_count from public.dfm_drl_draft_player_ownership
     where season_id = trade.season_id and membership_id = trade.recipient_membership_id and released_at is null;
    if sender_count - cardinality(trade.offered_player_ids) + cardinality(trade.requested_player_ids) > season.max_roster_size
       or recipient_count - cardinality(trade.requested_player_ids) + cardinality(trade.offered_player_ids) > season.max_roster_size then
      raise exception 'trade_roster_limit_exceeded' using errcode = '23514';
    end if;
  end if;

  update public.dfm_drl_draft_player_ownership set released_at = pg_catalog.now()
   where season_id = trade.season_id and membership_id = trade.sender_membership_id
     and player_id = any(trade.offered_player_ids) and released_at is null;
  update public.dfm_drl_draft_player_ownership set released_at = pg_catalog.now()
   where season_id = trade.season_id and membership_id = trade.recipient_membership_id
     and player_id = any(trade.requested_player_ids) and released_at is null;

  insert into public.dfm_drl_draft_player_ownership(league_id, season_id, membership_id, player_id)
  select trade.league_id, trade.season_id, trade.recipient_membership_id, unnest(trade.offered_player_ids)
  union all
  select trade.league_id, trade.season_id, trade.sender_membership_id, unnest(trade.requested_player_ids);

  update public.dfm_drl_draft_trade_proposals
     set status = 'accepted', responded_at = pg_catalog.now(), accepted_at = pg_catalog.now()
   where id = trade.id;

  return pg_catalog.jsonb_build_object('trade_id', trade.id, 'status', 'accepted');
end;
$fn$;

revoke all on function public.dfm_drl_draft_accept_trade(uuid) from public, anon;
grant execute on function public.dfm_drl_draft_accept_trade(uuid) to authenticated;

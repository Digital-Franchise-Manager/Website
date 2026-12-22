-- Draft trade decline, cancellation and counter-offer lifecycle.
-- All transitions are authenticated, season-scoped and Draft-only.

create or replace function public.dfm_drl_draft_decline_trade(p_trade_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  trade public.dfm_drl_draft_trade_proposals%rowtype;
  recipient_user uuid;
begin
  if actor is null then raise exception 'authentication_required' using errcode = '28000'; end if;
  select * into trade from public.dfm_drl_draft_trade_proposals where id = p_trade_id for update;
  if not found then raise exception 'trade_not_found' using errcode = 'P0002'; end if;
  if trade.status <> 'pending' then raise exception 'trade_not_pending' using errcode = '55000'; end if;

  select user_id into recipient_user
    from public.dfm_drl_draft_memberships
   where id = trade.recipient_membership_id
     and league_id = trade.league_id
     and status = 'active';
  if recipient_user is distinct from actor then raise exception 'not_authorised' using errcode = '42501'; end if;

  update public.dfm_drl_draft_trade_proposals
     set status = 'declined', responded_at = pg_catalog.now()
   where id = trade.id;

  return pg_catalog.jsonb_build_object('trade_id', trade.id, 'status', 'declined');
end;
$fn$;

create or replace function public.dfm_drl_draft_cancel_trade(p_trade_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  trade public.dfm_drl_draft_trade_proposals%rowtype;
  sender_user uuid;
begin
  if actor is null then raise exception 'authentication_required' using errcode = '28000'; end if;
  select * into trade from public.dfm_drl_draft_trade_proposals where id = p_trade_id for update;
  if not found then raise exception 'trade_not_found' using errcode = 'P0002'; end if;
  if trade.status <> 'pending' then raise exception 'trade_not_pending' using errcode = '55000'; end if;

  select user_id into sender_user
    from public.dfm_drl_draft_memberships
   where id = trade.sender_membership_id
     and league_id = trade.league_id
     and status = 'active';
  if sender_user is distinct from actor then raise exception 'not_authorised' using errcode = '42501'; end if;

  update public.dfm_drl_draft_trade_proposals
     set status = 'cancelled', responded_at = pg_catalog.now()
   where id = trade.id;

  return pg_catalog.jsonb_build_object('trade_id', trade.id, 'status', 'cancelled');
end;
$fn$;

create or replace function public.dfm_drl_draft_counter_trade(
  p_trade_id uuid,
  p_offered_player_ids text[],
  p_requested_player_ids text[],
  p_expires_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  actor uuid := auth.uid();
  original public.dfm_drl_draft_trade_proposals%rowtype;
  season public.dfm_drl_draft_seasons%rowtype;
  counter_id uuid;
  actor_membership_id uuid;
  other_membership_id uuid;
  player_id text;
begin
  if actor is null then raise exception 'authentication_required' using errcode = '28000'; end if;
  if coalesce(cardinality(p_offered_player_ids), 0) = 0
     or coalesce(cardinality(p_requested_player_ids), 0) = 0
     or p_expires_at is null or p_expires_at <= pg_catalog.now() then
    raise exception 'invalid_counter_offer' using errcode = '23514';
  end if;
  if cardinality(p_offered_player_ids) <>
       (select count(distinct value)::integer from unnest(p_offered_player_ids) as value)
     or cardinality(p_requested_player_ids) <>
       (select count(distinct value)::integer from unnest(p_requested_player_ids) as value) then
    raise exception 'duplicate_trade_player' using errcode = '23514';
  end if;
  -- A player cannot be offered by both sides of the same counter-proposal.
  if p_offered_player_ids && p_requested_player_ids then
    raise exception 'duplicate_trade_player' using errcode = '23514';
  end if;

  select * into original
    from public.dfm_drl_draft_trade_proposals
   where id = p_trade_id
   for update;
  if not found then raise exception 'trade_not_found' using errcode = 'P0002'; end if;
  if original.status <> 'pending' then raise exception 'trade_not_pending' using errcode = '55000'; end if;

  select id into actor_membership_id
    from public.dfm_drl_draft_memberships
   where id = original.recipient_membership_id
     and user_id = actor and status = 'active';
  if actor_membership_id is null then raise exception 'not_authorised' using errcode = '42501'; end if;

  other_membership_id := original.sender_membership_id;
  select * into season
    from public.dfm_drl_draft_seasons
   where id = original.season_id and league_id = original.league_id
   for update;
  if not found or season.status <> 'active' or season.trade_locked then
    raise exception 'draft_trade_lockout' using errcode = '55000';
  end if;

  -- Expire the original proposal without raising: an exception would roll
  -- back the status update and leave the expired proposal counterable.
  if original.expires_at <= pg_catalog.now() then
    update public.dfm_drl_draft_trade_proposals
       set status = 'expired', responded_at = pg_catalog.now()
     where id = original.id;
    return pg_catalog.jsonb_build_object('trade_id', original.id, 'status', 'expired');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(original.season_id::text, 0));

  foreach player_id in array p_offered_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = original.season_id
         and o.membership_id = actor_membership_id
         and o.player_id = player_id
         and o.released_at is null
    ) then raise exception 'offered_player_not_owned' using errcode = '23514'; end if;
  end loop;

  foreach player_id in array p_requested_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = original.season_id
         and o.membership_id = other_membership_id
         and o.player_id = player_id
         and o.released_at is null
    ) then raise exception 'requested_player_not_owned' using errcode = '23514'; end if;
  end loop;

  insert into public.dfm_drl_draft_trade_proposals(
    league_id, season_id, sender_membership_id, recipient_membership_id,
    offered_player_ids, requested_player_ids, expires_at, countered_by_trade_id
  ) values (
    original.league_id, original.season_id, actor_membership_id, other_membership_id,
    p_offered_player_ids, p_requested_player_ids, p_expires_at, original.id
  ) returning id into counter_id;

  update public.dfm_drl_draft_trade_proposals
     set status = 'countered', responded_at = pg_catalog.now()
   where id = original.id;

  return pg_catalog.jsonb_build_object(
    'trade_id', counter_id,
    'countered_trade_id', original.id,
    'status', 'pending'
  );
end;
$fn$;

revoke all on function public.dfm_drl_draft_decline_trade(uuid) from public, anon;
revoke all on function public.dfm_drl_draft_cancel_trade(uuid) from public, anon;
revoke all on function public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz) from public, anon;
grant execute on function public.dfm_drl_draft_decline_trade(uuid) to authenticated;
grant execute on function public.dfm_drl_draft_cancel_trade(uuid) to authenticated;
grant execute on function public.dfm_drl_draft_counter_trade(uuid, text[], text[], timestamptz) to authenticated;

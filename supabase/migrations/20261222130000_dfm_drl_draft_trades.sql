-- Persistent DRL Draft player ownership and atomic trade execution.
-- This migration is Draft-only and does not alter Classic rosters or transactions.

alter table public.dfm_drl_draft_seasons
  add column trade_locked boolean not null default false,
  add column max_roster_size integer
    check (max_roster_size is null or max_roster_size > 0);

create or replace function public.dfm_text_array_has_duplicates(p_values text[])
returns boolean
language sql
immutable
strict
set search_path = ''
as $
  select pg_catalog.cardinality(p_values) <>
    (select count(distinct value)::integer from pg_catalog.unnest(p_values) as value);
$;

revoke all on function public.dfm_text_array_has_duplicates(text[]) from public, anon;
grant execute on function public.dfm_text_array_has_duplicates(text[]) to authenticated;

create table public.dfm_drl_draft_player_ownership (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null,
  season_id uuid not null,
  membership_id uuid not null,
  player_id text not null check (char_length(btrim(player_id)) between 1 and 120),
  acquired_at timestamptz not null default now(),
  released_at timestamptz,
  foreign key (season_id, league_id)
    references public.dfm_drl_draft_seasons(id, league_id) on delete restrict,
  foreign key (membership_id, league_id)
    references public.dfm_drl_draft_memberships(id, league_id) on delete restrict,
  check (released_at is null or released_at >= acquired_at)
);

create unique index dfm_drl_draft_player_single_owner
  on public.dfm_drl_draft_player_ownership(season_id, player_id)
  where released_at is null;

create index dfm_drl_draft_ownership_membership_idx
  on public.dfm_drl_draft_player_ownership(season_id, membership_id)
  where released_at is null;

create table public.dfm_drl_draft_trade_proposals (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null,
  season_id uuid not null,
  sender_membership_id uuid not null,
  recipient_membership_id uuid not null,
  offered_player_ids text[] not null,
  requested_player_ids text[] not null,
  status text not null default 'pending'
    check (status in ('pending','accepted','declined','countered','cancelled','expired')),
  countered_by_trade_id uuid references public.dfm_drl_draft_trade_proposals(id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  responded_at timestamptz,
  accepted_at timestamptz,
  foreign key (season_id, league_id)
    references public.dfm_drl_draft_seasons(id, league_id) on delete restrict,
  foreign key (sender_membership_id, league_id)
    references public.dfm_drl_draft_memberships(id, league_id) on delete restrict,
  foreign key (recipient_membership_id, league_id)
    references public.dfm_drl_draft_memberships(id, league_id) on delete restrict,
  check (sender_membership_id <> recipient_membership_id),
  check (cardinality(offered_player_ids) > 0 and cardinality(requested_player_ids) > 0),
  check (array_position(offered_player_ids, null) is null and array_position(requested_player_ids, null) is null),
  check (not public.dfm_text_array_has_duplicates(offered_player_ids)),
  check (not public.dfm_text_array_has_duplicates(requested_player_ids)),
  check (expires_at > created_at)
);

create index dfm_drl_draft_trade_inbox_idx
  on public.dfm_drl_draft_trade_proposals(season_id, recipient_membership_id, status, created_at desc);

alter table public.dfm_drl_draft_player_ownership enable row level security;
alter table public.dfm_drl_draft_trade_proposals enable row level security;

create policy "Active Draft participants can read current season ownership"
on public.dfm_drl_draft_player_ownership for select to authenticated
using (
  exists (
    select 1
      from public.dfm_drl_draft_memberships m
      join public.dfm_drl_draft_participation p
        on p.membership_id = m.id and p.league_id = m.league_id
     where m.id = membership_id
       and m.user_id = (select auth.uid())
       and m.status = 'active'
       and p.season_id = dfm_drl_draft_player_ownership.season_id
       and p.status = 'registered'
  )
  or exists (
    select 1
      from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
);

create policy "Trade participants can read proposals"
on public.dfm_drl_draft_trade_proposals for select to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_memberships m
     where m.id in (sender_membership_id, recipient_membership_id)
       and m.user_id = (select auth.uid())
  )
);

create policy "Active Draft participants can create trade proposals"
on public.dfm_drl_draft_trade_proposals for insert to authenticated
with check (
  status = 'pending'
  and responded_at is null
  and accepted_at is null
  and exists (
    select 1
      from public.dfm_drl_draft_memberships sender
      join public.dfm_drl_draft_participation sp
        on sp.membership_id = sender.id and sp.league_id = sender.league_id
      join public.dfm_drl_draft_memberships recipient
        on recipient.id = recipient_membership_id
       and recipient.league_id = sender.league_id
      join public.dfm_drl_draft_participation rp
        on rp.membership_id = recipient.id and rp.league_id = recipient.league_id
      join public.dfm_drl_draft_seasons season
        on season.id = sp.season_id and season.id = rp.season_id
     where sender.id = sender_membership_id
       and sender.user_id = (select auth.uid())
       and sender.status = 'active'
       and recipient.status = 'active'
       and sp.season_id = season_id
       and rp.season_id = season_id
       and sp.status = 'registered'
       and rp.status = 'registered'
       and season.status = 'active'
       and season.trade_locked = false
  )
);

revoke all on public.dfm_drl_draft_player_ownership,
  public.dfm_drl_draft_trade_proposals from anon;

grant select on public.dfm_drl_draft_player_ownership,
  public.dfm_drl_draft_trade_proposals to authenticated;
grant insert on public.dfm_drl_draft_trade_proposals to authenticated;

create or replace function public.dfm_drl_draft_accept_trade(p_trade_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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
  if actor is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;

  select * into trade
    from public.dfm_drl_draft_trade_proposals
   where id = p_trade_id
   for update;

  if not found then raise exception 'trade_not_found' using errcode = 'P0002'; end if;
  if trade.status <> 'pending' then
    raise exception 'trade_not_pending' using errcode = '55000';
  end if;

  select user_id into sender_user
    from public.dfm_drl_draft_memberships
   where id = trade.sender_membership_id and league_id = trade.league_id and status = 'active';
  select user_id into recipient_user
    from public.dfm_drl_draft_memberships
   where id = trade.recipient_membership_id and league_id = trade.league_id and status = 'active';

  if sender_user is null or recipient_user is null or actor <> recipient_user then
    raise exception 'not_authorised' using errcode = '42501';
  end if;

  select * into season
    from public.dfm_drl_draft_seasons
   where id = trade.season_id and league_id = trade.league_id
   for update;

  if not found or season.status <> 'active' or season.trade_locked then
    raise exception 'draft_trade_lockout' using errcode = '55000';
  end if;
  if trade.expires_at <= pg_catalog.now() then
    update public.dfm_drl_draft_trade_proposals
       set status = 'expired', responded_at = pg_catalog.now()
     where id = trade.id;
    raise exception 'trade_expired' using errcode = '55000';
  end if;

  if not exists (
    select 1 from public.dfm_drl_draft_participation p
     where p.season_id = trade.season_id
       and p.membership_id = trade.sender_membership_id
       and p.status = 'registered'
  ) or not exists (
    select 1 from public.dfm_drl_draft_participation p
     where p.season_id = trade.season_id
       and p.membership_id = trade.recipient_membership_id
       and p.status = 'registered'
  ) then
    raise exception 'trade_participant_not_registered' using errcode = '55000';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(trade.season_id::text, 0));

  foreach player_id in array trade.offered_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = trade.season_id
         and o.league_id = trade.league_id
         and o.membership_id = trade.sender_membership_id
         and o.player_id = player_id
         and o.released_at is null
    ) then raise exception 'offered_player_not_owned' using errcode = '23514'; end if;
  end loop;

  foreach player_id in array trade.requested_player_ids loop
    if not exists (
      select 1 from public.dfm_drl_draft_player_ownership o
       where o.season_id = trade.season_id
         and o.league_id = trade.league_id
         and o.membership_id = trade.recipient_membership_id
         and o.player_id = player_id
         and o.released_at is null
    ) then raise exception 'requested_player_not_owned' using errcode = '23514'; end if;
  end loop;

  if season.max_roster_size is not null then
    select count(*) into sender_count
      from public.dfm_drl_draft_player_ownership
     where season_id = trade.season_id
       and membership_id = trade.sender_membership_id
       and released_at is null;
    select count(*) into recipient_count
      from public.dfm_drl_draft_player_ownership
     where season_id = trade.season_id
       and membership_id = trade.recipient_membership_id
       and released_at is null;

    if sender_count - cardinality(trade.offered_player_ids) + cardinality(trade.requested_player_ids) > season.max_roster_size
       or recipient_count - cardinality(trade.requested_player_ids) + cardinality(trade.offered_player_ids) > season.max_roster_size then
      raise exception 'trade_roster_limit_exceeded' using errcode = '23514';
    end if;
  end if;

  update public.dfm_drl_draft_player_ownership
     set released_at = pg_catalog.now()
   where season_id = trade.season_id
     and membership_id = trade.sender_membership_id
     and player_id = any(trade.offered_player_ids)
     and released_at is null;

  update public.dfm_drl_draft_player_ownership
     set released_at = pg_catalog.now()
   where season_id = trade.season_id
     and membership_id = trade.recipient_membership_id
     and player_id = any(trade.requested_player_ids)
     and released_at is null;

  insert into public.dfm_drl_draft_player_ownership(league_id, season_id, membership_id, player_id)
  select trade.league_id, trade.season_id, trade.recipient_membership_id, unnest(trade.offered_player_ids)
  union all
  select trade.league_id, trade.season_id, trade.sender_membership_id, unnest(trade.requested_player_ids);

  update public.dfm_drl_draft_trade_proposals
     set status = 'accepted',
         responded_at = pg_catalog.now(),
         accepted_at = pg_catalog.now()
   where id = trade.id;

  return pg_catalog.jsonb_build_object(
    'trade_id', trade.id,
    'status', 'accepted',
    'transferred_to_recipient', pg_catalog.to_jsonb(trade.offered_player_ids),
    'transferred_to_sender', pg_catalog.to_jsonb(trade.requested_player_ids)
  );
end;
$$;

revoke all on function public.dfm_drl_draft_accept_trade(uuid) from public, anon;
grant execute on function public.dfm_drl_draft_accept_trade(uuid) to authenticated;

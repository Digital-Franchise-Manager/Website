-- Disposable PostgreSQL contract regression for the Draft counter-trade lifecycle.
-- This fixture tests required invariants independently of the live Supabase RPC.
-- It is synthetic CI data only; it never connects to or changes production.

\set ON_ERROR_STOP on

create schema draft_counter_contract;

create table draft_counter_contract.memberships (
  id integer primary key,
  league_id integer not null,
  user_id integer not null,
  status text not null check (status in ('active', 'pending', 'removed'))
);

create table draft_counter_contract.proposals (
  id integer generated always as identity primary key,
  league_id integer not null,
  season_id integer not null,
  sender_membership_id integer not null references draft_counter_contract.memberships(id),
  recipient_membership_id integer not null references draft_counter_contract.memberships(id),
  offered_player_ids text[] not null,
  requested_player_ids text[] not null,
  status text not null default 'pending',
  expires_at timestamptz not null,
  countered_by_trade_id integer references draft_counter_contract.proposals(id)
);

create table draft_counter_contract.ownership (
  league_id integer not null,
  season_id integer not null,
  membership_id integer not null references draft_counter_contract.memberships(id),
  player_id text not null,
  released_at timestamptz,
  primary key (league_id, season_id, membership_id, player_id)
);

insert into draft_counter_contract.memberships values
  (1, 10, 101, 'active'),
  (2, 10, 202, 'active'),
  (3, 20, 303, 'active'),
  (4, 10, 404, 'removed');

insert into draft_counter_contract.ownership values
  (10, 7, 2, 'P-OWNED-B', null),
  (10, 7, 1, 'P-OWNED-A', null),
  (20, 7, 3, 'P-OTHER-LEAGUE', null);

insert into draft_counter_contract.proposals
  (id, league_id, season_id, sender_membership_id, recipient_membership_id,
   offered_player_ids, requested_player_ids, expires_at)
overriding system value
values
  (100, 10, 7, 1, 2, array['P-OWNED-A'], array['P-OWNED-B'], now() + interval '1 hour'),
  (101, 10, 7, 1, 2, array['P-OWNED-A'], array['P-OWNED-B'], now() - interval '1 hour'),
  (102, 10, 7, 4, 2, array['P-OWNED-A'], array['P-OWNED-B'], now() + interval '1 hour');

-- Fresh proposal reserved for the two-session race test.
insert into draft_counter_contract.proposals
  (id, league_id, season_id, sender_membership_id, recipient_membership_id,
   offered_player_ids, requested_player_ids, expires_at)
overriding system value
values
  (103, 10, 7, 1, 2, array['P-OWNED-A'], array['P-OWNED-B'], now() + interval '1 hour');

create function draft_counter_contract.counter_trade(
  p_trade_id integer,
  p_actor_user_id integer,
  p_offered text[],
  p_requested text[],
  p_new_expiry timestamptz
) returns text
language plpgsql
as $fn$
declare
  original draft_counter_contract.proposals%rowtype;
  actor_membership integer;
  counter_id integer;
  v_player_id text;
begin
  if coalesce(cardinality(p_offered), 0) = 0
     or coalesce(cardinality(p_requested), 0) = 0
     or p_new_expiry is null or p_new_expiry <= now() then
    raise exception 'invalid_counter_offer';
  end if;

  if cardinality(p_offered) <> (select count(distinct x)::integer from unnest(p_offered) x)
     or cardinality(p_requested) <> (select count(distinct x)::integer from unnest(p_requested) x)
     or p_offered && p_requested then
    raise exception 'duplicate_trade_player';
  end if;

  select * into original
  from draft_counter_contract.proposals
  where id = p_trade_id
  for update;

  if not found then raise exception 'trade_not_found'; end if;
  if original.status <> 'pending' then raise exception 'trade_not_pending'; end if;

  select id into actor_membership
  from draft_counter_contract.memberships
  where id = original.recipient_membership_id
    and league_id = original.league_id
    and user_id = p_actor_user_id
    and status = 'active';

  if actor_membership is null then raise exception 'not_authorised'; end if;

  -- Both participants must still be active in the same league at response time.
  if not exists (
    select 1 from draft_counter_contract.memberships m
    where m.id = original.sender_membership_id
      and m.league_id = original.league_id
      and m.status = 'active'
  ) then
    raise exception 'sender_membership_inactive';
  end if;

  if original.expires_at <= now() then
    update draft_counter_contract.proposals
       set status = 'expired'
     where id = original.id;
    return 'expired';
  end if;

  foreach v_player_id in array p_offered loop
    if not exists (
      select 1 from draft_counter_contract.ownership o
      where o.league_id = original.league_id
        and o.season_id = original.season_id
        and o.membership_id = actor_membership
        and o.player_id = v_player_id
        and o.released_at is null
    ) then raise exception 'offered_player_not_owned'; end if;
  end loop;

  foreach v_player_id in array p_requested loop
    if not exists (
      select 1 from draft_counter_contract.ownership o
      where o.league_id = original.league_id
        and o.season_id = original.season_id
        and o.membership_id = original.sender_membership_id
        and o.player_id = v_player_id
        and o.released_at is null
    ) then raise exception 'requested_player_not_owned'; end if;
  end loop;

  insert into draft_counter_contract.proposals
    (league_id, season_id, sender_membership_id, recipient_membership_id,
     offered_player_ids, requested_player_ids, expires_at, countered_by_trade_id)
  values
    (original.league_id, original.season_id, actor_membership,
     original.sender_membership_id, p_offered, p_requested, p_new_expiry, original.id)
  returning id into counter_id;

  update draft_counter_contract.proposals
     set status = 'countered'
   where id = original.id;

  return 'pending';
end;
$fn$;

-- Overlap must be rejected and leave the original proposal untouched.
do $test$
begin
  begin
    perform draft_counter_contract.counter_trade(
      100, 202, array['P-OWNED-B'], array['P-OWNED-B'], now() + interval '1 hour'
    );
    raise exception 'expected overlapping player rejection';
  exception when others then
    if sqlerrm <> 'duplicate_trade_player' then raise; end if;
  end;
  if (select status from draft_counter_contract.proposals where id = 100) <> 'pending' then
    raise exception 'overlap rejection changed original proposal';
  end if;
end;
$test$;

-- Expired original proposal is marked expired; no counter is inserted.
do $test$
declare result text;
begin
  result := draft_counter_contract.counter_trade(
    101, 202, array['P-OWNED-B'], array['P-OWNED-A'], now() + interval '1 hour'
  );
  if result <> 'expired' then raise exception 'expired proposal returned %', result; end if;
  if (select status from draft_counter_contract.proposals where id = 101) <> 'expired' then
    raise exception 'expired original was not persisted as expired';
  end if;
  if (select count(*) from draft_counter_contract.proposals where countered_by_trade_id = 101) <> 0 then
    raise exception 'expired proposal produced a counter';
  end if;
end;
$test$;

-- A removed original sender cannot receive a new counter-proposal.
do $test$
begin
  begin
    perform draft_counter_contract.counter_trade(
      102, 202, array['P-OWNED-B'], array['P-OWNED-A'], now() + interval '1 hour'
    );
    raise exception 'expected inactive sender rejection';
  exception when others then
    if sqlerrm <> 'sender_membership_inactive' then raise; end if;
  end;
  if (select status from draft_counter_contract.proposals where id = 102) <> 'pending' then
    raise exception 'inactive sender rejection changed original proposal';
  end if;
end;
$test$;

-- Ownership in another league must not satisfy this league's requested-player check.
do $test$
begin
  begin
    perform draft_counter_contract.counter_trade(
      100, 202, array['P-OWNED-B'], array['P-OTHER-LEAGUE'], now() + interval '1 hour'
    );
    raise exception 'expected cross-league ownership rejection';
  exception when others then
    if sqlerrm <> 'requested_player_not_owned' then raise; end if;
  end;
  if (select status from draft_counter_contract.proposals where id = 100) <> 'pending' then
    raise exception 'cross-league ownership rejection changed original proposal';
  end if;
end;
$test$;

-- Valid counter succeeds atomically and marks the original as countered.
do $test$
declare result text;
begin
  result := draft_counter_contract.counter_trade(
    100, 202, array['P-OWNED-B'], array['P-OWNED-A'], now() + interval '1 hour'
  );
  if result <> 'pending' then raise exception 'valid counter returned %', result; end if;
  if (select status from draft_counter_contract.proposals where id = 100) <> 'countered' then
    raise exception 'original proposal was not marked countered';
  end if;
  if (select count(*) from draft_counter_contract.proposals where countered_by_trade_id = 100) <> 1 then
    raise exception 'valid counter proposal was not inserted exactly once';
  end if;
end;
$test$;

-- Fresh proposal reserved for the atomic rollback regression.
insert into draft_counter_contract.proposals
  (id, league_id, season_id, sender_membership_id, recipient_membership_id,
   offered_player_ids, requested_player_ids, expires_at)
overriding system value
values
  (104, 10, 7, 1, 2, array['P-OWNED-A'], array['P-OWNED-B'], now() + interval '1 hour');

-- Force a failure after the counter INSERT but before the original status update.
create function draft_counter_contract.fail_original_transition()
returns trigger
language plpgsql
as $trigger$
begin
  if old.id = 104 and new.status = 'countered' then
    raise exception 'injected_counter_transition_failure';
  end if;
  return new;
end;
$trigger$;

create trigger fail_original_transition_before_update
before update on draft_counter_contract.proposals
for each row execute function draft_counter_contract.fail_original_transition();

-- The failed counter must roll back both the inserted counter row and status change.
do $test$
begin
  begin
    perform draft_counter_contract.counter_trade(
      104, 202, array['P-OWNED-B'], array['P-OWNED-A'], now() + interval '1 hour'
    );
    raise exception 'expected injected transition failure';
  exception when others then
    if sqlerrm <> 'injected_counter_transition_failure' then raise; end if;
  end;

  if (select status from draft_counter_contract.proposals where id = 104) <> 'pending' then
    raise exception 'failed counter did not roll back original proposal status';
  end if;
  if (select count(*) from draft_counter_contract.proposals where countered_by_trade_id = 104) <> 0 then
    raise exception 'failed counter left a partially inserted counter proposal';
  end if;
end;
$test$;

-- Hold the first counter transaction after its INSERT so a second session
-- deterministically contends on the same original proposal row.
create function draft_counter_contract.hold_first_counter()
returns trigger
language plpgsql
as $trigger$
begin
  if new.countered_by_trade_id = 103 then
    perform pg_sleep(2);
  end if;
  return new;
end;
$trigger$;

create trigger hold_first_counter_before_insert
before insert on draft_counter_contract.proposals
for each row execute function draft_counter_contract.hold_first_counter();

select 'Draft counter-trade contract regression passed' as result;

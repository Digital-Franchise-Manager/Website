-- Disposable PostgreSQL regression test for Draft league RLS membership correlation.
-- This fixture is intentionally minimal and synthetic. It does not apply migrations
-- or connect to the production Supabase project.

\set ON_ERROR_STOP on

create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid
language sql stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

create table public.dfm_drl_draft_leagues (
  id uuid primary key,
  created_by uuid not null
);

create table public.dfm_drl_draft_memberships (
  id uuid primary key,
  league_id uuid not null references public.dfm_drl_draft_leagues(id),
  user_id uuid not null,
  status text not null
);

alter table public.dfm_drl_draft_leagues enable row level security;
alter table public.dfm_drl_draft_memberships enable row level security;

grant usage on schema public, auth to authenticated;
grant execute on function auth.uid() to authenticated;
grant select on public.dfm_drl_draft_leagues,
                public.dfm_drl_draft_memberships to authenticated;

-- Membership subquery can see only the caller's own membership row.
create policy "fixture users read own membership"
on public.dfm_drl_draft_memberships
for select to authenticated
using (user_id = (select auth.uid()));

insert into public.dfm_drl_draft_leagues (id, created_by) values
  ('10000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('10000000-0000-0000-0000-000000000002', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');

insert into public.dfm_drl_draft_memberships (id, league_id, user_id, status) values
  ('20000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   'cccccccc-cccc-cccc-cccc-cccccccccccc', 'active'),
  ('20000000-0000-0000-0000-000000000002',
   '10000000-0000-0000-0000-000000000002',
   'dddddddd-dddd-dddd-dddd-dddddddddddd', 'active'),
  ('20000000-0000-0000-0000-000000000003',
   '10000000-0000-0000-0000-000000000001',
   'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'pending');

-- First prove the old self-comparison fails for an active member.
create policy "fixture league read with known defect"
on public.dfm_drl_draft_leagues
for select to authenticated
using (
  created_by = (select auth.uid())
  or exists (
    select 1 from public.dfm_drl_draft_memberships m
    where m.league_id = m.id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

set role authenticated;
select set_config('request.jwt.claim.sub', 'cccccccc-cccc-cccc-cccc-cccccccccccc', false);
do $$
declare visible_count integer;
begin
  select count(*) into visible_count
  from public.dfm_drl_draft_leagues
  where id = '10000000-0000-0000-0000-000000000001';
  if visible_count <> 0 then
    raise exception 'Regression fixture did not reproduce the known broken policy; expected 0 rows, got %', visible_count;
  end if;
end $$;
reset role;

-- Replace the faulty correlation with an explicit outer-table reference.
drop policy "fixture league read with known defect" on public.dfm_drl_draft_leagues;
create policy "fixture league read with corrected correlation"
on public.dfm_drl_draft_leagues
for select to authenticated
using (
  created_by = (select auth.uid())
  or exists (
    select 1 from public.dfm_drl_draft_memberships m
    where m.league_id = public.dfm_drl_draft_leagues.id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

-- Active member sees their own league.
set role authenticated;
select set_config('request.jwt.claim.sub', 'cccccccc-cccc-cccc-cccc-cccccccccccc', false);
do $$
declare visible_count integer;
begin
  select count(*) into visible_count
  from public.dfm_drl_draft_leagues
  where id = '10000000-0000-0000-0000-000000000001';
  if visible_count <> 1 then
    raise exception 'Active member should see own league; got % rows', visible_count;
  end if;
  select count(*) into visible_count
  from public.dfm_drl_draft_leagues
  where id = '10000000-0000-0000-0000-000000000002';
  if visible_count <> 0 then
    raise exception 'Active member must not see unrelated league; got % rows', visible_count;
  end if;
end $$;
reset role;

-- Pending member must not gain league access from a pending membership.
set role authenticated;
select set_config('request.jwt.claim.sub', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', false);
do $$
declare visible_count integer;
begin
  select count(*) into visible_count
  from public.dfm_drl_draft_leagues
  where id = '10000000-0000-0000-0000-000000000001';
  if visible_count <> 0 then
    raise exception 'Pending member must not see league; got % rows', visible_count;
  end if;
end $$;
reset role;

-- League creator retains creator access.
set role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', false);
do $$
declare visible_count integer;
begin
  select count(*) into visible_count
  from public.dfm_drl_draft_leagues
  where id = '10000000-0000-0000-0000-000000000001';
  if visible_count <> 1 then
    raise exception 'League creator should see own league; got % rows', visible_count;
  end if;
end $$;
reset role;

select 'Draft RLS regression fixture passed' as result;

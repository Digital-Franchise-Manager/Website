-- Disposable PostgreSQL 17 regression for the proposed Draft privilege remediation.
-- This models the observed postgres-owned public default ACL and six Draft table
-- shapes. It is synthetic CI data only; never point it at production.

do $roles$
begin
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    create role service_role nologin;
  end if;
end;
$roles$;

create schema dfm_draft_remediation_fixture;
grant usage on schema dfm_draft_remediation_fixture to anon, authenticated, service_role;

-- Reproduce the relevant observed postgres-owned default ACL shape:
-- D (DELETE), x (REFERENCES), t (TRIGGER), m (TRUNCATE).
alter default privileges for role postgres in schema dfm_draft_remediation_fixture
  grant delete, references, trigger, truncate on tables
  to anon, authenticated, service_role;

create table dfm_draft_remediation_fixture.dfm_drl_draft_leagues(id integer primary key);
create table dfm_draft_remediation_fixture.dfm_drl_draft_seasons(id integer primary key);
create table dfm_draft_remediation_fixture.dfm_drl_draft_memberships(id integer primary key);
create table dfm_draft_remediation_fixture.dfm_drl_draft_participation(id integer primary key);
create table dfm_draft_remediation_fixture.dfm_drl_draft_player_ownership(id integer primary key);
create table dfm_draft_remediation_fixture.dfm_drl_draft_trade_proposals(id integer primary key);

alter table dfm_draft_remediation_fixture.dfm_drl_draft_leagues enable row level security;
alter table dfm_draft_remediation_fixture.dfm_drl_draft_seasons enable row level security;
alter table dfm_draft_remediation_fixture.dfm_drl_draft_memberships enable row level security;
alter table dfm_draft_remediation_fixture.dfm_drl_draft_participation enable row level security;
alter table dfm_draft_remediation_fixture.dfm_drl_draft_player_ownership enable row level security;
alter table dfm_draft_remediation_fixture.dfm_drl_draft_trade_proposals enable row level security;

create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_leagues
  for all to authenticated using (false) with check (false);
create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_seasons
  for all to authenticated using (false) with check (false);
create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_memberships
  for all to authenticated using (false) with check (false);
create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_participation
  for all to authenticated using (false) with check (false);
create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_player_ownership
  for all to authenticated using (false) with check (false);
create policy deny_authenticated_rows on dfm_draft_remediation_fixture.dfm_drl_draft_trade_proposals
  for all to authenticated using (false) with check (false);

-- Seed data while running as the table owner.
insert into dfm_draft_remediation_fixture.dfm_drl_draft_leagues values (1);
insert into dfm_draft_remediation_fixture.dfm_drl_draft_seasons values (1);
insert into dfm_draft_remediation_fixture.dfm_drl_draft_memberships values (1);
insert into dfm_draft_remediation_fixture.dfm_drl_draft_participation values (1);
insert into dfm_draft_remediation_fixture.dfm_drl_draft_player_ownership values (1);
insert into dfm_draft_remediation_fixture.dfm_drl_draft_trade_proposals values (1);

do $precondition$
declare
  t text;
begin
  foreach t in array array[
    'dfm_drl_draft_leagues','dfm_drl_draft_seasons',
    'dfm_drl_draft_memberships','dfm_drl_draft_participation',
    'dfm_drl_draft_player_ownership','dfm_drl_draft_trade_proposals'
  ] loop
    if not pg_catalog.has_table_privilege('authenticated',
      'dfm_draft_remediation_fixture.' || t, 'TRUNCATE') then
      raise exception 'fixture precondition failed: authenticated lacks initial TRUNCATE on %', t;
    end if;
  end loop;
end;
$precondition$;

-- Proposed narrow remediation: remove only TRUNCATE from the browser role
-- on the six existing tables, retaining the other ACL entries.
revoke truncate on table
  dfm_draft_remediation_fixture.dfm_drl_draft_leagues,
  dfm_draft_remediation_fixture.dfm_drl_draft_seasons,
  dfm_draft_remediation_fixture.dfm_drl_draft_memberships,
  dfm_draft_remediation_fixture.dfm_drl_draft_participation,
  dfm_draft_remediation_fixture.dfm_drl_draft_player_ownership,
  dfm_draft_remediation_fixture.dfm_drl_draft_trade_proposals
from authenticated;

do $existing_tables$
declare
  t text;
begin
  foreach t in array array[
    'dfm_drl_draft_leagues','dfm_drl_draft_seasons',
    'dfm_drl_draft_memberships','dfm_drl_draft_participation',
    'dfm_drl_draft_player_ownership','dfm_drl_draft_trade_proposals'
  ] loop
    if pg_catalog.has_table_privilege('authenticated',
      'dfm_draft_remediation_fixture.' || t, 'TRUNCATE') then
      raise exception 'authenticated still has TRUNCATE on %', t;
    end if;
    if not pg_catalog.has_table_privilege('authenticated',
      'dfm_draft_remediation_fixture.' || t, 'DELETE') then
      raise exception 'narrow revoke unexpectedly removed DELETE on %', t;
    end if;
    if not pg_catalog.has_table_privilege('authenticated',
      'dfm_draft_remediation_fixture.' || t, 'REFERENCES') then
      raise exception 'narrow revoke unexpectedly removed REFERENCES on %', t;
    end if;
    if not pg_catalog.has_table_privilege('authenticated',
      'dfm_draft_remediation_fixture.' || t, 'TRIGGER') then
      raise exception 'narrow revoke unexpectedly removed TRIGGER on %', t;
    end if;
    if not pg_catalog.has_table_privilege('service_role',
      'dfm_draft_remediation_fixture.' || t, 'TRUNCATE') then
      raise exception 'service_role privilege was unexpectedly changed on %', t;
    end if;
  end loop;
end;
$existing_tables$;

-- Remove the risky future-table default only for anon/authenticated.
-- service_role remains unchanged; unrelated default privileges are retained.
alter default privileges for role postgres in schema dfm_draft_remediation_fixture
  revoke truncate on tables from anon, authenticated;

create table dfm_draft_remediation_fixture.created_after_default_revoke(id integer);

do $future_table$
begin
  if pg_catalog.has_table_privilege('anon',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'TRUNCATE') then
    raise exception 'anon inherited TRUNCATE on future table';
  end if;
  if pg_catalog.has_table_privilege('authenticated',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'TRUNCATE') then
    raise exception 'authenticated inherited TRUNCATE on future table';
  end if;
  if not pg_catalog.has_table_privilege('service_role',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'TRUNCATE') then
    raise exception 'service_role default TRUNCATE grant was unexpectedly removed';
  end if;
  if not pg_catalog.has_table_privilege('authenticated',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'DELETE') then
    raise exception 'default privilege change unexpectedly removed DELETE';
  end if;
  if not pg_catalog.has_table_privilege('authenticated',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'REFERENCES') then
    raise exception 'default privilege change unexpectedly removed REFERENCES';
  end if;
  if not pg_catalog.has_table_privilege('authenticated',
    'dfm_draft_remediation_fixture.created_after_default_revoke', 'TRIGGER') then
    raise exception 'default privilege change unexpectedly removed TRIGGER';
  end if;
end;
$future_table$;

select 'Draft privilege remediation regression passed on PostgreSQL 17' as result;

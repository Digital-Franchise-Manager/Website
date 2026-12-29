-- Disposable PostgreSQL semantics regression for Draft browser-role privileges.
-- Runs only against the ephemeral CI PostgreSQL service. Never point this at production.

do $roles$
begin
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'dfm_fixture_owner') then
    create role dfm_fixture_owner nologin;
  end if;
end;
$roles$;

create schema dfm_privilege_fixture;
grant usage, create on schema dfm_privilege_fixture to dfm_fixture_owner;
grant usage on schema dfm_privilege_fixture to authenticated;

create table dfm_privilege_fixture.rls_guarded (
  id integer primary key,
  payload text not null
);
alter table dfm_privilege_fixture.rls_guarded enable row level security;
create policy deny_browser_rows
  on dfm_privilege_fixture.rls_guarded
  for all to authenticated
  using (false)
  with check (false);

insert into dfm_privilege_fixture.rls_guarded(id, payload)
values (1, 'synthetic row');

grant select, truncate on dfm_privilege_fixture.rls_guarded to authenticated;

do $check_initial_grant$
begin
  if not pg_catalog.has_table_privilege(
    'authenticated',
    'dfm_privilege_fixture.rls_guarded',
    'TRUNCATE'
  ) then
    raise exception 'fixture setup failed: authenticated lacks expected synthetic TRUNCATE grant';
  end if;
end;
$check_initial_grant$;

-- RLS hides the row, but does not constrain TRUNCATE.
set role authenticated;
do $check_rls_visibility$
declare
  visible_rows integer;
begin
  select count(*) into visible_rows from dfm_privilege_fixture.rls_guarded;
  if visible_rows <> 0 then
    raise exception 'RLS fixture failed: authenticated unexpectedly sees synthetic row';
  end if;
end;
$check_rls_visibility$;
truncate table dfm_privilege_fixture.rls_guarded;
reset role;

do $check_truncate_bypasses_rls$
declare
  remaining_rows integer;
begin
  select count(*) into remaining_rows from dfm_privilege_fixture.rls_guarded;
  if remaining_rows <> 0 then
    raise exception 'expected synthetic TRUNCATE to bypass RLS and remove fixture row';
  end if;
end;
$check_truncate_bypasses_rls$;

revoke truncate on dfm_privilege_fixture.rls_guarded from authenticated;

do $check_table_revoke$
begin
  if pg_catalog.has_table_privilege(
    'authenticated',
    'dfm_privilege_fixture.rls_guarded',
    'TRUNCATE'
  ) then
    raise exception 'table-level TRUNCATE revoke did not remove authenticated privilege';
  end if;
end;
$check_table_revoke$;

-- Model a risky owner-specific default privilege and prove its removal affects
-- subsequently created tables owned by that role.
set role dfm_fixture_owner;
alter default privileges in schema dfm_privilege_fixture
  grant truncate on tables to authenticated;
create table dfm_privilege_fixture.inherited_bad_default(id integer);
reset role;

do $check_inherited_default$
begin
  if not pg_catalog.has_table_privilege(
    'authenticated',
    'dfm_privilege_fixture.inherited_bad_default',
    'TRUNCATE'
  ) then
    raise exception 'fixture setup failed: expected owner default TRUNCATE grant';
  end if;
end;
$check_inherited_default$;

set role dfm_fixture_owner;
alter default privileges in schema dfm_privilege_fixture
  revoke truncate on tables from authenticated;
create table dfm_privilege_fixture.after_default_revoke(id integer);
reset role;

do $check_default_revoke$
begin
  if pg_catalog.has_table_privilege(
    'authenticated',
    'dfm_privilege_fixture.after_default_revoke',
    'TRUNCATE'
  ) then
    raise exception 'owner-specific default privilege revoke did not affect new table';
  end if;
end;
$check_default_revoke$;

select 'Draft browser-role privilege semantics regression passed' as result;

-- DFM DRL Classic league membership persistence.
-- Classic remains isolated from Draft league, membership and participation data.
-- This migration is not applied to production as part of this repository change.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.dfm_drl_classic_leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  privacy text not null default 'private' check (privacy in ('public', 'private')),
  status text not null default 'forming' check (status in ('forming', 'active', 'completed', 'archived')),
  config_id text not null check (char_length(btrim(config_id)) between 1 and 120),
  config_version text not null check (char_length(btrim(config_version)) between 1 and 80),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.dfm_drl_classic_memberships (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.dfm_drl_classic_leagues(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  franchise_id uuid not null references public.dfm_franchises(user_id) on delete restrict,
  membership_role text not null default 'member' check (membership_role in ('owner', 'commissioner', 'admin', 'member')),
  status text not null default 'invited' check (status in ('invited', 'active', 'removed')),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  constraint dfm_drl_classic_membership_active_joined_check
    check (status <> 'active' or joined_at is not null),
  constraint dfm_drl_classic_membership_user_franchise_check
    check (user_id = franchise_id),
  constraint dfm_drl_classic_membership_id_league_unique unique (id, league_id)
);

-- Only current memberships are unique. Removed membership history can be retained
-- and a user/franchise can subsequently rejoin the same league.
create unique index dfm_drl_classic_membership_current_user_idx
  on public.dfm_drl_classic_memberships (league_id, user_id)
  where status <> 'removed';

create unique index dfm_drl_classic_membership_current_franchise_idx
  on public.dfm_drl_classic_memberships (league_id, franchise_id)
  where status <> 'removed';

create unique index dfm_drl_classic_one_active_owner_idx
  on public.dfm_drl_classic_memberships (league_id)
  where membership_role = 'owner' and status = 'active';

create index dfm_drl_classic_memberships_user_status_idx
  on public.dfm_drl_classic_memberships (user_id, status, league_id);

create table public.dfm_drl_classic_invitations (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.dfm_drl_classic_leagues(id) on delete restrict,
  invited_user_id uuid references auth.users(id) on delete cascade,
  invited_email_hash text,
  created_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'expired')),
  created_at timestamptz not null default now(),
  constraint dfm_drl_classic_invitation_target_check
    check ((invited_user_id is not null) <> (invited_email_hash is not null)),
  constraint dfm_drl_classic_invitation_hash_check
    check (invited_email_hash is null or char_length(btrim(invited_email_hash)) between 32 and 128)
);

create index dfm_drl_classic_invitations_user_idx
  on public.dfm_drl_classic_invitations (invited_user_id, status, expires_at);

alter table public.dfm_drl_classic_leagues enable row level security;
alter table public.dfm_drl_classic_memberships enable row level security;
alter table public.dfm_drl_classic_invitations enable row level security;

-- These SECURITY DEFINER helpers live outside the exposed public schema.
-- They only inspect the caller identified by auth.uid(); callers cannot probe
-- membership for arbitrary user IDs.
create or replace function private.dfm_is_active_classic_member(target_league_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $dfm$
  select (select auth.uid()) is not null and exists (
    select 1
      from public.dfm_drl_classic_memberships m
     where m.league_id = target_league_id
       and m.user_id = (select auth.uid())
       and m.status = 'active'
  );
$dfm$;

create or replace function private.dfm_classic_actor_has_role(
  target_league_id uuid,
  allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $dfm$
  select (select auth.uid()) is not null and exists (
    select 1
      from public.dfm_drl_classic_memberships m
     where m.league_id = target_league_id
       and m.user_id = (select auth.uid())
       and m.status = 'active'
       and m.membership_role = any(allowed_roles)
  );
$dfm$;

revoke all on function private.dfm_is_active_classic_member(uuid) from public, anon;
revoke all on function private.dfm_classic_actor_has_role(uuid, text[]) from public, anon;
grant execute on function private.dfm_is_active_classic_member(uuid) to authenticated;
grant execute on function private.dfm_classic_actor_has_role(uuid, text[]) to authenticated;

create policy dfm_drl_classic_leagues_read_scoped
on public.dfm_drl_classic_leagues for select to authenticated
using (
  created_by = (select auth.uid())
  or private.dfm_is_active_classic_member(id)
);

create policy dfm_drl_classic_leagues_create_self
on public.dfm_drl_classic_leagues for insert to authenticated
with check (created_by = (select auth.uid()));

create policy dfm_drl_classic_memberships_read_scoped
on public.dfm_drl_classic_memberships for select to authenticated
using (
  user_id = (select auth.uid())
  or private.dfm_is_active_classic_member(league_id)
);

create policy dfm_drl_classic_memberships_create_owner
on public.dfm_drl_classic_memberships for insert to authenticated
with check (
  user_id = (select auth.uid())
  and franchise_id = (select auth.uid())
  and membership_role = 'owner'
  and status = 'active'
  and joined_at is not null
  and exists (
    select 1
      from public.dfm_drl_classic_leagues l
     where l.id = league_id
       and l.created_by = (select auth.uid())
  )
);

create policy dfm_drl_classic_memberships_add_member
on public.dfm_drl_classic_memberships for insert to authenticated
with check (
  private.dfm_classic_actor_has_role(league_id, array['owner', 'commissioner', 'admin'])
  and user_id = franchise_id
  and membership_role = 'member'
  and status = 'active'
  and joined_at is not null
);

create policy dfm_drl_classic_memberships_change_role
on public.dfm_drl_classic_memberships for update to authenticated
using (
  private.dfm_classic_actor_has_role(league_id, array['owner'])
  and membership_role <> 'owner'
)
with check (
  private.dfm_classic_actor_has_role(league_id, array['owner'])
  and membership_role <> 'owner'
);

create policy dfm_drl_classic_invitations_read_recipient_or_creator
on public.dfm_drl_classic_invitations for select to authenticated
using (
  invited_user_id = (select auth.uid())
  or created_by = (select auth.uid())
);

create policy dfm_drl_classic_invitations_create_authorised
on public.dfm_drl_classic_invitations for insert to authenticated
with check (
  created_by = (select auth.uid())
  and private.dfm_classic_actor_has_role(league_id, array['owner', 'commissioner', 'admin'])
  and expires_at > pg_catalog.now()
);

revoke all on public.dfm_drl_classic_leagues,
  public.dfm_drl_classic_memberships,
  public.dfm_drl_classic_invitations from anon, authenticated;

grant select, insert on public.dfm_drl_classic_leagues to authenticated;
grant select, insert on public.dfm_drl_classic_memberships to authenticated;
grant update (membership_role) on public.dfm_drl_classic_memberships to authenticated;
grant select, insert on public.dfm_drl_classic_invitations to authenticated;
grant all on public.dfm_drl_classic_leagues,
  public.dfm_drl_classic_memberships,
  public.dfm_drl_classic_invitations to service_role;

-- Public-schema RPCs are SECURITY INVOKER (the default), so table RLS remains
-- active. Actor identity is derived from auth.uid(), never from client input.
create or replace function public.dfm_create_classic_league_with_owner(
  league_name text,
  league_privacy text,
  league_status text,
  league_config_id text,
  league_config_version text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $dfm$
declare
  actor_id uuid := (select auth.uid());
  new_league_id uuid;
begin
  if actor_id is null then
    raise exception 'Authenticated user required' using errcode = 'insufficient_privilege';
  end if;

  insert into public.dfm_drl_classic_leagues
    (name, privacy, status, config_id, config_version, created_by)
  values
    (league_name, league_privacy, league_status, league_config_id, league_config_version, actor_id)
  returning id into new_league_id;

  insert into public.dfm_drl_classic_memberships
    (league_id, user_id, franchise_id, membership_role, status, joined_at)
  values
    (new_league_id, actor_id, actor_id, 'owner', 'active', pg_catalog.now());

  return new_league_id;
end;
$dfm$;

create or replace function public.dfm_add_classic_member(
  target_league_id uuid,
  target_user_id uuid,
  target_franchise_id uuid
)
returns void
language plpgsql
security invoker
set search_path = ''
as $dfm$
begin
  insert into public.dfm_drl_classic_memberships
    (league_id, user_id, franchise_id, membership_role, status, joined_at)
  values
    (target_league_id, target_user_id, target_franchise_id, 'member', 'active', pg_catalog.now());
end;
$dfm$;

create or replace function public.dfm_change_classic_member_role(
  target_league_id uuid,
  target_user_id uuid,
  new_role text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $dfm$
begin
  if new_role not in ('commissioner', 'admin', 'member') then
    raise exception 'Invalid Classic membership role' using errcode = 'check_violation';
  end if;

  update public.dfm_drl_classic_memberships
     set membership_role = new_role
   where league_id = target_league_id
     and user_id = target_user_id
     and status = 'active'
     and membership_role <> 'owner';

  if not found then
    raise exception 'Membership not found or role change not authorised' using errcode = 'insufficient_privilege';
  end if;
end;
$dfm$;

create or replace function public.dfm_create_classic_invitation(
  invitation_id uuid,
  target_league_id uuid,
  target_user_id uuid,
  target_email_hash text,
  invitation_expires_at timestamptz
)
returns void
language plpgsql
security invoker
set search_path = ''
as $dfm$
begin
  insert into public.dfm_drl_classic_invitations
    (id, league_id, invited_user_id, invited_email_hash, created_by, expires_at, status)
  values
    (
      invitation_id,
      target_league_id,
      target_user_id,
      target_email_hash,
      (select auth.uid()),
      invitation_expires_at,
      'pending'
    );
end;
$dfm$;

revoke all on function public.dfm_create_classic_league_with_owner(text, text, text, text, text) from public, anon;
revoke all on function public.dfm_add_classic_member(uuid, uuid, uuid) from public, anon;
revoke all on function public.dfm_change_classic_member_role(uuid, uuid, text) from public, anon;
revoke all on function public.dfm_create_classic_invitation(uuid, uuid, uuid, text, timestamptz) from public, anon;
grant execute on function public.dfm_create_classic_league_with_owner(text, text, text, text, text) to authenticated;
grant execute on function public.dfm_add_classic_member(uuid, uuid, uuid) to authenticated;
grant execute on function public.dfm_change_classic_member_role(uuid, uuid, text) to authenticated;
grant execute on function public.dfm_create_classic_invitation(uuid, uuid, uuid, text, timestamptz) to authenticated;

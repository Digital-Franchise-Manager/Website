-- DFM DRL Classic league membership persistence.
-- Deliberately independent from the Draft league and membership tables.

create table public.dfm_drl_classic_leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  privacy text not null default 'private' check (privacy in ('private', 'public')),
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
  constraint dfm_drl_classic_membership_unique_user unique (league_id, user_id),
  constraint dfm_drl_classic_membership_unique_franchise unique (league_id, franchise_id),
  constraint dfm_drl_classic_membership_id_league_unique unique (id, league_id)
);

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

create or replace function public.dfm_is_active_classic_member(target_league_id uuid, target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select exists (
    select 1 from public.dfm_drl_classic_memberships m
    where m.league_id = target_league_id
      and m.user_id = target_user_id
      and m.status = 'active'
  );
$;

revoke all on function public.dfm_is_active_classic_member(uuid, uuid) from public, anon;
grant execute on function public.dfm_is_active_classic_member(uuid, uuid) to authenticated, service_role;

-- Members can read only leagues in which they hold active membership.
create policy dfm_drl_classic_leagues_read_active_member
on public.dfm_drl_classic_leagues for select to authenticated
using (
  public.dfm_is_active_classic_member(dfm_drl_classic_leagues.id, (select auth.uid()))
);

-- A user may read their own membership record; active league members may
-- read peer membership records within the same league.
create policy dfm_drl_classic_memberships_read_scoped
on public.dfm_drl_classic_memberships for select to authenticated
using (
  user_id = (select auth.uid())
  or public.dfm_is_active_classic_member(dfm_drl_classic_memberships.league_id, (select auth.uid()))
);

create policy dfm_drl_classic_invitations_read_recipient_or_creator
on public.dfm_drl_classic_invitations for select to authenticated
using (
  invited_user_id = (select auth.uid())
  or created_by = (select auth.uid())
);

-- Membership creation, activation, role changes and invitation issuance are
-- trusted-server operations only. No authenticated self-activation policy.
revoke all on public.dfm_drl_classic_leagues,
  public.dfm_drl_classic_memberships,
  public.dfm_drl_classic_invitations from anon, authenticated;

grant select on public.dfm_drl_classic_leagues,
  public.dfm_drl_classic_memberships,
  public.dfm_drl_classic_invitations to authenticated;

grant all on public.dfm_drl_classic_leagues,
  public.dfm_drl_classic_memberships,
  public.dfm_drl_classic_invitations to service_role;

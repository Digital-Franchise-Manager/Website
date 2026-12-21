-- DRL-wide recruitment persistence foundation. Source only; not applied to hosted JARVIS.
create table if not exists public.drl_recruitment_departments (
  franchise_id uuid primary key,
  franchise_rank integer not null default 1 check (franchise_rank >= 1),
  current_role text not null default 'SCOUT' check (current_role in ('SCOUT','MANAGER','OFFICER')),
  role_updated_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.drl_recruitment_memberships (
  franchise_id uuid not null references public.drl_recruitment_departments(franchise_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  membership_role text not null check (membership_role in ('OWNER','RECRUITMENT_STAFF','READ_ONLY')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (franchise_id, user_id)
);
create table if not exists public.drl_recruitment_prospects (
  prospect_id uuid primary key default gen_random_uuid(),
  franchise_id uuid not null references public.drl_recruitment_departments(franchise_id) on delete cascade,
  player_id text not null check (length(player_id) between 1 and 80),
  player_name text not null check (length(player_name) between 1 and 120),
  target_mode text not null check (target_mode in ('CLASSIC','DRAFT')),
  status text not null default 'IDENTIFIED' check (status in ('IDENTIFIED','SHORTLISTED','REFERRED','CLOSED')),
  notes text not null default '' check (length(notes) <= 1000),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.drl_recruitment_audit (
  audit_id uuid primary key default gen_random_uuid(),
  franchise_id uuid not null references public.drl_recruitment_departments(franchise_id) on delete cascade,
  prospect_id uuid references public.drl_recruitment_prospects(prospect_id) on delete set null,
  actor_user_id uuid not null references auth.users(id),
  event_type text not null check (event_type in ('ROLE_UPGRADED','PROSPECT_IDENTIFIED','PROSPECT_SHORTLISTED','PROSPECT_REFERRED','PROSPECT_CLOSED')),
  event_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists drl_recruitment_prospects_franchise_mode_status_idx on public.drl_recruitment_prospects(franchise_id, target_mode, status, created_at desc);
create index if not exists drl_recruitment_audit_franchise_created_idx on public.drl_recruitment_audit(franchise_id, created_at desc);
alter table public.drl_recruitment_departments enable row level security;
alter table public.drl_recruitment_memberships enable row level security;
alter table public.drl_recruitment_prospects enable row level security;
alter table public.drl_recruitment_audit enable row level security;
create policy drl_recruitment_department_member_read on public.drl_recruitment_departments for select to authenticated
using (exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = drl_recruitment_departments.franchise_id and m.user_id = (select auth.uid()) and m.active));
create policy drl_recruitment_membership_self_read on public.drl_recruitment_memberships for select to authenticated
using (user_id = (select auth.uid()) and active);
create policy drl_recruitment_prospect_member_read on public.drl_recruitment_prospects for select to authenticated
using (exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = drl_recruitment_prospects.franchise_id and m.user_id = (select auth.uid()) and m.active));
create policy drl_recruitment_audit_member_read on public.drl_recruitment_audit for select to authenticated
using (exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = drl_recruitment_audit.franchise_id and m.user_id = (select auth.uid()) and m.active));
-- No client mutation policies. Trusted server operations must validate membership, rank and role permissions.
revoke all on public.drl_recruitment_departments from anon, authenticated;
revoke all on public.drl_recruitment_memberships from anon, authenticated;
revoke all on public.drl_recruitment_prospects from anon, authenticated;
revoke all on public.drl_recruitment_audit from anon, authenticated;
grant select on public.drl_recruitment_departments to authenticated;
grant select on public.drl_recruitment_memberships to authenticated;
grant select on public.drl_recruitment_prospects to authenticated;
grant select on public.drl_recruitment_audit to authenticated;

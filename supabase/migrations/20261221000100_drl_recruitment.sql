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

create or replace function public.drl_recruitment_upgrade_role(p_franchise_id uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid := auth.uid(); d public.drl_recruitment_departments%rowtype; next_role text; required_rank integer;
begin
  if u is null then raise exception 'authentication_required'; end if;
  if not exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = p_franchise_id and m.user_id = u and m.active and m.membership_role = 'OWNER') then
    raise exception 'not_authorised';
  end if;
  select * into d from public.drl_recruitment_departments where franchise_id = p_franchise_id for update;
  if not found then raise exception 'recruitment_department_unavailable'; end if;
  if d.current_role = 'SCOUT' then next_role := 'MANAGER'; required_rank := 3;
  elsif d.current_role = 'MANAGER' then next_role := 'OFFICER'; required_rank := 5;
  else raise exception 'maximum_recruitment_role_reached'; end if;
  if d.franchise_rank < required_rank then raise exception 'franchise_rank_requirement_not_met'; end if;
  update public.drl_recruitment_departments set current_role = next_role, role_updated_at = now(), updated_at = now() where franchise_id = p_franchise_id;
  insert into public.drl_recruitment_audit(franchise_id, actor_user_id, event_type, event_data)
    values (p_franchise_id, u, 'ROLE_UPGRADED', jsonb_build_object('from', d.current_role, 'to', next_role, 'required_rank', required_rank));
  return jsonb_build_object('role', next_role, 'franchise_rank', d.franchise_rank);
end $$;

create or replace function public.drl_recruitment_create_prospect(
  p_franchise_id uuid, p_player_id text, p_player_name text, p_target_mode text, p_notes text default ''
) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid := auth.uid(); created public.drl_recruitment_prospects%rowtype; role text;
begin
  if u is null then raise exception 'authentication_required'; end if;
  if not exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = p_franchise_id and m.user_id = u and m.active and m.membership_role in ('OWNER','RECRUITMENT_STAFF')) then
    raise exception 'not_authorised';
  end if;
  select current_role into role from public.drl_recruitment_departments where franchise_id = p_franchise_id;
  if role is null then raise exception 'recruitment_department_unavailable'; end if;
  if p_player_id is null or length(btrim(p_player_id)) not between 1 and 80
     or p_player_name is null or length(btrim(p_player_name)) not between 1 and 120
     or p_target_mode not in ('CLASSIC','DRAFT') or length(coalesce(p_notes,'')) > 1000 then
    raise exception 'invalid_prospect';
  end if;
  insert into public.drl_recruitment_prospects(franchise_id, player_id, player_name, target_mode, notes, created_by)
    values (p_franchise_id, btrim(p_player_id), btrim(p_player_name), p_target_mode, btrim(coalesce(p_notes,'')), u)
    returning * into created;
  insert into public.drl_recruitment_audit(franchise_id, prospect_id, actor_user_id, event_type, event_data)
    values (p_franchise_id, created.prospect_id, u, 'PROSPECT_IDENTIFIED', jsonb_build_object('target_mode', p_target_mode));
  return jsonb_build_object('prospect_id', created.prospect_id, 'status', created.status, 'target_mode', created.target_mode);
end $$;

create or replace function public.drl_recruitment_transition_prospect(
  p_franchise_id uuid, p_prospect_id uuid, p_next_status text
) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare u uuid := auth.uid(); d public.drl_recruitment_departments%rowtype; p public.drl_recruitment_prospects%rowtype; event_name text;
begin
  if u is null then raise exception 'authentication_required'; end if;
  if not exists (select 1 from public.drl_recruitment_memberships m where m.franchise_id = p_franchise_id and m.user_id = u and m.active and m.membership_role in ('OWNER','RECRUITMENT_STAFF')) then
    raise exception 'not_authorised';
  end if;
  select * into d from public.drl_recruitment_departments where franchise_id = p_franchise_id;
  if not found then raise exception 'recruitment_department_unavailable'; end if;
  select * into p from public.drl_recruitment_prospects where prospect_id = p_prospect_id and franchise_id = p_franchise_id for update;
  if not found then raise exception 'prospect_not_found'; end if;
  if p_next_status = 'SHORTLISTED' then
    if d.current_role not in ('MANAGER','OFFICER') or p.status <> 'IDENTIFIED' then raise exception 'shortlist_not_permitted'; end if;
    event_name := 'PROSPECT_SHORTLISTED';
  elsif p_next_status = 'REFERRED' then
    if d.current_role <> 'OFFICER' or p.status <> 'SHORTLISTED' then raise exception 'referral_not_permitted'; end if;
    event_name := 'PROSPECT_REFERRED';
  elsif p_next_status = 'CLOSED' then
    if p.status not in ('IDENTIFIED','SHORTLISTED','REFERRED') then raise exception 'invalid_prospect_transition'; end if;
    event_name := 'PROSPECT_CLOSED';
  else raise exception 'invalid_prospect_transition'; end if;
  update public.drl_recruitment_prospects set status = p_next_status, updated_at = now() where prospect_id = p_prospect_id;
  insert into public.drl_recruitment_audit(franchise_id, prospect_id, actor_user_id, event_type, event_data)
    values (p_franchise_id, p_prospect_id, u, event_name, jsonb_build_object('from', p.status, 'to', p_next_status, 'target_mode', p.target_mode));
  return jsonb_build_object('prospect_id', p_prospect_id, 'status', p_next_status, 'target_mode', p.target_mode);
end $$;

revoke all on function public.drl_recruitment_upgrade_role(uuid) from public, anon;
revoke all on function public.drl_recruitment_create_prospect(uuid,text,text,text,text) from public, anon;
revoke all on function public.drl_recruitment_transition_prospect(uuid,uuid,text) from public, anon;
grant execute on function public.drl_recruitment_upgrade_role(uuid) to authenticated;
grant execute on function public.drl_recruitment_create_prospect(uuid,text,text,text,text) to authenticated;
grant execute on function public.drl_recruitment_transition_prospect(uuid,uuid,text) to authenticated;

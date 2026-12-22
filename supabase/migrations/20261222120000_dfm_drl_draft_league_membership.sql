-- DFM-owned DRL Draft league, season and participation foundation.
-- Classic competition data is intentionally not referenced by this schema.

create table public.dfm_drl_draft_leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  created_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'setup' check (status in ('setup', 'active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dfm_drl_draft_seasons (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.dfm_drl_draft_leagues(id) on delete restrict,
  season_name text not null check (char_length(btrim(season_name)) between 1 and 80),
  status text not null default 'setup' check (status in ('setup', 'active', 'completed', 'cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  started_at timestamptz,
  created_at timestamptz not null default now(),
  unique (league_id, season_name),
  unique (id, league_id),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check ((status <> 'active') or started_at is not null)
);

create table public.dfm_drl_draft_memberships (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.dfm_drl_draft_leagues(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  franchise_user_id uuid not null references public.dfm_franchises(user_id) on delete restrict,
  membership_role text not null default 'manager' check (membership_role in ('commissioner', 'manager')),
  status text not null default 'pending' check (status in ('pending', 'active', 'removed')),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  unique (league_id, user_id),
  unique (league_id, franchise_user_id),
  unique (id, league_id),
  check (user_id = franchise_user_id),
  check ((status <> 'active') or approved_at is not null)
);

create table public.dfm_drl_draft_participation (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null,
  season_id uuid not null,
  membership_id uuid not null,
  status text not null default 'registered' check (status in ('registered', 'withdrawn')),
  registered_at timestamptz not null default now(),
  unique (season_id, membership_id),
  foreign key (season_id, league_id)
    references public.dfm_drl_draft_seasons(id, league_id) on delete restrict,
  foreign key (membership_id, league_id)
    references public.dfm_drl_draft_memberships(id, league_id) on delete restrict
);

create index dfm_drl_draft_seasons_league_idx
  on public.dfm_drl_draft_seasons(league_id, status);
create index dfm_drl_draft_memberships_user_idx
  on public.dfm_drl_draft_memberships(user_id, status);
create index dfm_drl_draft_participation_season_idx
  on public.dfm_drl_draft_participation(season_id, status);

create or replace function public.dfm_guard_drl_draft_season_start()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  active_participants integer;
begin
  if new.status = 'active' and old.status is distinct from 'active' then
    select count(*)
      into active_participants
      from public.dfm_drl_draft_participation p
      join public.dfm_drl_draft_memberships m
        on m.id = p.membership_id and m.league_id = p.league_id
     where p.season_id = new.id
       and p.league_id = new.league_id
       and p.status = 'registered'
       and m.status = 'active';

    if active_participants < 7 then
      raise exception 'A DRL Draft season requires at least 7 approved participating managers to start'
        using errcode = 'check_violation';
    end if;

    new.started_at := coalesce(new.started_at, pg_catalog.now());
  end if;

  return new;
end;
$$;

create trigger dfm_drl_draft_season_start_guard
before update of status on public.dfm_drl_draft_seasons
for each row execute function public.dfm_guard_drl_draft_season_start();

create or replace function public.dfm_guard_drl_draft_membership_lock()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  target_league uuid;
begin
  target_league := case when tg_op = 'DELETE' then old.league_id else new.league_id end;

  if exists (
    select 1
      from public.dfm_drl_draft_seasons s
     where s.league_id = target_league
       and s.status = 'active'
  ) then
    raise exception 'Draft league membership is locked while a season is active'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger dfm_drl_draft_membership_lock
before update or delete on public.dfm_drl_draft_memberships
for each row execute function public.dfm_guard_drl_draft_membership_lock();

create or replace function public.dfm_guard_drl_draft_participation_lock()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  target_season uuid;
begin
  target_season := case when tg_op = 'DELETE' then old.season_id else new.season_id end;

  if exists (
    select 1
      from public.dfm_drl_draft_seasons s
     where s.id = target_season
       and s.status = 'active'
  ) then
    raise exception 'Draft season participation is locked after the season starts'
      using errcode = 'object_not_in_prerequisite_state';
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger dfm_drl_draft_participation_lock
before update or delete on public.dfm_drl_draft_participation
for each row execute function public.dfm_guard_drl_draft_participation_lock();

alter table public.dfm_drl_draft_leagues enable row level security;
alter table public.dfm_drl_draft_seasons enable row level security;
alter table public.dfm_drl_draft_memberships enable row level security;
alter table public.dfm_drl_draft_participation enable row level security;

create policy "Draft league members and creator can read leagues"
on public.dfm_drl_draft_leagues for select to authenticated
using (
  created_by = (select auth.uid())
  or exists (
    select 1 from public.dfm_drl_draft_memberships m
     where m.league_id = id
       and m.user_id = (select auth.uid())
       and m.status = 'active'
  )
);

create policy "Users create Draft leagues for themselves"
on public.dfm_drl_draft_leagues for insert to authenticated
with check (created_by = (select auth.uid()));

create policy "League creator manages Draft league"
on public.dfm_drl_draft_leagues for update to authenticated
using (created_by = (select auth.uid()))
with check (created_by = (select auth.uid()));

create policy "Draft league members can read seasons"
on public.dfm_drl_draft_seasons for select to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id
       and (
         l.created_by = (select auth.uid())
         or exists (
           select 1 from public.dfm_drl_draft_memberships m
            where m.league_id = l.id
              and m.user_id = (select auth.uid())
              and m.status = 'active'
         )
       )
  )
);

create policy "League creator manages seasons"
on public.dfm_drl_draft_seasons for all to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
);

create policy "Draft members and league creator can read memberships"
on public.dfm_drl_draft_memberships for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
  or exists (
    select 1 from public.dfm_drl_draft_memberships self
     where self.league_id = league_id
       and self.user_id = (select auth.uid())
       and self.status = 'active'
  )
);

create policy "Managers request membership for their own franchise"
on public.dfm_drl_draft_memberships for insert to authenticated
with check (
  user_id = (select auth.uid())
  and franchise_user_id = (select auth.uid())
  and membership_role = 'manager'
  and status = 'pending'
  and approved_at is null
  and exists (
    select 1 from public.dfm_franchises f
     where f.user_id = (select auth.uid())
  )
);

create policy "League creator approves or removes memberships"
on public.dfm_drl_draft_memberships for update to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
);

create policy "Draft participants and league creator can read participation"
on public.dfm_drl_draft_participation for select to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_memberships m
    join public.dfm_drl_draft_leagues l on l.id = m.league_id
    where m.id = membership_id
      and (
        m.user_id = (select auth.uid())
        or l.created_by = (select auth.uid())
        or exists (
          select 1 from public.dfm_drl_draft_memberships self
           where self.league_id = m.league_id
             and self.user_id = (select auth.uid())
             and self.status = 'active'
        )
      )
  )
);

create policy "League creator manages season participation"
on public.dfm_drl_draft_participation for all to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
);

revoke all on public.dfm_drl_draft_leagues,
  public.dfm_drl_draft_seasons,
  public.dfm_drl_draft_memberships,
  public.dfm_drl_draft_participation from anon;

grant select, insert, update on public.dfm_drl_draft_leagues to authenticated;
grant select, insert, update on public.dfm_drl_draft_seasons to authenticated;
grant select, insert, update on public.dfm_drl_draft_memberships to authenticated;
grant select, insert, update on public.dfm_drl_draft_participation to authenticated;

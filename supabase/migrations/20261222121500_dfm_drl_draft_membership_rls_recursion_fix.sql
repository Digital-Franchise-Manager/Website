-- Remove self-referential membership policy predicates to avoid RLS recursion.
drop policy if exists "Draft members and league creator can read memberships"
  on public.dfm_drl_draft_memberships;

create policy "Users and league creators can read memberships"
on public.dfm_drl_draft_memberships for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.dfm_drl_draft_leagues l
     where l.id = league_id and l.created_by = (select auth.uid())
  )
);

drop policy if exists "Draft participants and league creator can read participation"
  on public.dfm_drl_draft_participation;

create policy "Participants and league creators can read participation"
on public.dfm_drl_draft_participation for select to authenticated
using (
  exists (
    select 1 from public.dfm_drl_draft_memberships m
    join public.dfm_drl_draft_leagues l on l.id = m.league_id
    where m.id = membership_id
      and (
        m.user_id = (select auth.uid())
        or l.created_by = (select auth.uid())
      )
  )
);

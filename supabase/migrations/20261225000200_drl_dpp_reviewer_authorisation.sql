-- Stage 6: database-enforced DPP reviewer authorisation.
-- Source migration only. Do not apply to hosted Supabase without separate approval.
-- Trusted administrative backend code provisions active reviewer IDs in this table.
create table if not exists public.drl_dpp_reviewers (
  reviewer_id uuid primary key references auth.users(id) on delete restrict,
  active boolean not null default true,
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id),
  revoked_at timestamptz,
  revoked_by uuid references auth.users(id),
  check ((active and revoked_at is null) or (not active and revoked_at is not null))
);

alter table public.drl_dpp_reviewers enable row level security;
revoke all on public.drl_dpp_reviewers from public, anon, authenticated;
grant select, insert, update on public.drl_dpp_reviewers to service_role;

create or replace function public.drl_enforce_dpp_reviewer()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.decision = 'PENDING'
     and new.decision in ('APPROVED','REJECTED') then
    if new.reviewed_by is null
       or not exists (
         select 1
           from public.drl_dpp_reviewers r
          where r.reviewer_id = new.reviewed_by
            and r.active = true
            and r.revoked_at is null
       ) then
      raise exception 'dpp_reviewer_not_authorised';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.drl_enforce_dpp_reviewer() from public, anon, authenticated;
drop trigger if exists drl_dpp_reviewer_authorisation on public.drl_dpp_assessments;
create trigger drl_dpp_reviewer_authorisation
before update of decision on public.drl_dpp_assessments
for each row
execute function public.drl_enforce_dpp_reviewer();

comment on table public.drl_dpp_reviewers is
  'Server-managed allow-list of users authorised to approve or reject DPP assessments.';

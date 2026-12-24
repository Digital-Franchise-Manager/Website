-- DPP assessment workflow. Source migration only; do not apply to hosted production without separate approval.
-- Application/service-role code must call the repository's transactional decision-and-publication operation.
create table if not exists public.drl_dpp_assessments (
  assessment_id uuid primary key default gen_random_uuid(),
  player_id text not null references public.drl_players(player_id),
  primary_position text not null check (primary_position in ('HOK','MID','EDG','HLF','CTR','WFB')),
  candidate_secondary_position text check (candidate_secondary_position is null or candidate_secondary_position in ('HOK','MID','EDG','HLF','CTR','WFB')),
  decision text not null default 'PENDING' check (decision in ('PENDING','APPROVED','REJECTED')),
  assessed_at timestamptz not null,
  effective_from timestamptz not null,
  source_code text not null references public.drl_provider_sources(source_code),
  source_revision text not null,
  revision integer not null check (revision > 0),
  submitted_by uuid not null references auth.users(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player_id, source_code, source_revision, revision),
  check (candidate_secondary_position is null or candidate_secondary_position <> primary_position),
  check (
    (decision = 'PENDING' and reviewed_by is null and reviewed_at is null)
    or
    (decision in ('APPROVED','REJECTED') and reviewed_by is not null and reviewed_at is not null)
  ),
  check (decision <> 'APPROVED' or candidate_secondary_position is not null)
);

create index if not exists drl_dpp_assessments_player_effective_idx
  on public.drl_dpp_assessments (player_id, effective_from desc, revision desc);
create index if not exists drl_dpp_assessments_pending_idx
  on public.drl_dpp_assessments (assessed_at)
  where decision = 'PENDING';

create table if not exists public.drl_dpp_assessment_evidence (
  evidence_id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.drl_dpp_assessments(assessment_id) on delete restrict,
  evidence_reference text not null check (length(trim(evidence_reference)) between 1 and 2048),
  evidence_kind text not null default 'SOURCE_REFERENCE' check (evidence_kind in ('SOURCE_REFERENCE','DOCUMENT_REFERENCE','MATCH_REFERENCE','ADMIN_NOTE')),
  evidence_sha256 text check (evidence_sha256 is null or evidence_sha256 ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);
create index if not exists drl_dpp_assessment_evidence_assessment_idx
  on public.drl_dpp_assessment_evidence (assessment_id);

create table if not exists public.drl_dpp_assessment_events (
  event_id bigint generated always as identity primary key,
  assessment_id uuid not null references public.drl_dpp_assessments(assessment_id) on delete restrict,
  event_type text not null check (event_type in ('SUBMITTED','APPROVED','REJECTED','PUBLISHED')),
  actor_user_id uuid references auth.users(id),
  previous_decision text check (previous_decision is null or previous_decision in ('PENDING','APPROVED','REJECTED')),
  new_decision text check (new_decision is null or new_decision in ('PENDING','APPROVED','REJECTED')),
  event_note text,
  created_at timestamptz not null default now()
);
create index if not exists drl_dpp_assessment_events_assessment_idx
  on public.drl_dpp_assessment_events (assessment_id, created_at);

alter table public.drl_dpp_assessments enable row level security;
alter table public.drl_dpp_assessment_evidence enable row level security;
alter table public.drl_dpp_assessment_events enable row level security;

-- No direct client access. Trusted server-side code uses the service role and
-- must enforce reviewer allow-lists and transactional publication semantics.
revoke all on public.drl_dpp_assessments, public.drl_dpp_assessment_evidence, public.drl_dpp_assessment_events from anon, authenticated;
grant select, insert, update on public.drl_dpp_assessments to service_role;
grant select, insert on public.drl_dpp_assessment_evidence to service_role;
grant select, insert on public.drl_dpp_assessment_events to service_role;
grant usage, select on sequence public.drl_dpp_assessment_events_event_id_seq to service_role;

comment on table public.drl_dpp_assessments is 'Source-backed DPP assessment decisions; published eligibility remains in drl_player_positions.';
comment on table public.drl_dpp_assessment_evidence is 'Evidence references retained against each immutable assessment revision.';
comment on table public.drl_dpp_assessment_events is 'Append-only DPP workflow audit events.';


-- Atomically records a reviewer decision and publishes approved eligibility.
-- Execute only from trusted server-side service-role code after its reviewer policy check.
create or replace function public.drl_decide_dpp_assessment(
  p_assessment_id uuid,
  p_expected_revision integer,
  p_decision text,
  p_reviewer_id uuid,
  p_reviewed_at timestamptz,
  p_review_note text default null
) returns public.drl_dpp_assessments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  a public.drl_dpp_assessments%rowtype;
  result_row public.drl_dpp_assessments%rowtype;
  previous_position record;
begin
  if p_decision not in ('APPROVED','REJECTED')
     or p_expected_revision < 1
     or p_reviewer_id is null
     or p_reviewed_at is null then
    raise exception 'invalid_dpp_decision';
  end if;

  select * into a
  from public.drl_dpp_assessments
  where assessment_id = p_assessment_id
  for update;

  if not found then raise exception 'dpp_assessment_not_found'; end if;
  if a.decision <> 'PENDING' then raise exception 'dpp_assessment_already_decided'; end if;
  if a.revision <> p_expected_revision then raise exception 'dpp_revision_conflict'; end if;
  if p_decision = 'APPROVED' and a.candidate_secondary_position is null then
    raise exception 'approved_dpp_requires_secondary_position';
  end if;

  if p_decision = 'APPROVED' then
    -- Preserve historical intervals while ending any prior active assignment.
    update public.drl_player_positions
       set effective_to = a.effective_from - interval '1 microsecond'
     where player_id = a.player_id
       and effective_from < a.effective_from
       and (effective_to is null or effective_to >= a.effective_from);

    -- Re-publication at an already-used boundary is rejected rather than
    -- silently rewriting an existing historical classification.
    if exists (
      select 1 from public.drl_player_positions
       where player_id = a.player_id and effective_from = a.effective_from
    ) then
      raise exception 'dpp_effective_boundary_already_published';
    end if;

    insert into public.drl_player_positions
      (player_id, position_code, effective_from, effective_to, source_code, source_revision)
    values
      (a.player_id, a.primary_position, a.effective_from, null, a.source_code, a.source_revision),
      (a.player_id, a.candidate_secondary_position, a.effective_from, null, a.source_code, a.source_revision);
  end if;

  update public.drl_dpp_assessments
     set decision = p_decision,
         reviewed_by = p_reviewer_id,
         reviewed_at = p_reviewed_at,
         review_note = nullif(trim(p_review_note), ''),
         updated_at = now()
   where assessment_id = p_assessment_id
   returning * into result_row;

  insert into public.drl_dpp_assessment_events
    (assessment_id, event_type, actor_user_id, previous_decision, new_decision, event_note)
  values
    (p_assessment_id, p_decision, p_reviewer_id, 'PENDING', p_decision, nullif(trim(p_review_note), ''));

  if p_decision = 'APPROVED' then
    insert into public.drl_dpp_assessment_events
      (assessment_id, event_type, actor_user_id, previous_decision, new_decision)
    values
      (p_assessment_id, 'PUBLISHED', p_reviewer_id, 'PENDING', 'APPROVED');
  end if;

  return result_row;
end;
$$;

revoke all on function public.drl_decide_dpp_assessment(uuid, integer, text, uuid, timestamptz, text) from public, anon, authenticated;
grant execute on function public.drl_decide_dpp_assessment(uuid, integer, text, uuid, timestamptz, text) to service_role;


-- Creates a pending assessment, its evidence references and its audit event atomically.
create or replace function public.drl_submit_dpp_assessment(
  p_player_id text,
  p_primary_position text,
  p_candidate_secondary_position text,
  p_assessed_at timestamptz,
  p_effective_from timestamptz,
  p_source_code text,
  p_source_revision text,
  p_revision integer,
  p_submitted_by uuid,
  p_evidence jsonb
) returns public.drl_dpp_assessments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result_row public.drl_dpp_assessments%rowtype;
  evidence_item jsonb;
begin
  if p_revision < 1
     or p_submitted_by is null
     or jsonb_typeof(p_evidence) <> 'array'
     or jsonb_array_length(p_evidence) = 0 then
    raise exception 'invalid_dpp_assessment';
  end if;
  if not exists (
    select 1 from public.drl_provider_sources
     where source_code = p_source_code and approved_for_import = true
  ) then
    raise exception 'dpp_source_not_approved';
  end if;

  insert into public.drl_dpp_assessments
    (player_id, primary_position, candidate_secondary_position, decision,
     assessed_at, effective_from, source_code, source_revision, revision, submitted_by)
  values
    (p_player_id, p_primary_position, p_candidate_secondary_position, 'PENDING',
     p_assessed_at, p_effective_from, p_source_code, p_source_revision, p_revision, p_submitted_by)
  returning * into result_row;

  for evidence_item in select value from jsonb_array_elements(p_evidence)
  loop
    if jsonb_typeof(evidence_item) <> 'object'
       or length(trim(coalesce(evidence_item->>'reference',''))) not between 1 and 2048 then
      raise exception 'invalid_dpp_evidence';
    end if;
    insert into public.drl_dpp_assessment_evidence
      (assessment_id, evidence_reference, evidence_kind, evidence_sha256)
    values
      (result_row.assessment_id,
       evidence_item->>'reference',
       coalesce(evidence_item->>'kind','SOURCE_REFERENCE'),
       nullif(evidence_item->>'sha256',''));
  end loop;

  insert into public.drl_dpp_assessment_events
    (assessment_id, event_type, actor_user_id, previous_decision, new_decision)
  values
    (result_row.assessment_id, 'SUBMITTED', p_submitted_by, null, 'PENDING');

  return result_row;
end;
$$;

revoke all on function public.drl_submit_dpp_assessment(text, text, text, timestamptz, timestamptz, text, text, integer, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.drl_submit_dpp_assessment(text, text, text, timestamptz, timestamptz, text, text, integer, uuid, jsonb) to service_role;

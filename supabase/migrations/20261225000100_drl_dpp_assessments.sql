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

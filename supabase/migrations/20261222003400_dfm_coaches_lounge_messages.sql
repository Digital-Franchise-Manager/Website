create table if not exists public.dfm_coaches_lounge_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.dfm_franchises(user_id) on delete cascade,
  scope text not null check (scope in ('personal', 'franchise')),
  sport_key text null check (sport_key is null or sport_key = 'drl'),
  competition_mode text null check (competition_mode is null or competition_mode in ('classic', 'draft')),
  competition_key text null check (competition_key is null or (char_length(btrim(competition_key)) between 1 and 120)),
  competition_name text null check (competition_name is null or (char_length(btrim(competition_name)) between 1 and 120)),
  message_type text not null check (message_type in ('coaching_recommendation', 'trade_request', 'league_update', 'live_match')),
  priority text not null default 'normal' check (priority in ('normal', 'high', 'critical')),
  sender_kind text not null check (sender_kind in ('staff', 'system', 'member')),
  sender_name text not null check (char_length(btrim(sender_name)) between 1 and 100),
  sender_role text null check (sender_role is null or char_length(btrim(sender_role)) <= 100),
  subject text not null check (char_length(btrim(subject)) between 1 and 180),
  body text not null check (char_length(btrim(body)) between 1 and 12000),
  action_status text not null default 'none' check (action_status in ('none', 'pending', 'accepted', 'declined', 'countered', 'expired')),
  read_at timestamptz null,
  archived_at timestamptz null,
  created_at timestamptz not null default now(),
  expires_at timestamptz null,
  constraint dfm_coaches_lounge_competition_context_check check (
    (competition_key is null and competition_name is null and competition_mode is null)
    or (sport_key = 'drl' and competition_key is not null and competition_name is not null and competition_mode is not null)
  ),
  constraint dfm_coaches_lounge_scope_context_check check (
    scope = 'franchise' or (sport_key is null and competition_key is null and competition_name is null and competition_mode is null)
  )
);

create index if not exists dfm_coaches_lounge_user_created_idx
  on public.dfm_coaches_lounge_messages (user_id, created_at desc);
create index if not exists dfm_coaches_lounge_competition_unread_idx
  on public.dfm_coaches_lounge_messages (user_id, competition_key, created_at desc)
  where read_at is null and archived_at is null;
create index if not exists dfm_coaches_lounge_action_idx
  on public.dfm_coaches_lounge_messages (user_id, created_at desc)
  where action_status = 'pending' and archived_at is null;

alter table public.dfm_coaches_lounge_messages enable row level security;

drop policy if exists dfm_coaches_lounge_select_own on public.dfm_coaches_lounge_messages;
create policy dfm_coaches_lounge_select_own
  on public.dfm_coaches_lounge_messages
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists dfm_coaches_lounge_update_own on public.dfm_coaches_lounge_messages;
create policy dfm_coaches_lounge_update_own
  on public.dfm_coaches_lounge_messages
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on table public.dfm_coaches_lounge_messages from anon, authenticated;
grant select on table public.dfm_coaches_lounge_messages to authenticated;
grant update (read_at, archived_at, action_status) on table public.dfm_coaches_lounge_messages to authenticated;
grant all on table public.dfm_coaches_lounge_messages to service_role;

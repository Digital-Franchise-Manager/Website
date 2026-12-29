-- DFM AI franchise logo generation: three total batches, nine concepts per batch.
create table if not exists public.dfm_franchise_logo_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_number smallint not null check (attempt_number between 1 and 3),
  status text not null default 'generating' check (status in ('generating','complete','selected','failed')),
  prompt text not null default '',
  concepts jsonb not null default '[]'::jsonb check (jsonb_typeof(concepts) = 'array'),
  selected_concept_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, attempt_number)
);

alter table public.dfm_franchise_logo_generations enable row level security;
create policy "Users can read own logo generations" on public.dfm_franchise_logo_generations
  for select to authenticated using (auth.uid() = user_id);
revoke all on public.dfm_franchise_logo_generations from anon;
grant select on public.dfm_franchise_logo_generations to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('dfm-franchise-logos','dfm-franchise-logos',false,5242880,array['image/svg+xml'])
on conflict (id) do nothing;

create policy "Franchise owners can read own generated logos" on storage.objects
  for select to authenticated using (bucket_id='dfm-franchise-logos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Franchise owners can upload own generated logos" on storage.objects
  for insert to authenticated with check (bucket_id='dfm-franchise-logos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Franchise owners can delete own generated logos" on storage.objects
  for delete to authenticated using (bucket_id='dfm-franchise-logos' and (storage.foldername(name))[1]=auth.uid()::text);

create or replace function public.dfm_reserve_franchise_logo_generation(p_prompt text)
returns table(generation_id uuid, attempt_number smallint)
language plpgsql security definer set search_path=public
as $$
declare v_user uuid := auth.uid(); v_attempt smallint;
begin
  if v_user is null then raise exception 'authentication_required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text,0));
  update public.dfm_franchise_logo_generations g set status='failed',updated_at=now()
    where g.user_id=v_user and g.status='generating' and g.created_at < now()-interval '20 minutes';
  delete from public.dfm_franchise_logo_generations g where g.user_id=v_user and g.status='failed';
  select coalesce(max(g.attempt_number),0)+1 into v_attempt
    from public.dfm_franchise_logo_generations g where g.user_id=v_user;
  if v_attempt > 3 then raise exception 'generation_limit_reached'; end if;
  insert into public.dfm_franchise_logo_generations(user_id,attempt_number,prompt)
    values(v_user,v_attempt,left(coalesce(p_prompt,''),900))
    returning dfm_franchise_logo_generations.id, dfm_franchise_logo_generations.attempt_number into generation_id,attempt_number;
  return next;
end $$;

create or replace function public.dfm_complete_franchise_logo_generation(p_generation_id uuid,p_concepts jsonb)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  if auth.uid() is null or jsonb_typeof(p_concepts)<>'array' or jsonb_array_length(p_concepts)<>9 then
    raise exception 'invalid_generation';
  end if;
  update public.dfm_franchise_logo_generations
    set concepts=p_concepts,status='complete',updated_at=now()
    where id=p_generation_id and user_id=auth.uid() and status='generating';
  return found;
end $$;

create or replace function public.dfm_fail_franchise_logo_generation(p_generation_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
begin
  update public.dfm_franchise_logo_generations set status='failed',updated_at=now()
    where id=p_generation_id and user_id=auth.uid() and status='generating';
  return found;
end $$;

create or replace function public.dfm_select_franchise_logo(p_concept_id uuid)
returns boolean language plpgsql security definer set search_path=public
as $$
declare v_generation uuid;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  select g.id into v_generation from public.dfm_franchise_logo_generations g
    where g.user_id=auth.uid() and g.status in ('complete','selected')
      and exists(select 1 from jsonb_array_elements(g.concepts) as concept(value) where concept.value->>'id'=p_concept_id::text)
    limit 1;
  if v_generation is null then raise exception 'logo_concept_not_found'; end if;
  update public.dfm_franchise_logo_generations set status='complete',selected_concept_id=null,updated_at=now()
    where user_id=auth.uid() and status='selected';
  update public.dfm_franchise_logo_generations set status='selected',selected_concept_id=p_concept_id,updated_at=now()
    where id=v_generation;
  return true;
end $$;

revoke all on function public.dfm_reserve_franchise_logo_generation(text) from public, anon;
revoke all on function public.dfm_complete_franchise_logo_generation(uuid,jsonb) from public, anon;
revoke all on function public.dfm_fail_franchise_logo_generation(uuid) from public, anon;
revoke all on function public.dfm_select_franchise_logo(uuid) from public, anon;
grant execute on function public.dfm_reserve_franchise_logo_generation(text) to authenticated;
grant execute on function public.dfm_complete_franchise_logo_generation(uuid,jsonb) to authenticated;
grant execute on function public.dfm_fail_franchise_logo_generation(uuid) to authenticated;
grant execute on function public.dfm_select_franchise_logo(uuid) to authenticated;

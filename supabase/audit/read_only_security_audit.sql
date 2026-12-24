-- DFM JARVIS read-only security audit
-- SELECT statements only. Safe for catalog inspection; does not mutate production.
-- Run with a role permitted to inspect the relevant PostgreSQL catalogs.

-- 1. RLS state and policy counts for public tables.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as force_rls,
  count(p.policyname) as policy_count
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p
  on p.schemaname = n.nspname and p.tablename = c.relname
where n.nspname = 'public' and c.relkind = 'r'
group by n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity
order by c.relname;

-- 2. SECURITY DEFINER functions, effective execute grants, and review signals.
-- These signals are triage aids, not automatic vulnerability verdicts.
select
  n.nspname as schema_name,
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as function_owner,
  p.prosecdef as security_definer,
  p.provolatile as volatility,
  has_function_privilege('anon', p.oid, 'EXECUTE') as anon_can_execute,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute,
  has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_can_execute,
  has_function_privilege('public', p.oid, 'EXECUTE') as public_can_execute,
  coalesce(array_to_string(p.proconfig, ', '), '') as function_settings,
  position('auth.uid' in pg_get_functiondef(p.oid)) > 0 as references_auth_uid,
  position('auth.jwt' in pg_get_functiondef(p.oid)) > 0 as references_auth_jwt,
  pg_get_functiondef(p.oid) as function_definition_for_manual_review
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind = 'f' and p.prosecdef
order by p.proname, arguments;

-- 3. Public schema table grants for API-facing roles.
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;

-- 4. Storage object policies. Confirm private-bucket policy boundaries.
select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'storage'
order by tablename, policyname;

-- 5. Foreign-key definitions and available indexes for manual coverage review.
select
  con.conrelid::regclass as referencing_table,
  con.conname as constraint_name,
  pg_get_constraintdef(con.oid) as definition,
  coalesce((
    select string_agg(pg_get_indexdef(i.indexrelid), E'\n' order by i.indexrelid::regclass::text)
    from pg_index i
    where i.indrelid = con.conrelid
      and i.indisvalid
      and i.indisready
  ), '') as table_indexes_for_manual_coverage_review
from pg_constraint con
where con.contype = 'f'
  and con.connamespace = 'public'::regnamespace
order by con.conrelid::regclass::text, con.conname;

-- Read-only release check in Supabase SQL Editor after 029.
-- Expect the first four flags true and the two error counts zero.
select
 position('city supplies 029' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as supplies_ready,
 has_function_privilege('authenticated','public.vdo_career(text,text,uuid,bigint,float8,float8,float8,float8,float8)','execute') and
 not has_function_privilege('anon','public.vdo_career(text,text,uuid,bigint,float8,float8,float8,float8,float8)','execute') as career_access,
 has_function_privilege('service_role','public.vdo_submit_feedback(uuid,uuid,text,text,text,text)','execute') and
 not has_function_privilege('authenticated','public.vdo_submit_feedback(uuid,uuid,text,text,text,text)','execute') and
 not has_function_privilege('anon','public.vdo_submit_feedback(uuid,uuid,text,text,text,text)','execute') as feedback_access,
 coalesce((select enabled from vdo_private.feedback_control where id=1),false) as feedback_enabled,
 (select count(*) from vdo_private.discrepancies) as ledger_mismatches,
 (select count(*) from public.vdo_profiles p
  where jsonb_typeof(p.supplies) is distinct from 'object' or exists (
    select from jsonb_each(case when jsonb_typeof(p.supplies)='object' then p.supplies else '{}'::jsonb end) s
    where s.key not in ('coffee','bread','water','milkTea','pho') or s.value::text !~ '^[0-9]$'
  )) as invalid_bags,
 (select count(*) from vdo_private.feedback where category='bug' and created_at>=now()-interval '24 hours') as bugs_24h;

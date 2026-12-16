-- Expect both flags true and invalid_looks zero.
select '035' as version,
 position($keys$val-array['skin','hair','pants','accessory','cut','face','top']$keys$
   in pg_get_functiondef('vdo_private.vdo_sync(uuid,jsonb)'::regprocedure))>0 as styles_ready,
 not has_function_privilege('authenticated','vdo_private.vdo_sync(uuid,jsonb)','execute')
   and not has_function_privilege('anon','vdo_private.vdo_sync(uuid,jsonb)','execute') as private_sync,
 (select count(*) from public.vdo_cloud c where c.field='look' and exists(
   select from jsonb_each(c.value) e where e.key in ('cut','face','top') and
     (jsonb_typeof(e.value)<>'number' or e.value::text !~ '^[0-3]$'))) as invalid_looks;

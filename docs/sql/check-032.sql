-- Read only. Expect both flags true and both counts zero.
with working as (
 select owner,v->'shift'->>'driver' as driver,v->'shift'->>'vehicle' as vehicle
 from public.vdo_profiles cross join lateral jsonb_each(business) b(k,v)
 where v->'shift'->>'vehicle' is not null
)
select '032' as version,
 position('fleet wash 032' in pg_get_functiondef('vdo_private.vdo_career'::regproc))>0 as fleet_ready,
 not has_function_privilege('authenticated','vdo_private.vdo_career'::regproc,'EXECUTE') as private_rpc,
 (select count(*) from (select owner,driver from working group by owner,driver having count(*)>1) d) as duplicate_drivers,
 (select count(*) from (select owner,vehicle from working group by owner,vehicle having count(*)>1) v) as duplicate_vehicles;

-- Read-only after SQL 044. Expect both flags true and integrity counts zero.
-- Alerts include rejected attempts and network retries. Review before drawing conclusions.
select
 position('online 044' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as online_ready,
 (select bool_and(c.relrowsecurity and not has_any_column_privilege(r.name,c.oid,'INSERT,UPDATE')
   and not has_table_privilege(r.name,c.oid,'DELETE,TRUNCATE'))
   from pg_class c cross join (values ('anon'::name),('authenticated'::name)) r(name)
   where c.oid in ('public.vdo_profiles'::regclass,'public.vdo_ledger'::regclass,
    'public.vdo_cloud'::regclass,'public.vdo_seats'::regclass,'public.vdo_rooms'::regclass,
    'vdo_private.guilds'::regclass,'vdo_private.drivers'::regclass,'public.vdo_freight'::regclass)) as writes_protected,
 (select count(*) from vdo_private.discrepancies) as ledger_mismatches,
 (select count(*) from public.vdo_profiles where balance<0 or xp<0 or not (vehicle=any(owned))
   or cardinality(owned)<>(select count(distinct v) from unnest(owned) v)) as invalid_profiles,
 (select count(*) from public.vdo_cloud where field not in ('shirt','look','souvenirs','stamps')
   and field not like 'care:%') as unexpected_cloud_fields,
 (select count(*) from (select riding from public.vdo_seats where riding is not null
    group by riding having count(*)>3) overloaded) as excess_passengers,
 (select coalesce(sum(hits),0) from vdo_private.alerts where bucket>=now()-interval '24 hours') as alerts_24h;

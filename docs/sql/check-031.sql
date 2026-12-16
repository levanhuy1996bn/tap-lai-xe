-- Read only. Expect all flags true and both counters zero.
select '031' as version,
 position('road care 031' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as road_ready,
 exists(select from information_schema.columns where table_schema='public'
  and table_name='vdo_profiles' and column_name='road' and data_type='jsonb') as road_profiles,
 not has_table_privilege('authenticated','public.vdo_ledger','INSERT') as ledger_protected,
 (select count(*) from public.vdo_profiles where jsonb_array_length(road->'due')>10) as invalid_tickets,
 (select count(*) from public.vdo_ledger where action in ('fuel','tow','insure','roadfix','fine') and amount>=0) as invalid_charges;

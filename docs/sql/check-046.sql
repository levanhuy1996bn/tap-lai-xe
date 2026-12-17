select '046' as version,
 position('passenger 046' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as appointments,
 exists(select 1 from information_schema.columns where table_schema='public' and table_name='vdo_ledger'
   and column_name='trip_review' and data_type='jsonb') as reviews;

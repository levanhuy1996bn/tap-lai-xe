select '058' as version,position('agriculture 058' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as agriculture;

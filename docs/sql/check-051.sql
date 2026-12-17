select '051' as version,position('expressway 051' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as expressway;

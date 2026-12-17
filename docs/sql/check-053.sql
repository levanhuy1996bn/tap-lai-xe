select '053' as version,position('municipal 053' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as municipal;

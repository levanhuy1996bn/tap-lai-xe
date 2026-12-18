select '056' as version,position('airport 056' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as airport;

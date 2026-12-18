select '059' as version,position('regulars 059' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as regulars;

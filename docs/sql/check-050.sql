select '050' as version,position('ferry 050' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as ferry;

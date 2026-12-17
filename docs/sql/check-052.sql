select '052' as version,position('parking 052' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as parking;

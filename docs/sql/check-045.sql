select '045' as version,
 position('bicycle 045' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as bicycle;

select '042' as version,
 position('housing 042' in pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure))>0 as housing,
 position('themes' in pg_get_functiondef('public.vdo_social'::regproc))>0 as visits;

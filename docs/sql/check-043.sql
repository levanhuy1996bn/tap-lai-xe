select '043' as version,
 position('transport 043' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as transport,
 position('food,parcel,express' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as triple,
 position('990000,290000' in pg_get_functiondef('vdo_private.vdo_career'::regproc))>0 as fleet;

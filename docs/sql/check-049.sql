select '049' as version,position('shared route 049' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as shared_route;

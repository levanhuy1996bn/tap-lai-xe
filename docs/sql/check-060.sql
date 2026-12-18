select '060' as version,position('carrier 060' in pg_get_functiondef('vdo_private.vdo_career'::regproc))>0 as carrier;

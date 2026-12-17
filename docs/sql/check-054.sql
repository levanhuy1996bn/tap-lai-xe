select '054' as version, position('rentals 054' in pg_get_functiondef('vdo_private.vdo_career'::regproc))>0 as rentals;

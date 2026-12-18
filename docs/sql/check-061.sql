select '061' as version,position('auctions 061' in pg_get_functiondef('public.vdo_career'::regproc))>0
 and to_regclass('vdo_private.auctions') is not null as auctions;

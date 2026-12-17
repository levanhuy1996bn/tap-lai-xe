select '044' as version,
 position('nearChat' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as proximity,
 position('p_op=''askRide'' then s.id' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as passengers,
 position('d.work_week' in pg_get_functiondef('public.vdo_guild'::regproc))>0 as jobs,
 position('trips=5' in pg_get_functiondef('vdo_private.guild_trip'::regproc))>0 as weekly;

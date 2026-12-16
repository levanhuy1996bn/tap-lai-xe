-- Read-only after 041. Expect four true flags and three zero counts.
select
 position('driver life 040' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as driver_life_ready,
 position('room activities 041' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as events_ready,
 position('guild garage 041' in pg_get_functiondef('public.vdo_guild'::regproc))>0 as guild_ready,
 (select bool_and(c.relrowsecurity and
   not has_any_column_privilege(r.name,c.oid,'INSERT,UPDATE') and
   not has_table_privilege(r.name,c.oid,'DELETE,TRUNCATE'))
  from pg_class c cross join (values ('anon'::name),('authenticated'::name)) r(name)
  where c.oid in ('vdo_private.guilds'::regclass,'vdo_private.drivers'::regclass,
    'public.vdo_seats'::regclass,'public.vdo_rooms'::regclass,'public.vdo_freight'::regclass)) as writes_protected,
 (select count(*) from vdo_private.discrepancies) as ledger_mismatches,
 (select count(*) from vdo_private.guilds g where credits<0 or trips<0 or lifetime<trips
   or not (fleet <@ array['vf3','xforce','bmw-330i']::text[])
   or cardinality(fleet)<>(select count(distinct car) from unnest(g.fleet) as cars(car))) as invalid_guilds,
 (select count(*) from (select room from public.vdo_seats group by room having count(*)>4) rooms) as over_capacity;

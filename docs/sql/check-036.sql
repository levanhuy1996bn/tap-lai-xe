-- Expect true, true, true, 0.
select '036' as version,
 has_function_privilege('authenticated','public.vdo_guild(text,text,text)','execute')
 and not has_function_privilege('anon','public.vdo_guild(text,text,text)','execute') as guild_access,
 exists(select from pg_trigger where tgrelid='public.vdo_freight'::regclass and tgname='count_guild_trip' and tgenabled='O') as freight_ready,
 (select bool_and(relrowsecurity and not has_table_privilege('authenticated',oid,'select,insert,update,delete')
   and not has_table_privilege('anon',oid,'select,insert,update,delete')) from pg_class where oid in
   ('vdo_private.guilds'::regclass,'vdo_private.drivers'::regclass)) as protected,
 (select count(*) from (select guild from vdo_private.drivers group by guild having count(*)>12) x) as over_capacity;

-- Supabase safeupdate requires an explicit predicate even for singleton tables.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_world(text,jsonb,uuid)'::regprocedure);
 ctl text:=pg_get_functiondef('public.w82_control(text,bigint,text)'::regprocedure);
begin
 src:=replace(src,'tick=minute82 returning','tick=minute82 where singleton is true returning');
 src:=replace(src,'supply=supply-units82 returning','supply=supply-units82 where singleton is true returning');
 ctl:=replace(ctl,'set rate=num;','set rate=num where singleton is true;');
 if position('tick=minute82 where singleton is true returning' in src)=0
 or position('supply=supply-units82 where singleton is true returning' in src)=0
 or position('set rate=num where singleton is true;' in ctl)=0 then
   raise exception 'Expected Phase 82 clock updates from 0121';
 end if;
 execute src;
 execute ctl;
end $migration$;
select '202612230123_world_clock' as file,
 position('tick=minute82 where singleton is true returning' in pg_get_functiondef('public.vdo_world'::regproc))>0 as found;

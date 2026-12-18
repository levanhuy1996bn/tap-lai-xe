begin;
alter table public.vdo_profiles add column if not exists construction smallint not null default 0 check(construction between 0 and 4);
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('construction 057' in src)>0 then return; end if;
 for patch in select * from (values
 ($a$p_key in ('sand','gravel')$a$,$b$p_key in ('sand','gravel','tipper')$b$),
 ($a$   -- airport 056$a$,$b$   -- construction 057
   elsif p_action='accept' and k in ('tipper','mixer') then
     if (p.active is null and (p.vehicle='truck-c1' or (p.vehicle='tipper' and k='tipper')) and p.xp>=case k when 'tipper' then 250 else 300 end) is not true then
       raise exception 'Invalid construction job';
     end if;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',2,'end',3,'completed',0);
     p.stage_at:=clock_timestamp();
   -- airport 056$b$),
 ($a$('refuse','0',219.28$a$,$b$('tipper','0',1506.35,-19.17),('tipper','1',1719.18,34.69),
       ('mixer','0',1506.35,-19.17),('mixer','1',1719.18,34.69),
       ('refuse','0',219.28$b$),
 ($a$p.active->>'kind' in ('refuse','sweep','lighting')$a$,$b$p.active->>'kind' in ('refuse','sweep','lighting','tipper','mixer')$b$),
 ($a$when 'refuse' then 280000$a$,$b$when 'tipper' then 395000 when 'mixer' then 425000 when 'refuse' then 280000$b$),
 ($a$when 'refuse' then 110$a$,$b$when 'tipper' then 140 when 'mixer' then 155 when 'refuse' then 110$b$),
 ($a$update public.vdo_profiles set road=p.road$a$,$b$update public.vdo_profiles set construction=p.construction,road=p.road$b$),
 ($a$b:=coalesce((p.active->>'end')::int,a+1);$a$,$b$b:=coalesce((p.active->>'end')::int,a+1);
       if p_action='deliver' and k in ('tipper','mixer') then
         p.construction:=least(4,p.construction+1);
       end if;$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Apply through 056, missing clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

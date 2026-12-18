begin;
alter table public.vdo_profiles add column if not exists supply smallint not null default 0 check(supply between -3 and 3);
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('agriculture 058' in src)>0 then return; end if;
 for patch in select * from (values
 ($a$   -- construction 057$a$,$b$   -- agriculture 058
   elsif p_action='accept' and k in ('rice','citrus') then
     if (p.active is null and p.vehicle='truck-c1' and p.xp>=case k when 'rice' then 200 else 150 end) is not true then
       raise exception 'Invalid farm job';
     end if;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',2,'end',3,'completed',0,
       'price',case k when 'rice' then 460000-20000*p.supply else 440000+20000*p.supply end);
     p.stage_at:=clock_timestamp();
   -- construction 057$b$),
 ($a$('refuse','0',219.28$a$,$b$('rice','0',1614,320),('rice','1',1608,670),
       ('citrus','0',1612,450),('citrus','1',1608,670),
       ('refuse','0',219.28$b$),
 ($a$p.active->>'kind' in ('refuse','sweep','lighting','tipper','mixer')$a$,$b$p.active->>'kind' in ('refuse','sweep','lighting','tipper','mixer','rice','citrus')$b$),
 ($a$when 'refuse' then 280000$a$,$b$when 'rice' then (p.active->>'price')::int when 'citrus' then (p.active->>'price')::int when 'refuse' then 280000$b$),
 ($a$when 'refuse' then 110$a$,$b$when 'rice' then 145 when 'citrus' then 135 when 'refuse' then 110$b$),
 ($a$update public.vdo_profiles set construction=p.construction$a$,$b$update public.vdo_profiles set supply=p.supply,construction=p.construction$b$),
 ($a$b:=coalesce((p.active->>'end')::int,a+1);$a$,$b$b:=coalesce((p.active->>'end')::int,a+1);
       if k in ('rice','citrus') then
         distances[a+1][b+1]:=2625;
         if p_action='deliver' then
           p.supply:=greatest(-3,least(3,p.supply+case k when 'rice' then 1 else -1 end));
         end if;
       end if;$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Apply through 057, missing clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

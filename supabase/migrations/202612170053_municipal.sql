begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('municipal 053' in src)>0 then return; end if;
 for patch in select * from (values
 ($a$   -- parking 052$a$,$b$   -- municipal 053
   elsif p_action='accept' and k in ('refuse','sweep','lighting') then
     if (p.active is null and p.vehicle='truck-c1' and p.xp>=case k when 'refuse' then 150 when 'sweep' then 200 else 250 end) is not true then
       raise exception 'Invalid municipal job';
     end if;
     a:=case k when 'refuse' then 0 when 'sweep' then 1 else 2 end;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',a,'end',a+1,'completed',0);
     p.stage_at:=clock_timestamp();
   elsif p_action='work_site' then
     select x,z into goal_x,goal_z from (values
       ('refuse','0',219.28,-26.03),('refuse','1',314.71,-9.73),
       ('sweep','0',551.26,1.90),('sweep','1',734.98,10.97),
       ('lighting','0',1334.26,-2.15),('lighting','1',1780.59,26.46)
     ) as sites(job,idx,x,z) where job=p.active->>'kind' and idx=k;
     if (p.active->>'status'='picked_up' and p.active->>'completed'=k and abs(p_speed)<.1
       and (p_x-goal_x)^2+(p_z-goal_z)^2<=49) is not true then raise exception 'Invalid work site'; end if;
     p.active:=jsonb_set(p.active,'{completed}',to_jsonb(k::int+1));
     delta:=0;
   elsif p_action='deliver' and p.active->>'kind' in ('refuse','sweep','lighting')
      and p.active->>'completed' is distinct from '2' then raise exception 'Incomplete municipal route';
   -- parking 052$b$),
 ($a$when 'container' then 440000$a$,$b$when 'refuse' then 280000 when 'sweep' then 320000 when 'lighting' then 365000 when 'container' then 440000$b$),
 ($a$when 'container' then 145$a$,$b$when 'refuse' then 110 when 'sweep' then 120 when 'lighting' then 135 when 'container' then 145$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Apply through 052, missing clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

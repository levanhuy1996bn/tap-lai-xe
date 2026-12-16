begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('service jobs 039' in src)>0 then return; end if;
 if position('traffic tickets 038' in src)=0 then raise exception 'Apply 038 first'; end if;
 for patch in select * from (values
 ($a$or (k='assist' and p.xp>=150)$a$,$b$/* service jobs 039 */
      or (k='ambulance' and p.vehicle<>'truck-c1' and p.xp>=200)
      or (k='fire' and p.vehicle='truck-c1' and p.xp>=300)
      or (k='mechanic' and p.xp>=150)$b$),
 ($a$when 'assist' then 6 else$a$,$b$ when 'ambulance' then 3 when 'fire' then 5 when 'mechanic' then 4 $b$),
 ($a$when 'assist' then 4 $a$,$b$ when 'ambulance' then 2 when 'fire' then 5 when 'mechanic' then 3 $b$),
 ($a$when 'assist' then 195000$a$,$b$ when 'ambulance' then 285000 when 'fire' then 360000 when 'mechanic' then 240000 $b$),
 ($a$when 'assist' then 90$a$,$b$ when 'ambulance' then 110 when 'fire' then 135 when 'mechanic' then 95 $b$),
 ($a$'taxi','vip','bus','school'$a$,$b$'ambulance',$b$)
 ) as edits(anchor,addition) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing career clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,case when patch.anchor like 'or %' then patch.anchor||patch.addition else patch.addition||patch.anchor end);
 end loop;
 execute src;
end $migration$;
commit;
select '039' as version,position('service jobs 039' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as services_ready;

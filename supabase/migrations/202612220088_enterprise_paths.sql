-- Extend the existing locked investment and work transactions. Earnings are
-- a reporting counter only. The existing ledger still credits each payment.
do $migration$
declare
 shops text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 jobs text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$q$if s is null then w:=w-'shift';$q$;
begin
 if position('enterprise paths 088' in shops)>0 then return; end if;
 if position('Insufficient produce' in jobs)=0 or position('p.xp>=gate' in shops)=0
   or position('p.xp>=1000' in shops)=0 or array_length(string_to_array(jobs,marker),1)<>3
   then raise exception 'Expected 087 and career business gates'; end if;

 shops:=replace(shops,'p.xp>=1000',$q$(p.xp>=1000 or
   coalesce((p.driver_life#>>'{work,skills,10}')::int,0)>=6 or
   coalesce((p.driver_life#>>'{work,skills,23}')::int,0)>=6)$q$);
 shops:=replace(shops,'p.xp>=gate',$q$(p.xp>=gate or exists(
   -- enterprise paths 088
   select 1 from (values
     ('flowers',11),('flowers',15),('flowers',16),
     ('tea',0),('tea',20),('tea',21),
     ('cafe',5),('cafe',6),('cafe',7),('cafe',9),
     ('shop',2),('shop',3),('shop',8),('shop',22),
     ('garage',12),('fuel',13),('fuel',14),
     ('delivery',4),('delivery',17),('delivery',18),('delivery',19)
   ) as path(company,venue)
   where path.company=k and coalesce((case when path.venue=0 then p.driver_life#>>'{work,points}'
     else p.driver_life#>>array['work','skills',path.venue::text] end)::int,0)>=6
 ))$q$);
 jobs:=replace(jobs,marker,$q$
     if k='finish' then
       w:=w||jsonb_build_object('earnings',coalesce(w->'earnings','{}'::jsonb)||
         jsonb_build_object(v::text,coalesce((w->'earnings'->>(v::text))::bigint,0)+delta));
     end if;
     $q$||marker);
 execute jobs;
 execute shops;
end $migration$;

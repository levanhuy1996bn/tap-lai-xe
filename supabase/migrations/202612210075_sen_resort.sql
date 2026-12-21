-- After 074. Keep the career balance lock, replay handling and transaction log.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid resort order' in src)>0 then return; end if;
 if position(marker in src)=0 or position('''typhoon''' in src)=0 then raise exception 'Expected migration 074'; end if;
 execute replace(src,marker,$sql$
   elsif p_action='resort' then
     select -item.cost into delta from (values
       ('rice',45000,-497,610,2.35),('pho',40000,-497,610,2.35),
       ('fish',85000,-481,610,2.35),('shrimp',95000,-481,610,2.35),
       ('tea',18000,-465,610,2.35),('juice',25000,-465,610,2.35),
       ('garden',120000,-481,646,2.6),('suite',200000,-481,646,2.6),('villa',320000,-481,646,2.6)
     ) as item(id,cost,x,z,radius)
     where k=item.id and (p_x-item.x)^2+(p_z-item.z)^2<=item.radius^2 and abs(p_speed)<0.1;
     if delta is null or p.balance < -delta then raise exception 'Invalid resort order'; end if;
   $sql$||marker);
end $migration$;

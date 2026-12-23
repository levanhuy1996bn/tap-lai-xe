-- Expand the existing locked resort purchase; time is local to the simulation.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''resort'' then';
begin
 if position('Duplicate night market gift' in src)>0 then return; end if;
 if position(marker in src)=0 or position('Invalid resort order' in src)=0 then
   raise exception 'Expected migration 075';
 end if;
 execute replace(src,marker,$sql$
   elsif p_action='resort' and k in ('skewer','corn','pancake','cake','lotusseed','sugarcane','bunny','lantern','postcard') then
     select -item.cost into delta from (values
       ('skewer',15000,-502),('corn',12000,-502),('pancake',18000,-491),('cake',10000,-491),
       ('lotusseed',20000,-480),('sugarcane',12000,-480),
       ('bunny',35000,-469),('lantern',25000,-469),('postcard',8000,-469)
     ) as item(id,cost,x)
     where k=item.id and (p_x-item.x)^2+(p_z-619.5)^2<=2.3^2 and p_z>618.6 and abs(p_speed)<0.1;
     if delta is null or p.balance < -delta then raise exception 'Invalid market order'; end if;
     if k in ('bunny','lantern','postcard') then
       if p.driver_life->'souvenirs' ? k then raise exception 'Duplicate night market gift'; end if;
       p.driver_life:=p.driver_life||jsonb_build_object('souvenirs',
         coalesce(p.driver_life->'souvenirs','{}'::jsonb)||jsonb_build_object(k,true));
     end if;
   $sql$||marker);
end $migration$;

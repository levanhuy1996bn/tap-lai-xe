-- Route sheets apply only to assignments created after this migration.
do $patch$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old text;
begin
 if position('Invalid coach duty' in src)>0 then return; end if;
 if position('Invalid taxi payment' in src)=0 then raise exception 'Expected 082'; end if;
 old:=$q$p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',a,'end',b);$q$;
 src:=replace(src,old,old||$q$
   if k='intercity' and p.vehicle='coach' then p.active:=p.active||'{"routeStep":0}'::jsonb; end if;$q$);
 old:=$q$elsif p_action='taxi_pay' then$q$;
 src:=replace(src,old,$q$
 elsif p_action='coach_step' then
   declare
     idx int:=(p.active->>'routeStep')::int;
     origin int:=(p.active->>'start')::int;
   begin
     if (p.active->>'kind'='intercity' and idx in (0,1,2,3,4,6,7) and k=idx::text
        and p.active->>'status'=case when idx<5 then 'accepted' else 'picked_up' end
        and abs(p_speed)<0.1) is not true then raise exception 'Invalid coach duty'; end if;
     if idx=6 then
       select x,z into strict goal_x,goal_z from (values
         (0,909.615,-27.721),(1,650,0),(2,1500,-26.242),(3,909.615,-27.721),
         (4,909.615,-27.721),(5,381.709,-6.796),(6,909.615,-27.721),(7,381.709,-6.796)
       ) v(i,x,z) where i=origin;
     else
       select x,z into strict goal_x,goal_z from (values
         (0,142.366,-13.134),(1,381.709,-6.796),(2,909.615,-27.721),(3,2223.560,-15.422),
         (4,952.5997,-325.3895),(5,953.7061,543.6360),(6,1983.8643,-647.6404),(7,460.0770,1307.1913)
       ) v(i,x,z) where i=case when idx=7 then (p.active->>'end')::int else origin end;
     end if;
     if ((p_x-goal_x)^2+(p_z-goal_z)^2<=100.02) is not true then raise exception 'Wrong coach stop'; end if;
     p.active:=p.active||jsonb_build_object('routeStep',idx+1);
   end;
 $q$||old);
 old:=$q$elsif p.active->>'id'=p_id::text then$q$;
 src:=replace(src,old,old||$q$
   if p.active ? 'routeStep' and p_action in ('pickup','deliver') then
     if (p.active->>'routeStep')::int<>(case when pickup then 5 else 8 end) then raise exception 'Incomplete route sheet'; end if;
     if pickup then p.active:=p.active||'{"routeStep":6}'::jsonb; end if;
   end if;
 $q$);
 src:=replace(src,$q$'trip_collect','trip_coast'$q$,$q$'trip_collect','trip_coast','trip_mid','trip_resume'$q$);
 old:=$q$if p_action='trip_coast' then$q$;
 src:=replace(src,old,$q$
 if p_action='trip_mid' and ticket->>'status'='aboard' and k=ticket->>'id' then
   a:=(ticket->>'from')::int;
   b:=(ticket->>'to')::int;
   if a=3 or b=3 then
     if ticket ? 'resumed' or (ticket->>'until')::bigint-ts<=9000 or (ticket->>'until')::bigint-ts>15000 then
       raise exception 'Outside rest window'; end if;
     ticket:=ticket||'{"status":"resting"}'::jsonb;
   elsif (ticket->>'service'='bus' or (ticket->>'service'='van' and abs(a-b)=2))
     and (ticket->>'until')::bigint-ts>(ticket->>'seconds')::int*500-2500
     and (ticket->>'until')::bigint-ts<=(ticket->>'seconds')::int*500+2500 then
     p.driver_life:=p.driver_life||jsonb_build_object('arrival',3-a-b);
     ticket:=null;
   else raise exception 'Invalid intermediate stop'; end if;
 elsif p_action='trip_resume' and ticket->>'status'='resting' and k=ticket->>'id' then
   ticket:=ticket||jsonb_build_object('status','aboard','resumed',true,'until',ts+9000);
 elsif p_action='trip_coast' then$q$);
 old:=$q$k ~ '^[0123]:[0123]:[1-8]:[0-2]$' then$q$;
 src:=replace(src,old,$q$k ~ '^(bus:|van:)?[0123]:[0123]:[1-8]:[0-2]$' then
   if left(k,4) in ('bus:','van:') then
     k:=substr(k,5);
     if k !~ '^[012]:[012]:[1-4]:[0-2]$' then raise exception 'Invalid local service'; end if;
   end if;$q$);
 old:=$q$elsif p_action='trip_cancel' and ticket->>'status'='booked'$q$;
 src:=replace(src,old,$q$
   if left(p_key,4) in ('bus:','van:') then
     delta:=case when left(p_key,3)='bus' then -2000 else -4000 end;
     ticket:=ticket||jsonb_build_object('service',left(p_key,3),'fare',-delta,'seconds',case when delta=-2000 then 24 else 16 end);
   end if;
 $q$||old);
 if position('Invalid local service' in src)=0 or position('Incomplete route sheet' in src)=0
   or position('Invalid coach duty' in src)=0 then raise exception 'Unexpected career version'; end if;
 execute src;
end $patch$;

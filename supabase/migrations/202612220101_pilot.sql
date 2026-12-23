-- Pilot duty uses the normal profile revision, request replay and payment ledger.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''sea_freight'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid pilot duty' in src)>0 then return; end if;
 if position('Invalid marine order' in src)=0 or position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 100'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'pilot' is not null and p_action not in ('pilot','read','report') then raise exception 'Finish pilot duty first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='pilot' then
   declare
     t101 jsonb:=p.driver_life->'pilot';
     i101 int:=(t101->>'step')::int;
     alt101 boolean:=(t101->>'diverted')::boolean;
     retries101 int:=(t101->>'retries')::int;
     now101 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     tasks101 text[]:=array['power','instruments','cabin','taxi','takeoff','cruise','approach','park'];
     times101 int[]:=array[0,0,0,15,8,22,27,5];
     wait101 int:=case t101->>'maneuver' when 'around' then 95 when 'divert' then 45 else times101[i101+1] end;
   begin
     if p.active is not null or p.driver_life->>'arrival' is distinct from '3' or p.driver_life->'visit' is null
        or p.driver_life ?| array['ticket','captain','bayTrip','seaFreight'] or p.driver_life#>'{work,shift}' is not null
        or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid pilot duty'; end if;
     delta:=0;
     if t101 is null and k='TX246' then
       t101:=jsonb_build_object('step',0,'started',now101,'diverted',false,'retries',0);
     elsif t101 is not null and k='abort' then t101:=null;
     elsif i101=6 and (k='around' or (k='divert' and not alt101)) then
       t101:=t101||jsonb_build_object('maneuver',k,'started',now101,'diverted',alt101 or k='divert',
         'retries',retries101+case when k='around' then 1 else 0 end);
     elsif k=tasks101[i101+1] and now101-(t101->>'started')::bigint>=wait101*1000 then
       if i101>=3 and (p_speed between 0 and 63 and case i101
         when 3 then (p_x+202)^2+p_z^2<4 and p_speed<1
         when 4 then p_x between -120 and 225 and abs(p_z)<45 and p_speed>=18
         when 5 then p_x between 1050 and 1060 and abs(p_z)<55 and p_speed>=20
         when 6 then abs(p_x)<=230 and abs(p_z)<13 and p_speed<1
         when 7 then (p_x+case when alt101 then 50 else 80 end)^2+(p_z-case when alt101 then 83 else 46 end)^2<4 and p_speed<1
         else false end) is not true then raise exception 'Invalid pilot position'; end if;
       if i101=7 then
         delta:=case when alt101 then 240000 else 480000 end;
         p.driver_life:=p.driver_life||jsonb_build_object('pilotReceipt',jsonb_build_object(
           'paid',delta,'at',now101,'diverted',alt101,'retries',retries101));
         t101:=null;
       else
         t101:=(t101-'maneuver')||jsonb_build_object('step',i101+1,'started',now101);
         if i101=6 then t101:=t101||jsonb_build_object('stopX',p_x); end if;
       end if;
     else raise exception 'Invalid pilot duty'; end if;
     p.driver_life:=p.driver_life-'pilot';
     if t101 is not null then p.driver_life:=p.driver_life||jsonb_build_object('pilot',t101); end if;
   end;
 $sql$||marker);
end $migration$;
select '202612220101_pilot' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid pilot duty')>0 as found;

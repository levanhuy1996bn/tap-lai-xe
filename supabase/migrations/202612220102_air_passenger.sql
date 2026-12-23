-- Round trip with stored vehicle, boarding pass and individually checked tags.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''pilot'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid flight passage' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 101'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'airTrip' is not null and p_action not in ('air_trip','read','report') then raise exception 'Finish flight first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='air_trip' then
   declare
     t102 jsonb:=p.driver_life->'airTrip';
     phase102 text:=t102->>'stage';
     coast102 boolean:=coalesce(p.driver_life->>'arrival'='3',false);
     now102 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     ms102 int:=case phase102 when 'taxi' then 8000 when 'outbound' then 6500 when 'flight' then 48000 when 'inbound' then 6500 when 'transfer' then 8000 end;
     from102 int;
     pose102 text:=substr(k,6);
     bags102 int:=(t102->>'bags')::int;
     code102 text:=(t102->>'number')||'-'||upper(left(t102->>'id',6));
     claimed102 jsonb:=t102->'claimed';
   begin
     if p.active is not null or k is null or p.driver_life ?| array['ticket','pilot','bayTrip','captain','seaFreight','deck','river']
        or p.driver_life#>'{work,shift}' is not null or p.driver_life#>'{mallOps,shift}' is not null
        or p.driver_life#>>'{skiff,seat}' is not null then raise exception 'Invalid flight passage'; end if;
     delta:=0;
     if t102 is null and left(k,5)='taxi:' and abs(p_speed)<=0.05 and
       (pose102='none' or pose102 ~ '^-?[0-9]{1,5}[.][0-9]{4}:-?[0-9]{1,5}[.][0-9]{4}:-?[0-9]{1,5}[.][0-9]{4}$') then
       select i into from102 from (values (0,394,-113),(1,386,-17),(2,910,-17),(3,0,0)) as stops102(i,x,z)
        where (i=3)=coast102 and (p_x-x)^2+(p_z-z)^2<=case when coast102 then 9 else 36 end;
       if from102 is null or (coast102 and (p.driver_life->'parking' is null or p.driver_life#>>'{visit,back}' is null
         or p.driver_life#>>'{visit,locker}'='true')) then raise exception 'Wrong airport pickup'; end if;
       delta:=case when coast102 then 0 else -16000 end;
       if p.balance+delta<0 then raise exception 'Insufficient fare'; end if;
       t102:=jsonb_build_object('id',p_id,'from',from102,'back',coast102,'number',case when coast102 then 'TX246' else 'TX247' end,
         'bags',0,'claimed','[]'::jsonb,'parked',p.driver_life->'parking' is null);
       if p.driver_life->'parking' is null then
         p.driver_life:=p.driver_life||jsonb_build_object('parking',jsonb_build_object('pose',pose102,'origin',from102,'vehicle',p.vehicle));
       end if;
       phase102:='taxi';
     elsif k='cancel' and phase102 in ('taxi','seat','counter','security','lounge','gate') then
       if (t102->>'parked')::boolean then p.driver_life:=p.driver_life-'parking'; end if;
       delta:=case when coast102 then 0 else 16000 end;
       t102:=null;
     elsif phase102='flight' and k='skip' then phase102:='inbound';
     elsif k='exit' and now102-(t102->>'started')::bigint>=ms102 then
       if phase102='transfer' then
         if coast102 then
           p.driver_life:=(p.driver_life-'visit')||jsonb_build_object('arrival',p.driver_life#>'{visit,back}');
         else
           p.driver_life:=p.driver_life||jsonb_build_object('arrival',3,'visit',jsonb_build_object('back',t102->'from','hotelDrop',true));
         end if;
         p.driver_life:=p.driver_life||jsonb_build_object('airReceipt',jsonb_build_object(
           'id',t102->>'id','number',t102->>'number','seat',t102->>'seat','bags',bags102));
         t102:=null;
       else phase102:=case phase102 when 'taxi' then 'seat' when 'outbound' then 'cabin' when 'flight' then 'inbound'
         when 'inbound' then case when bags102=0 then 'complete' else 'belt' end end;
       end if;
     elsif phase102='seat' and k ~ '^[12][A-D]$' then
       t102:=t102||jsonb_build_object('seat',k); phase102:='counter';
     elsif phase102='counter' and k ~ '^bags:[012]$' then
       t102:=t102||jsonb_build_object('bags',right(k,1)::int); phase102:='security';
     elsif phase102='security' and k=code102 then phase102:='lounge';
     elsif phase102='lounge' and k=(case when coast102 then 'H1' else 'A1' end) then phase102:='gate';
     elsif phase102='gate' and k='bus' then phase102:='outbound';
     elsif phase102='cabin' and k='fly' then phase102:='flight';
     elsif phase102='belt' and k in (code102||'-1',code102||'-2') and right(k,1)::int<=bags102 and not claimed102 ? k then
       claimed102:=claimed102||jsonb_build_array(k);
       t102:=t102||jsonb_build_object('claimed',claimed102);
       if jsonb_array_length(claimed102)=bags102 then phase102:='complete'; end if;
     elsif phase102='complete' and k='ride' then phase102:='transfer';
     else raise exception 'Invalid flight passage'; end if;
     p.driver_life:=p.driver_life-'airTrip';
     if t102 is not null then p.driver_life:=p.driver_life||jsonb_build_object('airTrip',
       t102||jsonb_build_object('stage',phase102,'started',now102)); end if;
   end;
 $sql$||marker);
end $migration$;
select '202612220102_air_passenger' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid flight passage')>0 as found;

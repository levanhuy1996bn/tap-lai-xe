-- Carry the road contract UUID across the port handoff. NPC loads use the start request UUID.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''bay_trip'' then';
 guard text:='if p_action is distinct from ''read'' then';
 delivery text:='p.station:=b;';
begin
 if position('Invalid freight operation' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 or position(delivery in src)=0 then raise exception 'Expected 098'; end if;
 src:=replace(src,delivery,$sql$
   if p.active->>'kind'='container' and b=3 then
     p.driver_life:=jsonb_set(p.driver_life,'{freightQueue}',coalesce(p.driver_life->'freightQueue','[]'::jsonb)||jsonb_build_array(p.active->>'id'));
   end if;
 $sql$||delivery);
 src:=replace(src,guard,$sql$
 if p.driver_life->'seaFreight' is not null and p_action not in ('sea_freight','read','report') then raise exception 'Finish freight first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='sea_freight' then
   declare
     cargo99 jsonb:=p.driver_life->'seaFreight';
     queue99 jsonb:=coalesce(p.driver_life->'freightQueue','[]'::jsonb);
     step99 int:=(cargo99->>'step')::int;
     ops99 text[]:=array['dispatch','unlock','lower','lock','raise','right','lower','release','lash',
       'east-4','south-10','east-2','moor','unlash','lower','lock','raise','left','lower','release','sign'];
     op99 text:=ops99[step99+1];
     stamp99 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life->>'arrival' is distinct from '3' or p.driver_life->'visit' is null
        or p.driver_life ?| array['ticket','captain','bayTrip'] or p.driver_life#>'{work,shift}' is not null
        or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid freight operation'; end if;
     delta:=0;
     if cargo99 is null and k='start' then
       cargo99:=jsonb_build_object('id',coalesce(queue99->>0,p_id::text),'truck',jsonb_array_length(queue99)>0,'step',0,'started',stamp99);
       p.driver_life:=jsonb_set(p.driver_life,'{freightQueue}',queue99-0);
     else
       if op99 in ('dispatch','sign') then op99:=op99||':'||(cargo99->>'id'); end if;
       if op99 is null or k is distinct from op99 or stamp99-(cargo99->>'started')::bigint <
          (case step99 when 10 then 6000 when 11 then 12000 when 12 then 6000 else 0 end)
          then raise exception 'Invalid freight operation'; end if;
       if step99=20 then
         delta:=320000;
         p.driver_life:=(p.driver_life-'seaFreight')||jsonb_build_object('freightReceipt',
           (cargo99-'step'-'started')||jsonb_build_object('paid',delta,'at',stamp99));
         cargo99:=null;
       else cargo99:=cargo99||jsonb_build_object('step',step99+1,'started',stamp99); end if;
     end if;
     if cargo99 is not null then p.driver_life:=jsonb_set(p.driver_life,'{seaFreight}',cargo99); end if;
   end;
 $sql$||marker);
end $migration$;

select '202612220099_sea_freight' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid freight operation')>0 as found;

-- Independent passenger tickets. Keep the mainland visit and parking untouched.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''captain'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid bay passage' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 097'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'bayTrip' is not null and p_action not in ('bay_trip','read','report') then raise exception 'Finish bay passage first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='bay_trip' then
   declare
     t98 jsonb:=p.driver_life->'bayTrip';
     phase98 text:=t98->>'stage';
     back98 boolean:=(t98->>'back')::boolean;
     bags98 int:=coalesce((t98->>'bags')::int,0);
     stamp98 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     elapsed98 bigint:=stamp98-(t98->>'started')::bigint;
   begin
     if p.active is not null or p.driver_life->>'arrival' is distinct from '3' or p.driver_life->'visit' is null
        or p.driver_life ?| array['ticket','captain'] or p.driver_life#>'{work,shift}' is not null
        or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid bay passage'; end if;
     delta:=0;
     if (t98 is null or phase98='island') and k in ('A1','A2','B1','B2','C1','C2') then
       delta:=case when left(k,1)='C' then -4000 else -2000 end;
       if p.balance+delta<(case when t98 is null then 2000 else 0 end) then raise exception 'Insufficient return fare'; end if;
       t98:=jsonb_build_object('stage','booked','back',t98 is not null,'seat',k,'bags',bags98);
     elsif phase98='booked' and k='cancel' then
       delta:=case when left(t98->>'seat',1)='C' then 4000 else 2000 end;
       t98:=case when back98 then jsonb_build_object('stage','island','bags',bags98) end;
     elsif phase98='booked' and k ~ '^bags:[012]$' then
       if back98 and bags98<>right(k,1)::int then raise exception 'Wrong baggage count'; end if;
       t98:=t98||jsonb_build_object('stage','checked','bags',right(k,1)::int);
     elsif phase98='checked' and k='board' then
       t98:=t98||jsonb_build_object('stage','gangway','started',stamp98);
     elsif phase98='gangway' and k='sail' and elapsed98>=4500 then
       t98:=t98||jsonb_build_object('stage','crossing','started',stamp98);
     elsif phase98='crossing' and k='land' and elapsed98>=32000 then
       t98:=t98||jsonb_build_object('stage','landing','started',stamp98);
     elsif phase98='landing' and k='claim' and elapsed98>=4500 then
       if back98 then
         t98:=null;
         p.driver_life:=p.driver_life||jsonb_build_object('bayReturns',coalesce((p.driver_life->>'bayReturns')::int,0)+1);
       else t98:=jsonb_build_object('stage','island','bags',bags98); end if;
     else raise exception 'Invalid bay passage'; end if;
     p.driver_life:=p.driver_life-'bayTrip';
     if t98 is not null then p.driver_life:=p.driver_life||jsonb_build_object('bayTrip',t98); end if;
   end;
 $sql$||marker);
end $migration$;

select '202612220098_bay_trip' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid bay passage')>0 as found;

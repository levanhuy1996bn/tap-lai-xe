-- Store absolute deadlines so reload, first-bag collection and retries cannot reset them.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 pilot text:='if t101 is null and k=''TX246'' then';
 passenger text:='if t102 is null and left(k,5)=''taxi:''';
 save102 text:='if t102 is not null then p.driver_life:=p.driver_life||jsonb_build_object(''airTrip'',';
begin
 if position('Airport weather hold' in src)>0 then return; end if;
 if position('Invalid airport duty' in src)=0 or position(pilot in src)=0 or position(passenger in src)=0
    or position(save102 in src)=0 then raise exception 'Expected 103'; end if;
 src:=replace(src,pilot,$sql$
   if i101=0 and k='rain' and not t101 ? 'rain' then
     t101:=t101||'{"rain":true}'::jsonb;
   els$sql$||pilot);
 src:=replace(src,passenger,$sql$
   if now102<(t102->>'waitUntil')::bigint and
      ((phase102='lounge' and k<>'cancel') or (phase102='belt' and k=code102||'-'||bags102::text))
     then raise exception 'Airport weather hold'; end if;
   if phase102='seat' and k='rain' and not t102 ? 'rain' then
     t102:=t102||'{"rain":true}'::jsonb;
   els$sql$||passenger);
 execute replace(src,save102,$sql$
   if t102 ? 'rain' and phase102 is distinct from (t102->>'stage') then
     t102:=t102-'waitUntil';
     if phase102 in ('lounge','belt') then
       t102:=t102||jsonb_build_object('waitUntil',now102+case when phase102='lounge' then 12000 else 15000 end);
     end if;
   end if;
 $sql$||save102);
end $migration$;
select '202612220104_air_weather' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Airport weather hold')>0 as found;

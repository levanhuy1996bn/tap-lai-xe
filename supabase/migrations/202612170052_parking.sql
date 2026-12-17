begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='   -- expressway 051';
begin
 if position('parking 052' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Apply 051 first'; end if;
 src:=replace(src,marker,$branch$
   -- parking 052
   elsif p_action='parking_start' then
     if (k ~ '^P[12]-(0[1-9]|1[0-9]|2[0-2])$' and p.balance>=1000
         and not (p.road ? 'parking') and abs(p_speed)<0.1) is not true then
       raise exception 'Invalid parking';
     end if;
     -- RPC receives the rear axle, not the centre of the vehicle.
     if (abs(p_x-(-298.25+mod(right(k,2)::int-1,11)*3.5))<=1.75 and
         abs(p_z-(case left(k,2) when 'P1' then 343 else 315 end
                  +case when right(k,2)::int<=11 then -4 else 4 end))<=2.55) is not true then
       raise exception 'Invalid parking position';
     end if;
     delta:=0;
     p.road:=p.road||jsonb_build_object('parking',jsonb_build_object('id',k,'start',floor(extract(epoch from now())*1000)));
   elsif p_action='parking_pay' then
     if (p.road#>>'{parking,id}'=k) is not true then raise exception 'Invalid ticket'; end if;
     delta:=-least(5000,1000+500*greatest(0,ceil((floor(extract(epoch from now())*1000)-(p.road#>>'{parking,start}')::numeric)/60000)-1));
     if p.balance+delta<0 then raise exception 'Insufficient balance'; end if;
     p.road:=p.road-'parking';
$branch$||marker);
 execute src;
end $migration$;
commit;

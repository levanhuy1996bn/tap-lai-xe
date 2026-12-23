-- Keep seat, payment and travel state in the existing locked profile transaction.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid city trip' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected winter tickets'; end if;
 execute replace(src,marker,$sql$
 elsif p_action in ('trip_book','trip_cancel','trip_board','trip_arrive','trip_collect') then
   declare
     ticket jsonb:=p.driver_life->'ticket';
     parking jsonb:=p.driver_life->'parking';
     a int;
     b int;
     ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or k is null then raise exception 'Invalid city trip'; end if;
     if p_action='trip_book' and ticket is null and k ~ '^[012]:[012]:[1-4]:[0-2]$' then
       a:=left(k,1)::int;
       b:=substr(k,3,1)::int;
       if a=b then raise exception 'Same stop'; end if;
       delta:=case when a+b=1 then -3000 else -6000 end;
       ticket:=jsonb_build_object('from',a,'to',b,'seat',substr(k,5,1)::int,'bags',right(k,1)::int,
         'id',p_id,'status','booked','fare',-delta,'seconds',case when a+b=1 then 8 else 20 end);
     elsif p_action='trip_cancel' and ticket->>'status'='booked' and k=ticket->>'id' then
       delta:=(ticket->>'fare')::int;
       ticket:=null;
     elsif p_action='trip_board' and ticket->>'status'='booked' and abs(p_speed)<=0.05
       and (k='none' or k ~ '^-?[0-9]{1,5}[.][0-9]{4}:-?[0-9]{1,5}[.][0-9]{4}:-?[0-9]{1,5}[.][0-9]{4}$') then
       a:=(ticket->>'from')::int;
       if not exists(select 1 from (values (0,394,-113),(1,386,-17),(2,910,-17)) as s(i,x,z)
          where i=a and (p_x-x)^2+(p_z-z)^2<=36) then raise exception 'Wrong stop'; end if;
       parking:=coalesce(parking,jsonb_build_object('pose',k,'origin',a,'vehicle',p.vehicle));
       ticket:=ticket||jsonb_build_object('status','aboard','until',ts+1000*(ticket->>'seconds')::int);
       p.driver_life:=p.driver_life||jsonb_build_object('parking',parking);
     elsif p_action='trip_arrive' and ticket->>'status'='aboard' and k=ticket->>'id'
       and ts>=(ticket->>'until')::bigint then
       p.driver_life:=p.driver_life||jsonb_build_object('arrival',ticket->'to');
       ticket:=null;
     elsif p_action='trip_collect' and ticket is null and parking is not null and
       (parking->>'pose'='none' or (p_x-split_part(parking->>'pose',':',1)::float8)^2+
       (p_z-split_part(parking->>'pose',':',2)::float8)^2<=16) then
       p.driver_life:=p.driver_life-'parking'-'arrival';
     else raise exception 'Invalid city trip'; end if;
     p.driver_life:=p.driver_life-'ticket';
     if ticket is not null then p.driver_life:=p.driver_life||jsonb_build_object('ticket',ticket); end if;
   end;
 $sql$||marker);
end $migration$;

-- A unique claim lives on the existing locked profile. Cancellation, arrival
-- and a failed change therefore release or preserve the seat atomically.
create unique index if not exists vdo_trip_seat107 on public.vdo_profiles
 ((driver_life#>>'{ticket,from}'),(driver_life#>>'{ticket,to}'),
  (driver_life#>>'{ticket,scheduled}'),(driver_life#>>'{ticket,seat}'))
 where driver_life#>>'{ticket,scheduled}' is not null;

do $patch$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 actions text:=$s$'trip_book','trip_cancel','trip_board'$s$;
 entry text:=$s$if p_action='trip_mid' and ticket->>'status'='aboard'$s$;
 cancel text:=$s$elsif p_action='trip_cancel' and ticket->>'status'='booked'$s$;
 depart text:='ts:=(ts/10000+1)*10000;';
begin
 if position('Invalid coach departure' in src)>0 then return; end if;
 if position('Invalid carrier duty' in src)=0 or position(actions in src)=0 or position(entry in src)=0
    or position(cancel in src)=0 or position(depart in src)=0 then raise exception 'Expected coach and carrier migrations through 105'; end if;
 src:=replace(src,actions,actions||',''trip_change''');
 src:=replace(src,entry,$q$
 if p_action in ('trip_book','trip_change') and position('@' in k)>0 then
   if k !~ '^[^@]+@[0-9]{13}$' or right(k,13)::bigint<=ts or right(k,13)::bigint>ts+86400000
      or right(k,13)::bigint%10000<>0 then raise exception 'Invalid coach departure'; end if;
   k:=split_part(k,'@',1);
 end if;
 if p_action='trip_change' then
   if (ticket->>'status'='booked' and k=ticket->>'id'
       and (ticket->>'from'='3' or ticket->>'to'='3') and position('@' in p_key)>0
       and (ticket->>'scheduled') is distinct from right(p_key,13)) is not true
     then raise exception 'Invalid coach departure'; end if;
   ticket:=ticket||jsonb_build_object('scheduled',right(p_key,13)::bigint);
   delta:=0;
 els$q$||entry);
 src:=replace(src,cancel,$q$
   if position('@' in p_key)>0 then
     if a<>3 and b<>3 then raise exception 'Invalid coach departure'; end if;
     ticket:=ticket||jsonb_build_object('scheduled',right(p_key,13)::bigint);
   end if;
 $q$||cancel);
 src:=replace(src,depart,$q$
   if ticket ? 'scheduled' then
     if (ticket->>'scheduled')::bigint<=ts then raise exception 'Invalid coach departure'; end if;
     ts:=(ticket->>'scheduled')::bigint;
   else
     ts:=(ts/10000+1)*10000;
     ticket:=ticket||jsonb_build_object('scheduled',ts);
   end if;
 $q$);
 execute src;
end $patch$;
select '202612220107_trip_schedule' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid coach departure')>0 as found;

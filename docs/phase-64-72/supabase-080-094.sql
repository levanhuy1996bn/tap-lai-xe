-- Việt Nam Life · Supabase SQL Editor · Chạy toàn bộ một lần sau 079.
-- Nếu kiểm tra thất bại, giao dịch sẽ không được ghi.
begin;
do $precheck$
begin
  if not exists (select from pg_proc where pronamespace='public'::regnamespace
    and strpos(prosrc,'Duplicate night market gift')>0) then
    raise exception 'Thiếu dấu hiệu 079. Kiểm tra phiên bản trước khi chạy.';
  end if;
end $precheck$;

-- 202612220080_city_trips.sql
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

-- 202612220081_hai_minh.sql
-- Extend the locked trip transaction. Return fare is prepaid on departure.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
begin
 if position('Invalid coastal order' in src)>0 then return; end if;
 if position('Invalid city trip' in src)=0 then raise exception 'Expected 080'; end if;
 src:=replace(src,$m$'trip_arrive','trip_collect'$m$,$m$'trip_arrive','trip_collect','trip_coast'$m$);
 src:=replace(src,$m$if p_action='trip_book' and ticket is null$m$,$m$
 if p_action='trip_coast' then
   if (p.driver_life->>'arrival'='3' and not (p.driver_life->'visit' ? k)
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or (k='gift' and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid coastal order'; end if;
   delta:=case when k='room' then -4000 else -2000 end;
   p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);
 elsif p_action='trip_book' and ticket is null$m$);
 src:=replace(src,'^[012]:[012]:','^[0123]:[0123]:');
 src:=replace(src,$m$delta:=case when a+b=1 then -3000$m$,$m$
   if coalesce(p.driver_life->>'arrival','')='3' then
     if a<>3 or b::text is distinct from p.driver_life#>>'{visit,back}' then raise exception 'Wrong return'; end if;
   elsif a=3 then raise exception 'Wrong city'; end if;
   delta:=case when b=3 then -12000 when a=3 then 0 when a+b=1 then -3000$m$);
 src:=replace(src,'case when a+b=1 then 8','case when a=3 or b=3 then 24 when a+b=1 then 8');
 src:=replace(src,'(2,910,-17)) as s(i,x,z)','(2,910,-17),(3,0,0)) as s(i,x,z)');
 src:=replace(src,'where i=a and (p_x-x)^2+(p_z-z)^2<=36','where i=a and (p_x-x)^2+(p_z-z)^2<=case when a=3 then 9 else 36 end');
 src:=replace(src,$m$p.driver_life:=p.driver_life||jsonb_build_object('arrival',ticket->'to');$m$,$m$
   if ticket->>'to'='3' then
     p.driver_life:=p.driver_life||jsonb_build_object('visit',jsonb_build_object('back',ticket->'from'));
   elsif ticket->>'from'='3' then p.driver_life:=p.driver_life-'visit'; end if;
   p.driver_life:=p.driver_life||jsonb_build_object('arrival',ticket->'to');$m$);
 src:=replace(src,$m$p_action='trip_collect' and ticket is null$m$,$m$p_action='trip_collect' and coalesce(p.driver_life->>'arrival','')<>'3' and ticket is null$m$);
 execute src;
end $migration$;

-- 202612220082_passengers.sql
-- Keep payment, review and reserved coach seats under the profile row lock.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action in (''trip_book'',''trip_cancel''';
begin
 if position('Invalid taxi payment' in src)>0 then return; end if;
 if position(marker in src)=0 or position('Invalid coastal order' in src)=0 then raise exception 'Expected 081'; end if;
 src:=replace(src,marker,$sql$
 elsif p_action='taxi_pay' then
   declare
     parts text[]:=string_to_array(k,'|');
   begin
     if (p.active is null and cardinality(parts)=5 and parts[1]::uuid is not null
       and parts[1] is distinct from p.driver_life#>>'{taxi,trip}'
       and (parts[2],parts[3]) in (('Mai','43A-218.65'),('Tuấn','43A-357.92'),('An','43A-502.18'))
       and parts[4]::integer between 7000 and 150000 and parts[4]::integer%1000=0
       and parts[5] in ('Khu nhà trọ','Showroom','Kho công nghiệp','Hồ Sen Plaza','Vịnh Sao','Dừng theo yêu cầu')) is not true
       then raise exception 'Invalid taxi payment'; end if;
     delta:=-parts[4]::integer;
     p.driver_life:=p.driver_life||jsonb_build_object('taxi',jsonb_build_object('trip',parts[1],
        'plate',parts[3],'driver',parts[2],'amount',-delta,'destination',parts[5],'id',p_id));
   end;
 elsif p_action='taxi_rate' then
   if (k ~ '^[a-f0-9-]+:[1-5]$' and split_part(k,':',1)=p.driver_life#>>'{taxi,id}'
     and not (p.driver_life->'taxi' ? 'stars')) is not true then raise exception 'Invalid taxi rating'; end if;
   p.driver_life:=jsonb_set(p.driver_life,'{taxi,stars}',to_jsonb(right(k,1)::int));
 $sql$||marker);
 src:=replace(src,'^[0123]:[0123]:[1-4]:[0-2]$','^[0123]:[0123]:[1-8]:[0-2]$');
 src:=replace(src,'if a=b then raise', $sql$
   if substr(k,5,1)::int>4 and a<>3 and b<>3 then raise exception 'Not a sleeper route'; end if;
   if a=b then raise$sql$);
 src:=replace(src,$m$ticket:=ticket||jsonb_build_object('status','aboard','until',ts+1000*(ticket->>'seconds')::int);$m$,$sql$
   if ticket->>'from'='3' or ticket->>'to'='3' then
     ts:=(ts/10000+1)*10000;
   end if;
   ticket:=ticket||jsonb_build_object('status','aboard','departs',ts,'until',ts+1000*(ticket->>'seconds')::int);$sql$);
 execute src;
end $migration$;

-- 202612220083_coach_routes.sql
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

-- 202612220084_service_shifts.sql
-- Reuse the locked career transaction, revision check and payment ledger.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''coach_step'' then';
begin
 if position('Invalid service shift' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected migration 083'; end if;
 src:=replace(src,'if p_action is distinct from ''read'' then',$body$
 if p.driver_life#>'{work,shift}' is not null and p_action in ('accept','trip_book','regular') then
   raise exception 'Finish service shift first';
 end if;
 if p_action is distinct from 'read' then$body$);
 execute replace(src,marker,$body$
 elsif p_action='work_shift' then
   declare
     w jsonb:=coalesce(p.driver_life->'work','{}'::jsonb);
     s jsonb:=w->'shift';
     pts int:=coalesce((w->>'points')::int,0);
     total int:=coalesce((w->>'count')::int,0);
     ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
     v int:=(s->>'venue')::int;
     m int:=(s->>'mode')::int;
     d int:=(s->>'done')::int;
     st int:=(s->>'step')::int;
     mistakes int:=(s->>'errors')::int;
     idx int; drink int; expected int; stars int; gained int;
   begin
     if s is null and k ~ '^start:[01]:[012]$' and p.active is null and not (p.driver_life ? 'ticket')
        and p.driver_life->>'arrival' is distinct from '3' then
       v:=substr(k,7,1)::int;
       m:=right(k,1)::int;
       if pts<(array[0,2,6])[m+1] then raise exception 'Skill required'; end if;
       s:=jsonb_build_object('venue',v,'mode',m,'seed',total%4,'step',0,'done',0,'errors',0,'started',ts);
     elsif s is not null and k='leave' then
       w:=w||jsonb_build_object('leave',ts);
       s:=null;
     elsif st=6 and k='finish' then
       stars:=greatest(1,5-mistakes);
       gained:=case when stars>=4 then 2 else 1 end;
       delta:=(array[15000,40000,65000])[m+1]+v*5000;
       w:=w||jsonb_build_object('points',pts+gained,'count',total+1,
         'review',jsonb_build_object('venue',v,'mode',m,'stars',stars,'pay',delta,'started',s->'started','ended',ts,
           'promoted',(pts<2 and pts+gained>=2) or (pts<6 and pts+gained>=6)));
       s:=null;
     elsif st<6 and k ~ '^pick:[0-2]:[0-5]:[0-3]$' and substr(k,6,1)::int=d and substr(k,8,1)::int=st then
       idx:=right(k,1)::int;
       if idx>=(array[1,2,2,2,4,4])[st+1] then raise exception 'Invalid choice'; end if;
       drink:=v*2+((total+d)%2);
       expected:=case st when 0 then 0 when 1 then (array[0,0,1,0])[drink+1]
         when 2 then (array[1,0,0,1])[drink+1] when 3 then 1-drink%2
         when 4 then (total+d)%4 else 3-drink end;
       if idx<>expected then mistakes:=mistakes+1;
       elsif st=5 and d<m then d:=d+1; st:=0;
       else st:=st+1; end if;
       s:=s||jsonb_build_object('done',d,'step',st,'errors',mistakes);
     else raise exception 'Invalid service shift'; end if;
     if s is null then w:=w-'shift'; else w:=w||jsonb_build_object('shift',s); end if;
     p.driver_life:=p.driver_life||jsonb_build_object('work',w);
   end;
 $body$||marker);
end $migration$;

-- 202612220085_retail_kitchen.sql
-- Extend 084 while retaining its revision lock, ledger and saved drink orders.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''work_shift'' then';
begin
 if position('Invalid trade step' in src)>0 then return; end if;
 if position(marker in src)=0 or position('Invalid service shift' in src)=0 then
   raise exception 'Expected migration 084';
 end if;
 execute replace(src,marker,$body$
 elsif p_action='work_shift' and (
   (p.driver_life#>>'{work,shift,venue}')::int>=2 or
   (p.driver_life#>'{work,shift}' is null and k ~ '^start:[2-7]:[012]$')
 ) then
   declare
     w jsonb:=coalesce(p.driver_life->'work','{}'::jsonb);
     s jsonb:=w->'shift';
     total int:=coalesce((w->>'count')::int,0);
     ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
     v int:=case when s is null then substr(k,7,1)::int else (s->>'venue')::int end;
     pts int:=coalesce((w->'skills'->>(v::text))::int,0);
     m int:=(s->>'mode')::int;
     d int:=(s->>'done')::int;
     st int:=(s->>'step')::int;
     mistakes int:=(s->>'errors')::int;
     seed int:=(s->>'seed')::int;
     idx int; stars int; gained int; parcel jsonb; items jsonb;
   begin
     if s is null and p.active is null and not (p.driver_life ? 'ticket')
        and p.driver_life->>'arrival' is distinct from '3' then
       m:=right(k,1)::int;
       if pts<(array[0,2,6])[m+1] then raise exception 'Skill required'; end if;
       s:=jsonb_build_object('venue',v,'mode',m,'seed',total%4,'step',0,'done',0,'errors',0,'started',ts);
       if v=7 and p.business ? 'cafe' then s:=s||'{"owned":true}'::jsonb; end if;
     elsif s is not null and k='leave' then
       w:=w||jsonb_build_object('leave',ts);
       s:=null;
     elsif st=6 and k='finish' then
       stars:=greatest(1,5-mistakes);
       gained:=case when stars>=4 then 2 else 1 end;
       delta:=(array[15000,40000,65000])[m+1]+v*5000+case when s ? 'owned' then 5000 else 0 end;
       w:=w||jsonb_build_object('skills',coalesce(w->'skills','{}'::jsonb)||jsonb_build_object(v::text,pts+gained),
         'count',total+1,'review',jsonb_build_object('venue',v,'mode',m,'stars',stars,'pay',delta,
         'started',s->'started','ended',ts,'promoted',(pts<2 and pts+gained>=2) or (pts<6 and pts+gained>=6)));
       s:=null;
     elsif st<6 and k ~ '^pick:[0-2]:[0-5]:[0-2]$' and substr(k,6,1)::int=d and substr(k,8,1)::int=st then
       idx:=right(k,1)::int;
       if idx<>(seed+v+d+st/2+st)%3 then mistakes:=mistakes+1;
       elsif st=5 then
         if v>=5 and d>0 and ts>(s->>'deadline')::bigint then mistakes:=mistakes+1; end if;
         if v=7 then
           parcel:=jsonb_build_object('to',case when (seed+d)%2=0 then 'Showroom' else 'Khu nhà trọ' end,
             'qty',1+(seed+d)%2,'placed',ts,'due',ts+30000);
           items:=jsonb_build_array(parcel)||coalesce(w->'deliveries','[]'::jsonb);
           if jsonb_array_length(items)>5 then items:=items-5; end if;
           w:=w||jsonb_build_object('deliveries',items);
         end if;
         if d<m then
           d:=d+1; st:=0;
           if v>=5 then s:=s||jsonb_build_object('deadline',ts+60000); end if;
         else st:=6; end if;
       else st:=st+1; end if;
       s:=s||jsonb_build_object('done',d,'step',st,'errors',mistakes);
     else raise exception 'Invalid trade step'; end if;
     if s is null then w:=w-'shift'; else w:=w||jsonb_build_object('shift',s); end if;
     p.driver_life:=p.driver_life||jsonb_build_object('work',w);
   end;
 $body$||marker);
end $migration$;

-- 202612220086_tourism_services.sql
-- Extend the locked shift transaction without changing existing assignments.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
begin
 if position('^start:([2-9]|1[0-5]):[012]$' in src)>0 then return; end if;
 if position('Invalid trade step' in src)=0 or position('^start:[2-7]:[012]$' in src)=0
    or position('seed+v+d+st/2+st' in src)=0 then raise exception 'Expected 085'; end if;
 src:=replace(src,'^start:[2-7]:[012]$','^start:([2-9]|1[0-5]):[012]$');
 src:=replace(src,'then substr(k,7,1)::int else (s->>''venue'')','then split_part(k,'':'',2)::int else (s->>''venue'')');
 src:=replace(src,'if v>=5 and d>0','if v between 5 and 7 and d>0');
 src:=replace(src,'if v>=5 then s:=s||jsonb_build_object(''deadline''','if v between 5 and 7 then s:=s||jsonb_build_object(''deadline''');
 src:=replace(src,'seed+v+d+st/2+st','seed+v+d+(case when v>=8 then st*(1+v%2)+st/3 else st/2+st end)');
 execute src;
end $migration$;

-- 202612220087_community_supply.sql
-- Preserve 086's locked revision, ledger and existing in-progress shifts.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old text:='^start:([2-9]|1[0-5]):[012]$';
begin
 if position('Insufficient produce' in src)>0 then return; end if;
 if position(old in src)=0 or position('Invalid trade step' in src)=0 then
   raise exception 'Expected migration 086';
 end if;
 src:=replace(src,old,'^start:(([2-9]|1[0-8]|2[0-3]):[012]|19:[012]:[0-2]:[01])$');
 src:=replace(src,'idx int; stars int; gained int; parcel jsonb; items jsonb;', $q$
   idx int; stars int; gained int; parcel jsonb; items jsonb;
   bins jsonb:=coalesce(w->'stock','{}'::jsonb);
   product int:=(s->>'product')::int;
   buyer int:=(s->>'buyer')::int;
   slot int; available int;$q$);
 src:=replace(src,'m:=right(k,1)::int;', 'm:=split_part(k,'':'',3)::int;');
 src:=replace(src,'if v=7 and p.business ?', $q$
       if v=19 then
         product:=split_part(k,':',4)::int;
         buyer:=split_part(k,':',5)::int;
         if coalesce((bins->>(product::text))::int,0)<m+1 then raise exception 'Insufficient produce'; end if;
         s:=s||jsonb_build_object('product',product,'buyer',buyer);
       elsif v in (2,5) then
         slot:=case when v=5 then 3 else 6 end;
         for i in slot..(slot+2) loop
           if coalesce((bins->>(i::text))::int,0)>0 then
             s:=s||jsonb_build_object('lot',i);
             exit;
           end if;
         end loop;
       end if;
       if v=7 and p.business ?$q$);
 src:=replace(src,$q$w:=w||jsonb_build_object('skills',$q$,$q$
       if v between 16 and 18 then
         slot:=v-16;
         bins:=bins||jsonb_build_object(slot::text,coalesce((bins->>(slot::text))::int,0)+m+1);
         if v=16 then p.supply:=greatest(-3,p.supply-m-1); end if;
       elsif v=19 then
         available:=coalesce((bins->>(product::text))::int,0);
         if available<m+1 then raise exception 'Insufficient produce'; end if;
         slot:=3+3*buyer+product;
         bins:=bins||jsonb_build_object(product::text,available-m-1,slot::text,coalesce((bins->>(slot::text))::int,0)+m+1);
       elsif s ? 'lot' then
         slot:=(s->>'lot')::int;
         available:=coalesce((bins->>(slot::text))::int,0);
         if available<1 then raise exception 'Insufficient produce'; end if;
         bins:=bins||jsonb_build_object(slot::text,available-1);
         delta:=delta+5000;
       end if;
       if v between 16 and 19 or s ? 'lot' then w:=w||jsonb_build_object('stock',bins); end if;
       w:=w||jsonb_build_object('skills',$q$);
 if position('available-m-1' in src)=0 or position('bins jsonb' in src)=0
    or position('for i in slot' in src)=0 then raise exception 'Unexpected work shift'; end if;
 execute src;
end $migration$;

-- 202612220088_enterprise_paths.sql
-- Extend the existing locked investment and work transactions. Earnings are
-- a reporting counter only. The existing ledger still credits each payment.
do $migration$
declare
 shops text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 jobs text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$q$if s is null then w:=w-'shift';$q$;
begin
 if position('enterprise paths 088' in shops)>0 then return; end if;
 if position('Insufficient produce' in jobs)=0 or position('p.xp>=gate' in shops)=0
   or position('p.xp>=1000' in shops)=0 or array_length(string_to_array(jobs,marker),1)<>3
   then raise exception 'Expected 087 and career business gates'; end if;

 shops:=replace(shops,'p.xp>=1000',$q$(p.xp>=1000 or
   coalesce((p.driver_life#>>'{work,skills,10}')::int,0)>=6 or
   coalesce((p.driver_life#>>'{work,skills,23}')::int,0)>=6)$q$);
 shops:=replace(shops,'p.xp>=gate',$q$(p.xp>=gate or exists(
   -- enterprise paths 088
   select 1 from (values
     ('flowers',11),('flowers',15),('flowers',16),
     ('tea',0),('tea',20),('tea',21),
     ('cafe',5),('cafe',6),('cafe',7),('cafe',9),
     ('shop',2),('shop',3),('shop',8),('shop',22),
     ('garage',12),('fuel',13),('fuel',14),
     ('delivery',4),('delivery',17),('delivery',18),('delivery',19)
   ) as path(company,venue)
   where path.company=k and coalesce((case when path.venue=0 then p.driver_life#>>'{work,points}'
     else p.driver_life#>>array['work','skills',path.venue::text] end)::int,0)>=6
 ))$q$);
 jobs:=replace(jobs,marker,$q$
     if k='finish' then
       w:=w||jsonb_build_object('earnings',coalesce(w->'earnings','{}'::jsonb)||
         jsonb_build_object(v::text,coalesce((w->'earnings'->>(v::text))::bigint,0)+delta));
     end if;
     $q$||marker);
 execute jobs;
 execute shops;
end $migration$;

-- 202612220089_north_center.sql
-- Add the new destination to the taxi receipt allowlist only.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$q$'Hồ Sen Plaza','Vịnh Sao','Dừng theo yêu cầu'$q$;
begin
 if position('Bắc Thành Center' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Missing taxi receipt destinations'; end if;
 execute replace(src,marker,$q$'Hồ Sen Plaza','Vịnh Sao','Bắc Thành Center','Dừng theo yêu cầu'$q$);
end $migration$;

-- 202612220090_ben_ngoc.sql
-- Keep the existing trip lock, balance check and receipt handling.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old text:=$q$if (p.driver_life->>'arrival'='3' and not (p.driver_life->'visit' ? k)
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or (k='gift' and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid coastal order'; end if;
   delta:=case when k='room' then -4000 else -2000 end;
   p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);$q$;
begin
 if position('Invalid Ben Ngoc order' in src)>0 then return; end if;
 if position(old in src)=0 then raise exception 'Missing coastal order'; end if;
 execute replace(src,old,$q$if (p.driver_life->>'arrival'='3' and jsonb_typeof(p.driver_life->'visit')='object'
     and coalesce(ticket->>'status','') not in ('aboard','resting')
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or
          (k in ('gift','salt','shell','card','soup','lime','store','claim') and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid Ben Ngoc order'; end if;
   if k in ('store','claim') then
     if coalesce(p.driver_life#>>'{visit,locker}','false')::boolean=(k='store') then raise exception 'Invalid locker'; end if;
     delta:=0;
     p.driver_life:=jsonb_set(p.driver_life,'{visit,locker}',to_jsonb(k='store'));
   else
     if p.driver_life->'visit' ? k then raise exception 'Duplicate coastal order'; end if;
     delta:=case k when 'room' then -4000 when 'gift' then -2000 when 'salt' then -1500
       when 'shell' then -1000 when 'card' then -500 when 'soup' then -1500 when 'lime' then -500 end;
     p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);
     if k in ('card','shell') then
       p.driver_life:=jsonb_set(p.driver_life,'{benNgoc}',coalesce(p.driver_life->'benNgoc','{}') ||
         jsonb_build_object(k,coalesce((p.driver_life#>>array['benNgoc',k])::int,0)+1));
     end if;
   end if;$q$);
end $migration$;

-- 202612220091_mall_retail.sql
-- Use the existing profile lock, revision, ledger and idempotent receipts.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid mall order' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Missing career transaction'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='mall' then
   declare
     shop jsonb:=coalesce(p.driver_life->'mall','{}');
     orders91 jsonb:=coalesce(shop->'orders','{}');
     op91 text:=split_part(k,':',1);
     sku text:=split_part(k,':',2);
     receipt91 jsonb:=orders91->sku;
     address91 text:=receipt91->>'home';
     room91 jsonb:=coalesce(p.estate->'rooms'->address91,'{"bed":0}');
     prices91 jsonb:='{"coral":3500,"jade":4000,"radio":5000,"timer":3000,"plant":15000,"lamp":25000,"bay":1500,"street":2000,"rice":2500,"noodle":2000,"film":3000,"play":1000}';
     other91 text:='{"coral":"jade","jade":"coral","radio":"timer","timer":"radio","plant":"lamp","lamp":"plant","bay":"street","street":"bay"}'::jsonb->>sku;
     free91 int;
   begin
     if p.active is not null or (prices91 ? sku and k=op91||':'||sku) is not true then raise exception 'Invalid mall order'; end if;
     if op91<>'install' and (coalesce(p.driver_life#>>'{ticket,status}','') not in ('aboard','resting') and
        case when p.driver_life->>'arrival'='3' then (p_x-16)^2+p_z^2<=9
        else (p_x-420.214)^2+(p_z+124.303)^2<=441 or (p_x-333)^2+(p_z+366)^2<=196 or
          (p_x+367)^2+(p_z-257)^2<=81 end) is not true then raise exception 'Outside mall'; end if;
     delta:=0;
     if op91='buy' and receipt91 is null then
       delta:=-(prices91->>sku)::int;
       if sku in ('rice','noodle') then
         p.driver_life:=p.driver_life||jsonb_build_object('meal',greatest((p.driver_life->>'meal')::bigint,
           floor(extract(epoch from clock_timestamp())*1000)::bigint)+600000);
       elsif sku in ('plant','lamp') then
         if (p.home=any(p.homes)) is not true or p.estate->'rooms'->p.home ? sku then raise exception 'Invalid delivery'; end if;
         orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','sealed','home',p.home));
       else orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','sealed')); end if;
     elsif op91 in ('refund','swap') and receipt91->>'state'='sealed' and other91 is not null then
       orders91:=orders91-sku;
       delta:=(prices91->>sku)::int;
       if op91='swap' then
         if orders91 ? other91 or room91 ? other91 then raise exception 'Duplicate item'; end if;
         delta:=delta-(prices91->>other91)::int;
         orders91:=orders91||jsonb_build_object(other91,receipt91);
       end if;
     elsif op91='install' and sku in ('plant','lamp') and receipt91->>'state'='sealed'
       and address91=any(p.homes) and not(room91 ? sku) and p.estate->'leases'->address91 is null then
       select n into free91 from generate_series(0,11) n where not exists
         (select 1 from jsonb_each_text(room91) where value=n::text) order by n limit 1;
       if free91 is null then raise exception 'Room full'; end if;
       p.estate:=p.estate||jsonb_build_object('rooms',coalesce(p.estate->'rooms','{}')||
         jsonb_build_object(address91,room91||jsonb_build_object(sku,free91)));
       orders91:=orders91-sku;
     elsif op91='use' and receipt91 is not null and sku not in ('plant','lamp','rice','noodle') then
       if sku in ('film','play') then orders91:=orders91-sku;
       else orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','used')); end if;
       if sku in ('coral','jade') then
         shop:=shop||jsonb_build_object('wear',case when shop->>'wear'=sku then null else sku end);
       end if;
     else raise exception 'Invalid mall order'; end if;
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     p.driver_life:=p.driver_life||jsonb_build_object('mall',shop||jsonb_build_object('orders',orders91));
   end;
 $sql$||marker);
end $migration$;

-- 202612220092_mall_ops.sql
-- Mall work uses the same locked profile, action IDs and wallet as retail.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''mall'' then';
begin
 if position('Invalid mall operation' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected 091'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='mall_ops' then
   declare
     ops92 jsonb:=coalesce(p.driver_life->'mallOps','{}');
     shift92 jsonb:=ops92->'shift';
     role92 text:=shift92->>'role';
     step92 int:=(shift92->>'step')::int;
     finished92 int:=coalesce((ops92->>'count')::int,0);
     now92 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     site92 int:=case when p.driver_life->>'arrival'='3' then
         case when (p_x-16)^2+p_z^2<=9 then 3 end
       when (p_x-420.214)^2+(p_z+124.303)^2<=441 then 0
       when (p_x-333)^2+(p_z+366)^2<=196 then 1
       when (p_x+367)^2+(p_z-257)^2<=81 then 2 end;
   begin
     if p.active is not null or site92 is null or p.driver_life#>'{work,shift}' is not null
       or p.driver_life->'ticket' is not null then raise exception 'Invalid mall operation'; end if;
     delta:=0;
     if shift92 is null and k in ('guard','manager','kiosk') then
       if k='kiosk' then delta:=-6000; end if;
       ops92:=ops92||jsonb_build_object('shift',jsonb_build_object('role',k,'site',site92,
          'seed',finished92%3,'step',0,'started',now92));
     elsif shift92 is not null and k='cancel' then
       ops92:=ops92-'shift';
     elsif site92=(shift92->>'site')::int and step92=3 and k='finish' and now92>=(shift92->>'started')::bigint+3000 then
       delta:=case role92 when 'guard' then 15000 when 'manager' then 20000 when 'kiosk' then 12000 end;
       ops92:=(ops92-'shift')||jsonb_build_object('count',finished92+1,role92,coalesce((ops92->>role92)::int,0)+1);
     elsif site92=(shift92->>'site')::int and step92<3 and k='serve:'||step92||':'||(((shift92->>'seed')::int+step92)%3) then
       ops92:=jsonb_set(ops92,'{shift,step}',to_jsonb(step92+1));
     else raise exception 'Invalid mall operation'; end if;
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     p.driver_life:=p.driver_life||jsonb_build_object('mallOps',ops92);
   end;
 $sql$||marker);
end $migration$;

-- 202612220093_skiff.sql
-- Pedestrian skiff. Keep vehicle ferry tickets and coach reservations separate.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''mall_ops'' then';
begin
 if position('Invalid skiff ticket' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected 092'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='skiff' then
   declare
     pass93 jsonb:=p.driver_life->'skiff';
     side93 int:=case when p_x< -325 then -1 else 1 end;
     d93 float8:=abs(p_x+325);
     now93 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life->'ticket' is not null or p.driver_life->>'arrival'='3'
       or p.driver_life#>'{work,shift}' is not null or p_x is null or p_z is null
       then raise exception 'Invalid skiff ticket'; end if;
     delta:=0;
     if k='land' and pass93 ? 'seat' and side93=-(pass93->>'side')::int
       and abs(d93-26.8)<=2 and abs(p_z-499.5)<=2 and now93>=(pass93->>'boarded')::bigint+8000 then
       p.driver_life:=(p.driver_life-'skiff')||jsonb_build_object('skiffTrips',coalesce((p.driver_life->>'skiffTrips')::int,0)+1);
     elsif (abs(p_z-499.5)<=2.4 and d93 between 30.4 and 49) is not true then raise exception 'Not on skiff pier';
     elsif k='buy' and pass93 is null and p.balance>=2000 then
       delta:=-2000;
       p.driver_life:=p.driver_life||jsonb_build_object('skiff',jsonb_build_object('side',side93,'issued',now93,'id',p_id));
     elsif pass93 is null or pass93 ? 'seat' or side93<>(pass93->>'side')::int then raise exception 'Invalid skiff ticket';
     elsif k='refund' then
       delta:=2000;
       p.driver_life:=p.driver_life-'skiff';
     elsif k='vest' and not(pass93 ? 'vest') and now93>=(pass93->>'issued')::bigint+2400 then
       p.driver_life:=jsonb_set(p.driver_life,'{skiff,vest}','true');
     elsif k ~ '^board:[3-6]$' and pass93->>'vest'='true' and d93<=33.7 then
       p.driver_life:=jsonb_set(p.driver_life,'{skiff}',pass93||jsonb_build_object('seat',right(k,1)::int,'boarded',now93));
     else raise exception 'Invalid skiff ticket'; end if;
   end;
 $sql$||marker);
end $migration$;

-- 202612220094_skipper.sql
-- One locked manifest. Fare proceeds become spendable only on handover.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''skiff'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid skipper duty' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 093'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'skipper' is not null and p_action not in ('skipper','read','report') then
   raise exception 'Finish skipper duty first';
 end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='skipper' then
   declare
     duty94 jsonb:=p.driver_life->'skipper';
     stats94 jsonb:=coalesce(p.driver_life->'skipperStats','{}');
     stage94 text:=duty94->>'stage';
     side94 int:=(duty94->>'side')::int;
     trips94 int:=(duty94->>'trips')::int;
     people94 int:=(duty94->>'passengers')::int;
     practice94 boolean:=(duty94->>'practice')::boolean;
     now94 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life->'ticket' is not null or p.driver_life->'skiff' is not null
       or p.driver_life->>'arrival'='3' or p.driver_life#>'{work,shift}' is not null
       or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid skipper duty'; end if;
     delta:=0;
     if duty94 is null then
       if (k in ('hire','practice') and abs(p_x+325) between 30.4 and 33.7 and abs(p_z-499.5)<=2.4) is not true
         then raise exception 'Not on pontoon'; end if;
       duty94:=jsonb_build_object('side',case when p_x< -325 then -1 else 1 end,'stage','moored',
         'practice',k='practice','trips',0,'passengers',0,'count',0);
     elsif k='abort' or (k='finish' and stage94='moored') then
       delta:=people94*2000;
       if trips94>0 and not practice94 then
         p.driver_life:=p.driver_life||jsonb_build_object('skipperStats',jsonb_build_object(
           'trips',coalesce((stats94->>'trips')::int,0)+trips94,
           'passengers',coalesce((stats94->>'passengers')::int,0)+people94,
           'income',coalesce((stats94->>'income')::bigint,0)+delta));
       end if;
       duty94:=null;
     elsif stage94='sailing' then
       if (k='moor' and now94>=(duty94->>'started')::bigint+8000 and abs(p_speed)<=.65
         and abs(p_x+325+side94*26.8)<=1.6 and abs(p_z-499.5)<=1) is not true then
         raise exception 'Invalid skiff docking'; end if;
       duty94:=(duty94-'started')||jsonb_build_object('stage','moored','side',-side94,
         'trips',trips94+1,'passengers',people94+(duty94->>'count')::int,'count',0);
     elsif (abs(p_x+325-side94*26.8)<=.1 and abs(p_z-499.5)<=.1) is not true then
       raise exception 'Wrong mooring';
     elsif stage94='moored' and not practice94 and k ~ '^load:[1-6]$' then
       if right(k,1)::int>8-trips94%5 then raise exception 'Queue too short'; end if;
       duty94:=duty94||jsonb_build_object('count',right(k,1)::int,'stage','loaded');
     elsif stage94='loaded' and k='collect' then
       duty94:=duty94||jsonb_build_object('stage','paid');
     elsif k='cast' and (stage94='paid' or (practice94 and stage94='moored')) then
       duty94:=duty94||jsonb_build_object('stage','sailing','started',now94);
     else raise exception 'Invalid skipper duty'; end if;
     p.driver_life:=p.driver_life-'skipper';
     if duty94 is not null then p.driver_life:=p.driver_life||jsonb_build_object('skipper',duty94); end if;
   end;
 $sql$||marker);
end $migration$;

do $check$
declare missing text;
begin
  select string_agg(file, ', ') into missing from (
with versions(file, marker) as (values
  ('202612220080_city_trips', 'Invalid city trip'),
  ('202612220081_hai_minh', '{visit,back}'),
  ('202612220082_passengers', 'Invalid taxi payment'),
  ('202612220083_coach_routes', 'Invalid coach duty'),
  ('202612220084_service_shifts', 'Invalid service shift'),
  ('202612220085_retail_kitchen', 'Invalid trade step'),
  ('202612220086_tourism_services', 'if v between 5 and 7 and d>0'),
  ('202612220087_community_supply', 'Insufficient produce'),
  ('202612220088_enterprise_paths', 'enterprise paths 088'),
  ('202612220089_north_center', 'Bắc Thành Center'),
  ('202612220090_ben_ngoc', 'Invalid Ben Ngoc order'),
  ('202612220091_mall_retail', 'Invalid mall order'),
  ('202612220092_mall_ops', 'Invalid mall operation'),
  ('202612220093_skiff', 'Invalid skiff ticket'),
  ('202612220094_skipper', 'Invalid skipper duty')
)
select file, exists (
  select 1 from pg_proc p
  where p.pronamespace in ('public'::regnamespace,to_regnamespace('vdo_private')) and strpos(p.prosrc,marker)>0
) as found
from versions
) checks where not checks.found;
  if missing is not null then raise exception 'Thiếu thay đổi ở %', missing; end if;
end $check$;
commit;

with versions(file, marker) as (values
  ('202612220080_city_trips', 'Invalid city trip'),
  ('202612220081_hai_minh', '{visit,back}'),
  ('202612220082_passengers', 'Invalid taxi payment'),
  ('202612220083_coach_routes', 'Invalid coach duty'),
  ('202612220084_service_shifts', 'Invalid service shift'),
  ('202612220085_retail_kitchen', 'Invalid trade step'),
  ('202612220086_tourism_services', 'if v between 5 and 7 and d>0'),
  ('202612220087_community_supply', 'Insufficient produce'),
  ('202612220088_enterprise_paths', 'enterprise paths 088'),
  ('202612220089_north_center', 'Bắc Thành Center'),
  ('202612220090_ben_ngoc', 'Invalid Ben Ngoc order'),
  ('202612220091_mall_retail', 'Invalid mall order'),
  ('202612220092_mall_ops', 'Invalid mall operation'),
  ('202612220093_skiff', 'Invalid skiff ticket'),
  ('202612220094_skipper', 'Invalid skipper duty')
)
select file, exists (
  select 1 from pg_proc p
  where p.pronamespace in ('public'::regnamespace,to_regnamespace('vdo_private')) and strpos(p.prosrc,marker)>0
) as found
from versions order by file;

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

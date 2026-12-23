do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid tour action' in src)>0 then return;end if;
 if position('Invalid bank action' in src)=0 or position(marker in src)=0 then raise exception 'Expected 0119';end if;
 execute replace(src,marker,$sql$
 elsif p_action='vntrip' then
 declare
  l81 jsonb:=coalesce(p.driver_life,'{}');
  t81 jsonb:=l81->'tour';
  a81 jsonb:=coalesce(l81->'passport','{}');
  v81 bigint:=floor(extract(epoch from clock_timestamp())*1000);
  d81 bigint:=(t81->>'due')::bigint;
  i81 int:=coalesce((t81->>'i')::int,0);
  m81 int:=(t81->>'m')::int;
  s81 int:=(t81->>'step')::int;
  g81 int:=(t81->>'guide')::int;
  n81 int;
  b81 int;
  durations81 int[]:=array[12,18,22,26,10,15,18,22,8,9,10,12,14,22,26,32,12,18,22,22];
 begin
  delta:=0;
  if t81 is null then
   if k is null or k!~'^start:[0-4]:[2-5]:[01]:[01]$' or p.active is not null or
    l81->>'trip' is not null or l81->>'airTrip' is not null or l81->>'railRide' is not null or l81->>'river' is not null or
    l81->>'arrival'='3' or l81#>>'{ticket,status}' in ('aboard','resting') then raise exception 'Invalid tour action';end if;
   m81:=split_part(k,':',2)::int;n81:=split_part(k,':',3)::int;b81:=split_part(k,':',4)::int;g81:=split_part(k,':',5)::int;
   if m81=0 and not coalesce(p.vehicle=any(p.owned),false) then raise exception 'Missing vehicle';end if;
   delta:=-(array[3800,5400,10600,4200,8200])[m81+1]-900*n81-300*b81;
   t81:=jsonb_build_object('m',m81,'n',n81,'b',b81,'guide',g81,'i',0,'step',0,'late',0,'due',v81+durations81[m81*4+1]*1000,'car',p.vehicle);
  elsif k='abort' then t81:=null;
  elsif k='change' and s81=2 and i81<3 and v81>d81+120000 then
   delta:=-100*(4-i81);t81:=t81||jsonb_build_object('due',v81,'late',(t81->>'late')::int+1);
  elsif k='rest' and s81=0 and v81>=d81-durations81[m81*4+i81+1]*500 then t81:=t81||'{"step":1}';
  elsif k='visit' and s81=1 and v81>=d81 then
   t81:=t81||'{"step":2}';
   if i81<3 then
    a81:=a81||jsonb_build_object(i81::text,coalesce(a81->(i81::text),'{}')||jsonb_build_object('stamp',v81));
    l81:=l81||jsonb_build_object('passport',a81);
   end if;
  elsif s81=2 and i81<3 then
   if k in ('food','gift') and a81#>>array[i81::text,k] is null then
    delta:=case when k='food' then -120 else -200 end;
    l81:=l81||jsonb_build_object('passport',jsonb_set(a81,array[i81::text,k],'true'));
   elsif k='find' and g81=1 and i81=1 and (t81->>'found') is null then t81:=t81||'{"found":true}';
   elsif k='count' and g81=1 and (t81->>'counted') is distinct from 'true' and (i81<>1 or t81->>'found'='true') then t81:=t81||'{"counted":true}';
   elsif k='talk' and t81->>'counted'='true' and (t81->>'talk') is distinct from 'true' then t81:=t81||'{"talk":true}';
   elsif k='next' and v81<=d81+120000 and (g81=0 or t81->>'talk'='true') then
    i81:=i81+1;t81:=t81||jsonb_build_object('i',i81,'step',0,'talk',false,'counted',false,'due',v81+durations81[m81*4+i81+1]*1000);
   else raise exception 'Invalid tour action';end if;
  elsif k='home' and i81=3 and s81=2 then
   if g81=1 then delta:=greatest(0,100-10*(t81->>'late')::int)*90;end if;
   l81:=l81||jsonb_build_object('lastTour',t81||jsonb_build_object('pay',delta));t81:=null;
  else raise exception 'Invalid tour action';end if;
  if p.balance+delta<0 then raise exception 'Insufficient funds';end if;
  p.driver_life:=case when t81 is null then l81-'tour' else l81||jsonb_build_object('tour',t81) end;
 end;
 $sql$||marker);
end $migration$;
select '202612230120_tour' as file,strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid tour action')>0 as found;

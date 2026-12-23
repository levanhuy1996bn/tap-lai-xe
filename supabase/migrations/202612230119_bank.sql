-- All amounts are game credits. The locked profile and existing ledger remain authoritative.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 farm text:=pg_get_functiondef('public.vdo_village_step'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 spend text:='p.balance:=p.balance+delta;';
 result text:='return (to_jsonb(p)-';
begin
 if position('Invalid bank action' in src)>0 then return;end if;
 if position('public.vdo_factory_step' in src)=0 or position(marker in src)=0 or position(spend in src)=0
  or position(result in src)=0 or position('pay:=-300;' in farm)=0 then raise exception 'Expected 0118';end if;
 execute replace(farm,'pay:=-300;',$tractor$pay:=case when v=0 and life#>>'{bank,tractor}'='true' then 0 else -300 end;$tractor$);
 src:=replace(src,result,$clock$return jsonb_build_object('bankTime',floor(extract(epoch from clock_timestamp())*1000)::bigint) || (to_jsonb(p)-$clock$);
 src:=replace(src,spend,$bill$
 if p_action='insure' and p.driver_life#>>'{bank,cover,0,asset}'=p.vehicle then raise exception 'Already covered';end if;
 if p.driver_life?'bank' and p_action in ('roadfix','service','tow','hospital','property','village') then
  declare
   ix80 text:=case when p_action in ('roadfix','tow') or (p_action='service' and k='repair') then '0'
    when p_action='property' and k~'^[a-z]+:repair:[01]$' then '1'
    when p_action='hospital' and k='pay' then '2'
    when p_action='village' and k~'^ship:[0-9]+:2$' then '3' end;
   pol80 jsonb:=p.driver_life->'bank'->'cover'->ix80;
   net80 int:=case when ix80='3' then 300 else -delta-case p_action when 'roadfix' then 10000 when 'tow' then 30000 else 0 end end;
  begin
   if pol80 is not null and not pol80?'bill' and net80>0 and (ix80<>'0' or pol80->>'asset'=p.vehicle) then
    p.driver_life:=jsonb_set(p.driver_life,array['bank','cover',ix80,'bill'],jsonb_build_object('rev',p.revision+1,'amount',net80,'key',coalesce(k,p_action)));
   end if;
  end;
 end if;
 $bill$||spend);
 execute replace(src,marker,$sql$
 elsif p_action='bank' then
 declare
  b80 jsonb:=coalesce(p.driver_life->'bank','{"accounts":[0,0,0],"receipts":[],"cover":{},"cases":[],"decisions":[]}');
  ms80 bigint:=greatest(coalesce((b80->>'last')::bigint,0),floor(extract(epoch from clock_timestamp())*1000)::bigint);
  op80 text:=split_part(k,':',1); x80 text:=split_part(k,':',2);
  i80 int; n80 int; v80 int; amt80 bigint; val80 bigint;
  ac80 jsonb:=b80->'accounts'; t80 jsonb:=b80->'save'; d80 jsonb:=b80->'loan'; w80 jsonb:=b80->'shift'; c80 jsonb;
  term80 int:=(t80->>'term')::int; unit80 bigint:=(t80->>'unit')::bigint; cnt80 int:=(t80->>'count')::int;
  price80 int; down80 int; principal80 int; debt80 int; fee80 int; add80 int;
 begin
  if p_id is null or k is null or k!~'^[a-z]+:[0-9]:[0-9]{1,9}:[0-9]$'
    or exists(select from public.vdo_ledger ll where ll.owner=u and ll.request_id=p_id and ll.action='bank')
    then raise exception 'Invalid bank action';end if;
  i80:=x80::int;n80:=split_part(k,':',3)::int;v80:=split_part(k,':',4)::int;
  c80:=b80->'cover'->x80;amt80:=(ac80->>i80)::bigint;val80:=0;delta:=0;
  if op80 in ('in','out','wire') and i80<3 and n80>0 then
   if op80='wire' then
    val80:=n80;
    if v80>=3 or i80=v80 or amt80<n80 then raise exception 'Invalid transfer';end if;
    ac80:=jsonb_set(ac80,array[x80],to_jsonb(amt80-n80));
    ac80:=jsonb_set(ac80,array[v80::text],to_jsonb((ac80->>v80)::bigint+n80));
   else
    delta:=case when op80='in' then -n80 else n80 end;
    if amt80<delta then raise exception 'Insufficient account';end if;
    ac80:=jsonb_set(ac80,array[x80],to_jsonb(amt80-delta));
   end if;
  elsif op80='save' and t80 is null and i80<3 and n80>=100 and (ac80->>0)::bigint>=n80 and v80<6 then
   val80:=n80;term80:=(array[1,2,4])[1+v80%3];ac80:=jsonb_set(ac80,'{0}',to_jsonb((ac80->>0)::bigint-n80));
   t80:=jsonb_build_object('goal',i80,'unit',n80,'term',term80,'start',ms80,'end',ms80+60000*term80,'count',1,'auto',v80>=3);
   b80:=b80||jsonb_build_object('save',t80);
  elsif op80='sync' and t80->>'auto'='true' and ms80<(t80->>'end')::bigint then
   add80:=least((ac80->>0)::bigint/unit80,1+(ms80-(t80->>'start')::bigint)/60000-cnt80);
   if add80<=0 then raise exception 'No deposit due';end if;
   val80:=unit80*add80;ac80:=jsonb_set(ac80,'{0}',to_jsonb((ac80->>0)::bigint-val80));
   b80:=jsonb_set(b80,'{save,count}',to_jsonb(cnt80+add80));
  elsif op80='close' and t80 is not null then
   val80:=unit80*cnt80+case when ms80>=(t80->>'end')::bigint then unit80*(cnt80*term80-cnt80*(cnt80-1)/2)/100 else 0 end;
   ac80:=jsonb_set(ac80,'{0}',to_jsonb((ac80->>0)::bigint+val80));b80:=b80-'save';
  elsif op80='loan' and d80 is null and p.active is null and i80<3 and v80<=3 then
   if i80=0 then
    if 'vf3'=any(p.owned) or p.xp<(case when starter then 1400 else 50 end) then raise exception 'Unavailable vehicle';end if;
    price80:=35000000;p.owned:=array_append(p.owned,'vf3');
   elsif i80=1 then
    if 'tile'=any(p.homes) or p.estate#>'{properties,tile,deal}' is not null or exists(select from jsonb_array_elements(p.estate#>'{transfers,tile,units}') e where (e->>'due')::bigint>ms80) then raise exception 'Unavailable property';end if;
    price80:=case when starter then 5000000 else 85000 end;p.homes:=array_append(p.homes,'tile');
   else
    if b80?'tractor' then raise exception 'Already owned';end if;
    price80:=12000;b80:=b80||'{"tractor":true}'::jsonb;
   end if;
   down80:=price80/5*(1+v80/2);principal80:=price80-down80;term80:=3+3*(v80%2);
   debt80:=principal80+(principal80*term80+99)/100;delta:=-down80;
   b80:=b80||jsonb_build_object('loan',jsonb_build_object('asset',i80,'price',price80,'down',down80,'principal',principal80,'terms',term80,
    'debt',debt80,'total',down80+debt80,'part',(debt80+term80-1)/term80,'left',debt80,'due',ms80+60000));
  elsif op80='defer' and d80 is not null and not d80?'deferred' and p.balance<least((d80->>'left')::int,(d80->>'part')::int) then
   b80:=jsonb_set(b80,'{loan}',d80||jsonb_build_object('deferred',true,'due',greatest(ms80,(d80->>'due')::bigint)+60000));
  elsif op80 in ('pay','settle') and d80 is not null then
   debt80:=(d80->>'left')::int;
   delta:=-case when op80='pay' then least(debt80,(d80->>'part')::int) else debt80 end;
   if debt80+delta=0 then b80:=b80-'loan';
   else b80:=jsonb_set(b80,'{loan}',d80||jsonb_build_object('left',debt80+delta,'due',(d80->>'due')::bigint+60000));end if;
  elsif op80='policy' and i80<4 and c80 is null and v80<=1 then
   if i80=0 and (p.vehicle is null or p.vehicle in ('dat-city-bike','dat-road-bike') or (p.garage->p.vehicle->>'damage')::float8>0 or p_damage>0 or (p.road->'insured')?p.vehicle)
     or i80=2 and p.driver_life#>'{hospital,visit}' is not null then raise exception 'Already exposed';end if;
   fee80:=(array[1000,700,200,60])[i80+1]*(1+v80);delta:=-fee80;
   c80:=jsonb_build_object('fee',fee80,'excess',case when v80=1 then 0 else (array[500,500,200,100])[i80+1] end,
    'limit',(array[30000,20000,3000,200])[i80+1]*(1+v80),'asset',case when i80=0 then p.vehicle end);
   b80:=jsonb_set(b80,array['cover',x80],c80);
  elsif op80='claim' and c80?'bill' and not c80?'review' then
   b80:=jsonb_set(b80,array['cover',x80],(c80-'reason')||jsonb_build_object('document',n80,'review',ms80+5000));
  elsif op80='review' and (c80->>'review')::bigint<=ms80 then
   if c80->>'document'<>c80#>>'{bill,rev}' then
    b80:=jsonb_set(b80,array['cover',x80],(c80-'review')||'{"reason":"missing"}'::jsonb);
   else
    delta:=least((c80->>'limit')::int,greatest(0,(c80#>>'{bill,amount}')::int-(c80->>'excess')::int));
    b80:=jsonb_set(b80 #- array['cover',x80],'{cases}',(jsonb_build_array(jsonb_build_object('type',i80,'bill',c80->'bill','paid',delta))||(b80->'cases'))-10);
   end if;
  elsif op80='shift' and i80<3 and w80 is null and p.active is null and p.driver_life#>'{work,shift}' is null then
   cnt80:=coalesce((b80->>'serial')::int,0)+1;
   b80:=b80||jsonb_build_object('serial',cnt80,'shift',jsonb_build_object('role',i80,'ready',ms80+10000,'caseNo',cnt80));
  elsif op80='decide' and (w80->>'role')::int=i80 and (w80->>'caseNo')::int=n80 and v80<=1 and (w80->>'ready')::bigint<=ms80 and p.active is null then
   delta:=case when v80=n80%2 then 500 else 0 end;
   b80:=jsonb_set(b80-'shift','{decisions}',(jsonb_build_array(w80||jsonb_build_object('decision',v80,'pay',delta))||(b80->'decisions'))-10);
  else raise exception 'Invalid bank action';end if;
  if p.balance+delta<0 then raise exception 'Insufficient funds';end if;
  b80:=b80||jsonb_build_object('last',ms80,'accounts',ac80,'receipts',(jsonb_build_array(jsonb_build_object('id',p_id,'rev',p.revision+1,'op',op80,'i',i80,'v',v80,
    'value',case when delta<>0 then abs(delta) else val80 end,'delta',delta,'at',ms80))||(b80->'receipts'))-40);
  p.driver_life:=coalesce(p.driver_life,'{}')||jsonb_build_object('bank',b80);
 end;
 $sql$||marker);
end $migration$;
select '202612230119_bank' as file,strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid bank action')>0 as found;

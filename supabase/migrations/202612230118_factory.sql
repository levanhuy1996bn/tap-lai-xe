-- Phase 79. One live batch and twelve completed manifests per locked career.
create or replace function public.vdo_factory_step(life jsonb,k text,request_id uuid,ms bigint)
returns jsonb language plpgsql set search_path='' as $$
declare
 s jsonb:=coalesce(life->'factory','{"history":[],"profit":0,"shelf":0}');
 b jsonb:=s->'batch'; st int:=(b->>'step')::int; n int:=(b->>'size')::int;
 op text:=split_part(k,':',1); i int; v int; pay int:=0; fee int; fine int;
 idx int; l jsonb; farm jsonb:=life->'village'; lot int:=(b#>>'{load,lot}')::int; code text;
 duration int:=(b->>'duration')::int; elapsed int; unsafe boolean:=b->>'fast'='true' and not b?'serviced';
 fork int:=(b->>'fork')::int; hand int:=(b->>'hand')::int; slots jsonb:=b->'slots';
 mode_id int:=(b->>'mode')::int; slot_ms bigint:=(b->>'slot')::bigint; arrival bigint:=(b->>'arrive')::bigint;
begin
 if request_id is null or k is null or k!~'^[a-z]+:(0|[1-9][0-9]{0,8}):[0-9]{1,2}$' then raise exception 'Invalid factory action'; end if;
 i:=split_part(k,':',2)::int;v:=split_part(k,':',3)::int;
 if op in ('buy','weigh') then
  if op='buy' then lot:=i; end if;
  select ord-1,a into idx,l from jsonb_array_elements(farm->'lots') with ordinality t(a,ord) where (a->>'id')::int=lot;
  if lot not in (0,999999999) and (b->>'staff'='2' or l is null or l->>'type'<>'0' or l->>'stage'<>'3' or l?'order' or (l->>'expires')::bigint<=ms or (l->>'kg')::int<case when op='buy' then v else i end) then raise exception 'Unavailable rice'; end if;
 end if;
 if b?'run' then elapsed:=least(case when unsafe then duration/2 else duration end,(b->>'elapsed')::int+greatest(0,ms-(b->>'run')::bigint)); end if;
 if op='start' and b is null and i<3 and v<2 then
  b:=jsonb_build_object('id',request_id,'staff',i,'shift',v,'step',0,'cost',0,'received',0,'sources','[]'::jsonb,'created',ms);
 elsif b is null then raise exception 'No batch';
 elsif op='order' and st=0 and n is null and i in (6,12) and i<=(case when b->>'staff'='1' then 12 else 6 end) then
  pay:=-500*(b->>'staff')::int;b:=b||jsonb_build_object('size',i);
 elsif op='buy' and st=0 and not b?'load' and v in (3,6) and (b->>'received')::int+v<=n then
  b:=b||jsonb_build_object('load',jsonb_build_object('lot',i,'kg',v));
 elsif op='reject' and lot is not null then
  b:=(b-'load')||jsonb_build_object('returns',coalesce((b->>'returns')::int,0)+1);
 elsif op='weigh' and lot<>999999999 and i=(b#>>'{load,kg}')::int then
  if lot<>0 then
   if l->>'quality' is distinct from 'true' then raise exception 'Low quality';end if;
   if (l->>'kg')::int=i then farm:=jsonb_set(farm,'{lots}',(farm->'lots')-idx);
   else farm:=jsonb_set(farm,array['lots',idx::text,'kg'],to_jsonb((l->>'kg')::int-i));end if;
   farm:=jsonb_set(farm,'{income}',to_jsonb((farm->>'income')::bigint+400*i));
   life:=jsonb_set(life,'{village}',farm);code:='DN-'||lot;
   b:=jsonb_set(b,'{cost}',to_jsonb((b->>'cost')::int+400*i));
  else
   pay:=-400*i;code:='HTX-CT-'||upper(left(replace(b->>'id','-',''),12))||'-'||(jsonb_array_length(b->'sources')+1);
  end if;
  b:=(b-'load')||jsonb_build_object('sources',(b->'sources')||jsonb_build_array(jsonb_build_object('code',code,'kg',i)),'received',(b->>'received')::int+i);
  if (b->>'received')::int=n then b:=jsonb_set(b,'{step}','1');end if;
 elsif op='load' and st=1 and duration is null and i<2 then
  pay:=-350*n/6;
  b:=b||jsonb_build_object('fast',i=1,'duration',n*(2000-800*i),'elapsed',0);
 elsif op='service' and st=1 and not b ?| array['run','serviced','fault'] then
  b:=b||'{"serviced":true}'::jsonb;pay:=-200;
 elsif op='run' and st=1 and duration is not null and not b ?| array['run','fault'] then
  b:=b||jsonb_build_object('run',ms);
 elsif op='handover' and st=1 and elapsed is not null and not (unsafe and elapsed>=duration/2) then
  b:=(b-'run')||jsonb_build_object('elapsed',elapsed,'shift',1-(b->>'shift')::int,'handover',coalesce((b->>'handover')::int,0)+1);
 elsif op='stop' and st=1 and unsafe and elapsed>=duration/2 then
  b:=(b-'run')||jsonb_build_object('elapsed',duration/2,'fault',true,'damaged',true);
 elsif op='schedule' and b?'fault' and not b?'repair' then b:=b||jsonb_build_object('repair',ms+5000);
 elsif op='fix' and b?'fault' and (b->>'repair')::bigint<=ms then
  b:=(b-'fault'-'repair')||'{"serviced":true}'::jsonb;pay:=-400;
 elsif op='finish' and st=1 and elapsed>=duration and not unsafe then
  b:=(b-'run')||jsonb_build_object('step',2,'elapsed',duration);
 elsif op='sample' and st=2 and not b?'sample' then
  b:=b||jsonb_build_object('sample',case when b?'damaged' then 'hold' else 'pass' end);
 elsif op='rework' and st=2 and b->>'sample'='hold' then b:=b-'damaged'-'sample';pay:=-200;
 elsif op='approve' and st=2 and b->>'sample'='pass' then
  b:=b||jsonb_build_object('step',3,'slots',to_jsonb(array_fill(0,array[n/3])),'fork',0,'hand',-1);
 elsif op='recall' and st=3 and hand=-1 then b:=(b-'slots'-'scanned')||'{"step":2,"sample":"hold","recalled":true}'::jsonb;
 elsif op='drive' and st=3 and i<=3 and abs(i-fork)=1 then b:=jsonb_set(b,'{fork}',to_jsonb(i));
 elsif op='lift' and st=3 and hand=-1 and (slots->>i)::int=fork and fork<>3 then
  b:=jsonb_set(b,array['slots',i::text],'-1')||jsonb_build_object('hand',i);
 elsif op='scan' and st=3 and hand>=0 and i=fork and i between 1 and 3 then
  if not coalesce(b->'scanned','[]') @> jsonb_build_array(hand) then
   if i=3 then raise exception 'Scan rack first'; end if;
   b:=b||jsonb_build_object('scanned',coalesce(b->'scanned','[]')||jsonb_build_array(hand));
  end if;
  b:=jsonb_set(b,array['slots',hand::text],to_jsonb(i))||'{"hand":-1}'::jsonb;
 elsif op='seal' and st=3 and hand=-1 and slots=to_jsonb(array_fill(3,array[n/3])) then
  b:=b||'{"step":4,"route":[]}'::jsonb;
 elsif op='book' and st=4 and slot_ms is null and i<3 and v<4 and (jsonb_array_length(b->'route')>0 or i=0) then
  b:=b||jsonb_build_object('mode',i,'slot',ms+(v%2)*15000,'unload',(v/2)*15000);
 elsif op='change' and st=4 and ms<slot_ms then b:=b-'slot';
 elsif op='depart' and st=4 and ms>=slot_ms and jsonb_array_length(b->'route')<2 then
  fee:=(array[450,300,600])[mode_id+1];fine:=case when ms>slot_ms+20000 then 300 else 0 end;pay:=-fee-fine;
  b:=(b-'slot')||jsonb_build_object('penalty',coalesce((b->>'penalty')::int,0)+fine,'transport',coalesce((b->>'transport')::int,0)+fee,
   'route',(b->'route')||jsonb_build_array(mode_id),'step',5,'arrive',ms+(array[6000,9000,12000])[mode_id+1]+(b->>'unload')::int);
  if mode_id=2 then life:=life||jsonb_build_object('freightQueue',coalesce(life->'freightQueue','[]')||jsonb_build_array(b->>'id'));end if;
 elsif op='transfer' and st=5 and jsonb_array_length(b->'route')=1 and ms>=arrival then b:=jsonb_set(b,'{step}','4');
 elsif op='sign' and st=5 and ms>=arrival and (mode_id<>2 or b?'signedSea' or life#>>'{freightReceipt,id}'=b->>'id') then
  fine:=case when ms>arrival+(case when mode_id=2 then 300000 else 30000 end) then 300 else 0 end;
  pay:=5600*n/6-fine;
  b:=b||jsonb_build_object('step',6,'signed',ms,'penalty',(b->>'penalty')::int+fine,'cost',(b->>'cost')::int+fine,'profit',pay-(b->>'cost')::int);
  if b->>'staff'='2' then
   pay:=1000;s:=s||jsonb_build_object('wages',coalesce((s->>'wages')::bigint,0)+pay);
  else s:=jsonb_set(s,'{profit}',to_jsonb((s->>'profit')::bigint+(b->>'profit')::int));end if;
  s:=s||jsonb_build_object('shelf',(s->>'shelf')::bigint+case when mode_id=2 then 0 else n*5/6 end);
 elsif op='quarantine' and st=6 and mode_id<>2 and not b?'quarantined' then
  b:=b||'{"quarantined":true}'::jsonb;
  s:=s||jsonb_build_object('shelf',(s->>'shelf')::bigint-n*5/6,'held',coalesce((s->>'held')::bigint,0)+n*5/6);
 elsif op='archive' and st=6 then s:=jsonb_set(s,'{history}',(jsonb_build_array(b)||(s->'history'))-12);b:=null;
 else raise exception 'Invalid factory action';end if;
 if pay<0 then b:=jsonb_set(b,'{cost}',to_jsonb((b->>'cost')::int-pay));if b->>'staff'='2' then pay:=0;end if;end if;
 s:=s-'batch';if b is not null then s:=s||jsonb_build_object('batch',b);end if;
 return jsonb_build_object('life',life||jsonb_build_object('factory',s),'delta',pay);
end $$;
revoke all on function public.vdo_factory_step from public,anon,authenticated;
do $migration$
declare src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 sea text:='if step99=20 then';
begin
 if position('public.vdo_factory_step' in src)>0 then return;end if;
 if position('public.vdo_village_step' in src)=0 or position(marker in src)=0 or position(sea in src)=0 then raise exception 'Expected 0117';end if;
 src:=replace(src,sea,sea||$hook$
 if p.driver_life#>>'{factory,batch,id}'=cargo99->>'id' then
  p.driver_life:=jsonb_set(p.driver_life,'{factory,batch,signedSea}','true');
 end if;
 $hook$);
 execute replace(src,marker,$sql$
 elsif p_action='factory' then
 declare result79 jsonb;
 begin
  if p_id is null or p.active is not null or p.driver_life?'seaFreight' then raise exception 'Invalid factory action';end if;
  result79:=public.vdo_factory_step(coalesce(p.driver_life,'{}'),k,p_id,floor(extract(epoch from clock_timestamp())*1000)::bigint);
  delta:=(result79->>'delta')::int;
  if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
  p.driver_life:=result79->'life';
 end;
 $sql$||marker);
end $migration$;
select '202612230118_factory' as file,strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'public.vdo_factory_step')>0 as found;

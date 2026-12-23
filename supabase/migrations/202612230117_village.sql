-- One farm per locked career profile. Only the RPC can settle lots and wages.
create or replace function public.vdo_village_step(life jsonb,k text,ms bigint)
returns jsonb language plpgsql set search_path='' as $$
declare
 s jsonb:=coalesce(life->'village','{"fields":[],"pens":{},"lots":[],"serial":0,"cost":0,"income":0}');
 op text:=split_part(k,':',1); x text:=split_part(k,':',2);
 i int; v int; f jsonb; m jsonb:=s->'machine'; pen jsonb; l jsonb; t jsonb:=s->'visit';
 idx int; kg int; product int; seed int; mask int; moisture int; age int; price int; mine int; others int;
 season int:=(extract(month from to_timestamp(ms/1000.0) at time zone 'Asia/Ho_Chi_Minh')::int+9)%12/3;
 pay int:=0; freight int:=0; bins jsonb; slot text; staged int; remove_lot boolean:=false;
begin
 if k is null or k!~'^[a-z]+:(0|[1-9][0-9]{0,8}):[0-9]$' then raise exception 'Invalid village action'; end if;
 i:=x::int;v:=split_part(k,':',3)::int;
 f:=s->'fields'->i;pen:=s->'pens'->x;
 select ord-1,lot into idx,l from jsonb_array_elements(s->'lots') with ordinality a(lot,ord) where lot->>'id'=x;
 staged:=(l->>'stage')::int;
 if op='land' and i<=1 and (s->'fields'='[]' or i=1 and s->>'rented'='false' and s#>>'{fields,0,rows}'='0' and not (s#>'{fields,0}')?'start') then
  pay:=-i*1500;s:=s||jsonb_build_object('rented',i=1,'fields','[{"rows":0}]'::jsonb);
 elsif op='divide' and s->>'rented'='true' and jsonb_array_length(s->'fields')=1 then
  s:=jsonb_set(s,'{fields}',(s->'fields')||'[{"rows":0}]'::jsonb);
 elsif op='hire' and m is null and (f is not null or v=2 and i=0) and v<=2 then
  m:=jsonb_build_object('type',v,'field',i,'lane',1,'fuel',3,'at',ms);pay:=-300;
 elsif op='fuel' and m->>'fuel'='0' then m:=jsonb_set(m,'{fuel}','3');pay:=-150;
 elsif op='release' and m is not null then pay:=-100-50*(3-(m->>'fuel')::int);m:=null;
 elsif op='row' and f is not null and v<3 and ((f->>'rows')::int & (1<<v))=0 and m->>'field'=x
  and (m->>'fuel')::int>0 and ((not f?'start' and m->>'type'='0') or ((f->>'due')::bigint<=ms and m->>'type'='1')) then
  m:=jsonb_set(m,'{fuel}',to_jsonb((m->>'fuel')::int-1));
  m:=jsonb_set(m,'{lane}',to_jsonb(v));
  mask:=(f->>'rows')::int | (1<<v);f:=jsonb_set(f,'{rows}',to_jsonb(mask));
  if mask=7 and f?'start' then
   age:=least(3,(ms-(f->>'start')::bigint)/20000);
   moisture:=(f->>'water')::int+age*case when f->>'rain'='true' then 14 else -12 end;
   kg:=12+case when f->>'seasonal'='true' then 3 else 0 end-case when age>=1 and not f?'treated' then 3 else 0 end-case when moisture between 30 and 80 then 0 else 3 end;
   product:=(f->>'seed')::int;f:='{"rows":0}';s:=s||jsonb_build_object('harvest',ms);
  end if;
  s:=jsonb_set(s,array['fields',x],f);
 elsif op='sow' and not f?'start' and f->>'rows'='7' and v<6 then
  seed:=v%3;pay:=-(array[800,1200,600])[seed+1];
  f:=f||jsonb_build_object('seed',seed,'seasonal',case seed when 0 then season in (0,1) when 1 then season in (1,2) else season in (0,2,3) end,
   'start',ms,'due',ms+(array[60000,90000,45000])[seed+1],'water',50,'rain',v>=3,'rows',0);
  s:=jsonb_set(s,array['fields',x],f);
 elsif op='care' and ms<(f->>'due')::bigint then
  if v=3 and not f?'treated' then f:=f||'{"treated":true}'::jsonb;pay:=-100;
  elsif v=2 and f->>'rain'='false' then f:=f||'{"rain":true}'::jsonb;
  elsif v<=1 then f:=jsonb_set(f,'{water}',to_jsonb(greatest(0,least(100,(f->>'water')::int+25-50*v))));pay:=-50;
  else raise exception 'Invalid village care'; end if;
  s:=jsonb_set(s,array['fields',x],f);
 elsif op='open' and i<=2 and pen is null then
  pay:=-1000;s:=jsonb_set(s,array['pens',x],jsonb_build_object('due',ms+(i+1)*30000));
 elsif op='feed' and not pen?'fed' then pay:=-200;s:=jsonb_set(s,array['pens',x,'fed'],'true');
 elsif op='clean' and not pen?'clean' then s:=jsonb_set(s,array['pens',x,'clean'],'true');
 elsif op='gather' and pen?'fed' and pen?'clean' and ms>=(pen->>'due')::bigint then
  product:=i+3;kg:=4+i;s:=jsonb_set(s,array['pens',x],jsonb_build_object('due',ms+(i+1)*30000));
 elsif op='discard' and ms>=(l->>'expires')::bigint then remove_lot:=true;
 elsif ms<(l->>'expires')::bigint and op in ('sort','weigh','pack','cold','order','sell','ship','stock') then
  if op='sort' and staged=0 then l:=l||jsonb_build_object('quality',(l->>'kg')::int>=12 or (l->>'type')::int>=3,'stage',1);
  elsif op='weigh' and staged=1 then l:=l||'{"stage":2}'::jsonb;
  elsif op='pack' and staged=2 then l:=l||'{"stage":3}'::jsonb;pay:=-100;
  elsif staged<>3 then raise exception 'Unpacked lot';
  elsif op='cold' and not l?'cold' then pay:=-200;l:=l||jsonb_build_object('cold',true,'expires',(l->>'expires')::bigint+240000);
  elsif op='order' and not l?'order' and v<=2 then l:=l||jsonb_build_object('order',v,'ready',ms+15000);
  elsif op='stock' and not l?'order' and l->>'type' in ('1','3','5') then
   slot:=(((l->>'type')::int-1)/2)::text;bins:=coalesce(life#>'{work,stock}','{}');
   bins:=jsonb_set(bins,array[slot],to_jsonb(coalesce((bins->>slot)::int,0)+1));
   life:=life||jsonb_build_object('work',coalesce(life->'work','{}')||jsonb_build_object('stock',bins));remove_lot:=true;
  else
   if op='ship' and (l->>'ready')::bigint<=ms and v in (0,2) and m->>'type'='2' and (m->>'fuel')::int>0 then
    m:=jsonb_set(m,'{fuel}',to_jsonb((m->>'fuel')::int-1));
   elsif op<>'sell' or l?'order' then raise exception 'Invalid village delivery'; end if;
   price:=(array[300,400,350,450,500,550])[(l->>'type')::int+1]+50*(coalesce((l->>'order')::int,-1)+1);
   mine:=(l->>'kg')::int*price*(case when l->>'quality'='true' then 10 else 8 end)/10;
   others:=case when l?'order' then 12*price else 0 end;
   freight:=case when op='ship' and v=2 then 300 else 0 end;pay:=mine-freight;
   s:=s||jsonb_build_object('receipt',jsonb_build_object('own',mine,'neighbors',others,'total',mine+others,'id',i,'kg',l->'kg','net',pay,'at',ms));remove_lot:=true;
  end if;
  if not remove_lot then s:=jsonb_set(s,array['lots',idx::text],l); end if;
 elsif op='book' and i<=3 and v between 1 and (array[2,4,6,5])[i+1] and t is null then
  if i=1 and coalesce((s->>'harvest')::bigint,0)<=ms-30000 and not exists(select from jsonb_array_elements(s->'fields') a where abs((a->>'due')::bigint-ms-20000)<=30000) then raise exception 'No harvest'; end if;
  s:=s||jsonb_build_object('visit',jsonb_build_object('type',i,'count',v,'due',ms+20000));
 elsif op='join' and ms<(t->>'due')::bigint and (t->>'count')::int<(array[2,4,6,5])[(t->>'type')::int+1] then
  s:=jsonb_set(s,'{visit,count}',to_jsonb((t->>'count')::int+1));
 elsif op='cancel' and t is not null then s:=s-'visit';
 elsif op='host' and ms>=(t->>'due')::bigint and v=0 then
  pay:=(t->>'count')::int*(array[500,300,250,200])[(t->>'type')::int+1];s:=s-'visit';
 else raise exception 'Invalid village action'; end if;
 if product is not null then
  if jsonb_array_length(s->'lots')>=8 then raise exception 'Storage full'; end if;
  s:=s||jsonb_build_object('serial',(s->>'serial')::int+1,'lots',(s->'lots')||jsonb_build_array(jsonb_build_object(
   'id',(s->>'serial')::int+1,'type',product,'kg',kg,'stage',0,'expires',ms+120000)));
 end if;
 if remove_lot then s:=jsonb_set(s,'{lots}',(s->'lots')-idx); end if;
 s:=s-'machine';
 if m is not null then s:=s||jsonb_build_object('machine',m); end if;
 s:=s||jsonb_build_object('cost',(s->>'cost')::bigint+freight-least(pay,0),'income',(s->>'income')::bigint+freight+greatest(pay,0));
 return jsonb_build_object('life',life||jsonb_build_object('village',s),'delta',pay);
end $$;
revoke all on function public.vdo_village_step from public,anon,authenticated;
do $migration$
declare src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('public.vdo_village_step' in src)>0 then return;end if;
 if position('Invalid property action' in src)=0 or position(marker in src)=0 then raise exception 'Expected 0116';end if;
 execute replace(src,marker,$sql$
 elsif p_action='village' then
 declare result78 jsonb;
 begin
  if p_id is null or p.active is not null then raise exception 'Invalid village action';end if;
  result78:=public.vdo_village_step(coalesce(p.driver_life,'{}'),k,floor(extract(epoch from clock_timestamp())*1000)::bigint);
  delta:=(result78->>'delta')::int;
  if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
  p.driver_life:=result78->'life';
 end;
 $sql$||marker);
end $migration$;
select '202612230117_village' as file,strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'public.vdo_village_step')>0 as found;

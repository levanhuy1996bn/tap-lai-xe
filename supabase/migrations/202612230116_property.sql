-- 77. A single locked profile owns its simulation, including NPC escrow.
create or replace function public.vdo_plan_valid(g text) returns boolean language sql immutable set search_path='' as $$
 with recursive walk(i) as (
 select strpos(g,'D') union
 select j from walk w cross join lateral unnest(array[w.i-5,w.i+5,w.i-1,w.i+1]) j
 where j between 1 and 25 and abs((j-1)%5-(w.i-1)%5)<=1
 and substr(g,w.i,1) in ('.','D','S') and substr(g,j,1)<>'W')
 select g ~ '^[.WDSGEPF]{25}$' and g like '%F%' and g like '%W%'
 and not exists(select from unnest(array['D','G','E','P']) s where length(replace(g,s,''))<>24)
 and length(replace(g,'S',''))>=24 and strpos(g,'D')=23 and substr(g,strpos(g,'D')-5,1)='.'
 and not exists(select from generate_series(strpos(g,'G')+5,25,5) n where substr(g,n,1)<>'.')
 and (select count(*) from walk)=length(replace(g,'W',''))
$$;
revoke all on function public.vdo_plan_valid from public,anon,authenticated;

do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid property action' in src)>0 then return; end if;
 if position('public.vdo_household_step' in src)=0 or position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 0115'; end if;
 src:=replace(src,guard,$g$
 if p_action in ('plot','house','sellhome','build') and
 (p.estate->'properties'->split_part(k,':',1) ?| array['deal','job','stay'] or
 exists(select from jsonb_array_elements(p.estate->'transfers'->split_part(k,':',1)->'units') t
 where (t->>'due')::bigint>extract(epoch from clock_timestamp())*1000)) then raise exception 'Property reserved'; end if;
 $g$||guard);
 src:=replace(src,'p.homes:=array_remove(p.homes,k);','p.homes:=array_remove(p.homes,k); p.estate:=p.estate #- array[''properties'',k];');
 execute replace(src,marker,$sql$
 elsif p_action='property' then
 declare
  lot77 text:=split_part(k,':',1); op77 text:=split_part(k,':',2);
  a77 text:=split_part(k,':',3); b77 text:=split_part(k,':',4);
  c77 text:=split_part(k,':',5); d77 text:=split_part(k,':',6);
  ms77 bigint:=floor(extract(epoch from clock_timestamp())*1000);
  scale77 int:=case when starter then 100 else 1 end;
  e77 jsonb:=coalesce(p.estate,'{}'); r77 jsonb:=coalesce(e77->'properties'->lot77,'{}');
  deal77 jsonb:=r77->'deal'; job77 jsonb:=r77->'job'; grid77 text:=r77#>>'{plan,grid}';
  units77 jsonb:=coalesce(r77->'units','[null,null]'); item77 jsonb;
  own77 boolean:=lot77=any(p.homes); land77 boolean:=coalesce(e77->'plots'->>lot77='land',false);
  free77 boolean:=e77->'leases'->lot77 is null or coalesce(e77->'leases'->lot77->>'managed'='true',false);
  away77 boolean:=p.home is distinct from lot77 and not exists(select from jsonb_each_text(e77->'yard') y where y.value like lot77||':%');
  val77 int; mat77 int; idx77 int; due77 bigint; sale77 boolean:=false;
 begin
  delta:=0;
  if p_id is null or p.active is not null or lot77 not in ('creek','grove','tile','garden') or array_length(string_to_array(k,':'),1)>6
   or exists(select from jsonb_array_elements(e77->'transfers'->lot77->'units') t where (t->>'due')::bigint>ms77)
   then raise exception 'Invalid property action'; end if;
  if op77='rent' and lot77='garden' and not own77 and deal77 is null and r77?'viewed' and not r77?'stay' then
   delta:=-3000; r77:=r77||jsonb_build_object('stay',jsonb_build_object('key',p_id,'deposit',1000,'due',ms77+60000));
  elsif op77='extend' and ms77>=(r77#>>'{stay,due}')::bigint-15000 then
   delta:=-2000;r77:=jsonb_set(r77,'{stay,due}',to_jsonb(greatest(ms77,(r77#>>'{stay,due}')::bigint)+60000));
  elsif op77='return' and r77?'stay' then delta:=1000;r77:=r77-'stay';
  elsif op77='move' and own77 and e77->'leases'->lot77 is null and deal77 is null and not coalesce(p.driver_life?'parking',false) then p.home:=lot77;
  elsif op77='view' and a77 in ('0','1') then r77:=r77||jsonb_build_object('view',ms77+case when a77='1' then 60000 else 5000 end);
  elsif op77='tour' and ms77>=(r77->>'view')::bigint then r77:=(r77-'view')||jsonb_build_object('viewed',ms77);
  elsif op77='mandate' and not r77?'stay' and deal77 is null and free77 and not land77 and (not own77 or away77) then
   r77:=r77||jsonb_build_object('deal',jsonb_build_object('id',p_id,'owner',own77,'start',ms77,'step',0));
  elsif op77='withdraw' and deal77 is not null then r77:=r77-'deal';
  elsif op77='show' and deal77->>'step'='0' then r77:=jsonb_set(r77,'{deal,step}','1');
  elsif op77='offer' and deal77->>'step'='1' and a77 in ('0','1') then
   val77:=case lot77 when 'tile' then case when starter then 5000000 else 85000 end when 'garden' then case when starter then 45000000 else 240000 end
    else ((case lot77 when 'creek' then 160000 else 250000 end)+case when own77 then case e77->'plots'->>lot77 when 'modern' then 240000 when 'duplex' then 350000 when 'apartment' then 420000 end else 0 end)*scale77 end;
   if val77 is null then raise exception 'Unknown design'; end if;
   r77:=jsonb_set(r77,'{deal}',deal77||jsonb_build_object('step',2,'price',floor((val77*7/10)::numeric*(case a77 when '1' then .95 else 1 end))));
  elsif op77='hold' and deal77->>'step'='2' and a77 in ('0','1') and coalesce((deal77->>'until')::bigint,0)<=ms77 then
   r77:=jsonb_set(r77,'{deal}',deal77||jsonb_build_object('buyer',a77::int,'deposit',(deal77->>'price')::int/10,'until',ms77+60000));
  elsif op77='transfer' and (deal77->>'until')::bigint>ms77 and (deal77->>'start')::bigint+10000<=ms77 and (deal77->>'owner')::boolean=own77 and free77 then
   if own77 and away77 then
    sale77:=true;delta:=(deal77->>'price')::int;
    select coalesce(sum((t->>'deposit')::int),0) into val77 from jsonb_array_elements(units77) t where t?'tenant';
    e77:=e77||jsonb_build_object('transfers',coalesce(e77->'transfers','{}')||jsonb_build_object(lot77,deal77||jsonb_build_object(
     'at',ms77,'model',e77->'plots'->lot77,'plan',r77->'plan','units',units77,'escrow',val77,'rooms',coalesce(e77->'rooms'->lot77,'{}'),
     'profit',coalesce((r77->>'rent')::int,0)-coalesce((r77->>'repairs')::int,0)-coalesce((r77->>'utilities')::int,0))));
    p.homes:=array_remove(p.homes,lot77);
    e77:=e77 #- array['plots',lot77] #- array['rooms',lot77] #- array['capacity',lot77] #- array['themes',lot77] #- array['leases',lot77] #- array['properties',lot77];
    update public.vdo_links l set visits=l.visits-h.code from public.vdo_handles h where h.owner=u and u in (l.a,l.b) and l.visits->>h.code=lot77;
   elsif not own77 and not land77 then
    delta:=2500;r77:=(r77-'deal')||jsonb_build_object('commission',jsonb_build_object('at',ms77,'buyer',deal77->'buyer','amount',delta));
   else raise exception 'Invalid property action'; end if;
  elsif land77 and not own77 and deal77 is null then
   if op77='save' and job77 is null and a77~'^[.WDSGEPF]{25}$' and b77 in ('0','1') then
    r77:=r77||jsonb_build_object('plan',jsonb_build_object('grid',a77,'roof',b77::int));
   elsif op77='hire' and job77 is null and public.vdo_plan_valid(grid77) then
    val77:=(case when grid77 like '%S%' then 302000 else 192000 end-2000*p.construction)*scale77;
    mat77:=(12000+(25-length(replace(grid77,'W','')))*1000+(r77#>>'{plan,roof}')::int*4000)*scale77;
    delta:=-val77;job77:=jsonb_build_object('stage',0,'stock',0,'paused',false,'paid',val77,'crew',val77,'materials',mat77,
     'model',case when grid77 like '%S%' then 'duplex' else 'modern' end,'total',val77+4*mat77);
   elsif job77 is null then raise exception 'Invalid property action';
   elsif op77='pause' then job77:=jsonb_set(job77,'{paused}',to_jsonb(not (job77->>'paused')::boolean));
   elsif (job77->>'paused')::boolean then raise exception 'Paused';
   elsif op77='order' and (job77->>'stock')::int+(job77->>'stage')::int<4 then
    delta:=-(job77->>'materials')::int;
    job77:=job77||jsonb_build_object('stock',(job77->>'stock')::int+1,'ready',ms77+3000,'paid',(job77->>'paid')::int-delta);
   elsif op77='accept' and (job77->>'stock')::int>0 and (job77->>'ready')::bigint<=ms77 then
    job77:=job77||jsonb_build_object('stock',(job77->>'stock')::int-1,'ready',ms77+3000,'stage',(job77->>'stage')::int+1);
   elsif op77='finish' and job77->>'stage'='4' and public.vdo_plan_valid(grid77) then
    e77:=jsonb_set(e77,array['plots',lot77],job77->'model');p.homes:=array_append(p.homes,lot77);
    r77:=(r77-'job')||jsonb_build_object('cost',job77->'paid','finished',ms77);job77:=null;
   else raise exception 'Invalid property action'; end if;
   if job77 is not null then r77:=r77||jsonb_build_object('job',job77); end if;
  elsif own77 and deal77 is null and away77 and free77 and a77 in ('0','1') then
   idx77:=a77::int;item77:=nullif(units77->idx77,'null'::jsonb);due77:=(item77->>'due')::bigint;
   if op77='split' and units77='[null,null]'::jsonb then r77:=r77||jsonb_build_object('split',idx77);
   elsif idx77>coalesce((r77->>'split')::int,0) then raise exception 'Invalid room';
   elsif op77='list' and item77 is null and b77~'^[1-5]$' and c77 in ('1','2') and d77 in ('0','1') then
    val77:=b77::int*1000*scale77;
    item77:=jsonb_build_object('price',val77,'deposit',val77,'term',c77::int,'service',d77='1');
   elsif op77='unlist' and item77 is not null and due77 is null then item77:=null;
   elsif op77='inspect' and item77 is not null and due77 is null then item77:=item77||'{"seen":true}'::jsonb;
   elsif op77='sign' and item77?'seen' and due77 is null then
    item77:=item77||jsonb_build_object('tenant',idx77,'key',p_id,'due',ms77+(item77->>'term')::int*60000,'items',jsonb_build_array('Va li','Máy tính'),'meter',0);
    delta:=(item77->>'price')::int*(item77->>'term')::int;
   elsif due77 is null then raise exception 'No tenant';
   elsif op77='renew' and item77->>'meter'='0' and ms77 between due77-15000 and due77+60000 then
    item77:=item77||jsonb_build_object('due',greatest(ms77,due77)+(item77->>'term')::int*60000);
    delta:=(item77->>'price')::int*(item77->>'term')::int;
   elsif op77='manage' and not item77?'manager' then item77:=item77||jsonb_build_object('manager',p_id);
   elsif not item77?'manager' then raise exception 'No manager';
   elsif op77='report' and not item77?'issue' then item77:=item77||'{"issue":"open"}'::jsonb;
   elsif op77='repair' and item77->>'issue'='open' then
    delta:=-200*scale77;item77:=item77||'{"issue":"fixed"}'::jsonb;
    r77:=r77||jsonb_build_object('repairs',coalesce((r77->>'repairs')::bigint,0)-delta);
   elsif item77->>'issue'='open' or ms77<due77 then raise exception 'Room not ready';
   elsif op77='meter' and item77->>'meter'='0' and b77=(12+idx77)::text then
    item77:=item77||jsonb_build_object('meter',b77::int);
    delta:=case when item77->>'service'='true' then -100*scale77 else 0 end;
    r77:=r77||jsonb_build_object('utilities',coalesce((r77->>'utilities')::bigint,0)-delta);
   elsif op77='out' and item77->>'meter'<>'0' then
    r77:=r77||jsonb_build_object('checkout',jsonb_build_object('tenant',idx77,'refund',item77->'deposit','returned',item77->'items','at',ms77));item77:=null;
   else raise exception 'Invalid property action'; end if;
   if delta>0 then r77:=r77||jsonb_build_object('rent',coalesce((r77->>'rent')::bigint,0)+delta); end if;
   units77:=jsonb_set(units77,array[a77],coalesce(item77,'null'::jsonb));r77:=r77||jsonb_build_object('units',units77);
   if units77='[null,null]'::jsonb then e77:=e77 #- array['leases',lot77];
   else e77:=e77||jsonb_build_object('leases',coalesce(e77->'leases','{}')||jsonb_build_object(lot77,'{"managed":true,"amount":0,"due":8640000000000000}'::jsonb)); end if;
  else raise exception 'Invalid property action'; end if;
  if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
  if not sale77 then e77:=e77||jsonb_build_object('properties',coalesce(e77->'properties','{}')||jsonb_build_object(lot77,r77)); end if;
  p.estate:=e77;
 end;
 $sql$||marker);
end $migration$;
select '202612230116_property' as file,strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid property action')>0 as found;

-- Đồng Nam pilot. Credits and rice are isolated from the career wallet.
create table if not exists public.w82_firms(
 id uuid primary key default gen_random_uuid(), invite uuid not null default gen_random_uuid() unique,
 cash bigint not null default 0 check(cash>=0), stock bigint not null default 0 check(stock>=0));
create table if not exists public.w82_members(
 uid uuid primary key references auth.users(id), tag uuid unique not null default gen_random_uuid(),
 firm uuid references public.w82_firms, grade int not null default 0 check(grade between 0 and 3),
 zone int not null default 0 check(zone between 0 and 2), cash bigint not null default 10000 check(cash>=0),
 stock bigint not null default 10 check(stock>=0), blocked uuid[] not null default '{}');
create unique index if not exists w82_chief on public.w82_members(firm) where grade=3;
create table if not exists public.w82_orders(
 id bigint generated always as identity primary key, firm uuid not null references public.w82_firms,
 author uuid not null, zone int not null, kind text not null, qty int not null, price int not null,
 stage text not null default 'open', buyer uuid, until_at bigint, maker uuid, courier uuid,
 frozen boolean not null default false, created bigint not null);
create index if not exists w82_open on public.w82_orders(stage,id);
create table if not exists public.w82_log(
 actor uuid not null, nonce uuid not null, op text not null, payload jsonb not null, stamp bigint not null,
 lot bigint, firm uuid, money bigint not null, units bigint not null, primary key(actor,nonce));
create index if not exists w82_recent on public.w82_log(actor,stamp desc);
create table if not exists public.w82_clock(
 singleton boolean primary key default true check(singleton),
 tick bigint not null, supply bigint not null default 40 check(supply>=0), issued bigint not null default 40,
 rate int not null default 2 check(rate between 0 and 6));
insert into public.w82_clock(tick) values(floor(extract(epoch from clock_timestamp())/60)) on conflict do nothing;
create table if not exists public.w82_cases(
 id bigint generated always as identity primary key, actor uuid not null, lot bigint not null references public.w82_orders,
 issue text not null, decision text, unique(actor,lot));
do $$
declare tab text;
begin
 foreach tab in array array['w82_firms','w82_members','w82_orders','w82_log','w82_clock','w82_cases'] loop
  execute format('alter table public.%I enable row level security',tab);
  execute format('revoke all on public.%I from public,anon,authenticated',tab);
 end loop;
end $$;

-- Only the database operator can freeze a disputed lot or change the NPC rate.
create or replace function public.w82_control(cmd text, num bigint, note text default null)
returns void language plpgsql set search_path=pg_catalog,public as $$
begin
 perform pg_advisory_xact_lock(82001);
 if cmd='rate' and num between 0 and 6 then update public.w82_clock set rate=num;return;end if;
 if cmd='freeze' and exists(select from public.w82_cases where lot=num and decision is null) then
  update public.w82_orders set frozen=true where id=num;
 elsif cmd='resolve' and length(trim(note)) between 1 and 200 then
  update public.w82_cases set decision=note where lot=num and decision is null;
  if not found then raise exception 'No dispute';end if;
  update public.w82_orders set frozen=false where id=num;
 else raise exception 'Invalid decision';end if;
end $$;
revoke all on function public.w82_control(text,bigint,text) from public,anon,authenticated;

create or replace function public.vdo_world(p_op text default 'read',p_data jsonb default '{}',p_nonce uuid default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare
 me uuid:=auth.uid(); a public.w82_members; b public.w82_members; f public.w82_firms;
 o public.w82_orders; c public.w82_clock; prev public.w82_log;
 ms bigint; minute82 bigint; added int; fee int; units82 int:=0; money82 int:=0;
 q int:=(p_data->>'qty')::int; v int:=(p_data->>'price')::int; k bigint:=(p_data->>'lot')::bigint;
 target uuid:=(p_data->>'target')::uuid; team uuid; replay boolean:=false;
begin
 if me is null or p_op is null or p_data is null or jsonb_typeof(p_data)<>'object' or length(p_data::text)>512 then raise exception 'Invalid request';end if;
 -- Serialize the small pilot only, never travel or career RPCs.
 perform pg_advisory_xact_lock(82001);
 ms:=floor(extract(epoch from clock_timestamp())*1000);
 select * into c from public.w82_clock;
 minute82:=greatest(c.tick,ms/60000);
 if minute82>c.tick then
  added:=least(12,minute82-c.tick)*c.rate;
  added:=least(added,greatest(0,60-c.supply));
  update public.w82_clock set supply=supply+added,issued=issued+added,tick=minute82 returning * into c;
 end if;
 update public.w82_orders set stage='open',buyer=null,until_at=null where stage='held' and until_at<=ms and not frozen;
 insert into public.w82_members(uid) values(me) on conflict do nothing;
 select * into a from public.w82_members where uid=me;
 team:=a.firm;
 if p_op<>'read' then
  if p_nonce is null then raise exception 'Missing nonce';end if;
  select * into prev from public.w82_log where actor=a.tag and nonce=p_nonce;
  if found then
   if prev.op<>p_op or prev.payload<>p_data then raise exception 'Nonce reused';end if;
   replay:=true;
  end if;
 end if;
 if not replay and p_op<>'read' then
  if target is not null then
   select * into b from public.w82_members where tag=target and uid<>me;
   if not found then raise exception 'Unknown player';end if;
  end if;
  if k is not null then
   select * into o from public.w82_orders where id=k;
   if not found then raise exception 'Missing lot';end if;
   if o.frozen and p_op<>'report' then raise exception 'Frozen lot';end if;
   team:=o.firm;
  end if;
  if p_op='zone' and q between 0 and 2 then
   update public.w82_members set zone=q where uid=me;
  elsif p_op='create' and a.firm is null then
   insert into public.w82_firms default values returning id into team;
   update public.w82_members set firm=team,grade=3 where uid=me;
  elsif p_op='join' and a.firm is null then
   select id into team from public.w82_firms where invite=(p_data->>'code')::uuid;
   if team is null or (select count(*) from public.w82_members where firm=team)>=12 then raise exception 'Invalid invitation';end if;
   update public.w82_members set firm=team,grade=1 where uid=me;
  elsif p_op='rotate' and a.grade=3 then
   update public.w82_firms set invite=gen_random_uuid() where id=a.firm;
  elsif p_op='role' and a.grade=3 and b.firm=a.firm and q in(1,2,3) then
   if q=3 then update public.w82_members set grade=2 where uid=me;end if;
   update public.w82_members set grade=q where tag=target;
  elsif p_op='leave' and a.firm is not null then
   if a.grade=3 then
    select * into b from public.w82_members where firm=a.firm and uid<>me order by grade desc,tag limit 1;
    if not found then
     if exists(select from public.w82_orders where firm=a.firm and stage in ('open','held','made')) or
       exists(select from public.w82_firms where id=a.firm and (cash>0 or stock>0)) then raise exception 'Settle firm first';end if;
     update public.w82_firms set invite=gen_random_uuid() where id=a.firm;
    end if;
   end if;
   update public.w82_members set grade=0,firm=null where uid=me;
   if a.grade=3 and b.uid is not null then update public.w82_members set grade=3 where uid=b.uid;end if;
  elsif p_op in ('fund','store','withdraw','collect') and a.firm is not null and q between 1 and 100000 and
    (p_op in ('fund','store') or a.grade=3) then
   fee:=case p_op when 'fund' then q when 'withdraw' then -q else 0 end;
   added:=case p_op when 'store' then q when 'collect' then -q else 0 end;
   update public.w82_members set cash=cash-fee,stock=stock-added where uid=me;
   update public.w82_firms set cash=cash+fee,stock=stock+added where id=a.firm;
  elsif p_op in ('npcBuy','npcSell') and q between 1 and 20 and a.zone=0 and minute82%12<10 then
   units82:=case when p_op='npcBuy' then q else -q end;
   money82:=-units82*(case when units82>0 then 120 else 80 end);
   update public.w82_clock set supply=supply-units82 returning * into c;
   update public.w82_members set cash=cash+money82,stock=stock+units82 where uid=me;
  elsif p_op in ('sale','job') and a.grade>=2 and q between 1 and 100 and v between 10 and 100000 then
   if (select count(*) from public.w82_orders where stage in ('open','held','made'))>=100 then raise exception 'Pilot full';end if;
   if p_op='sale' then update public.w82_firms set stock=stock-q where id=a.firm;
   else update public.w82_firms set cash=cash-v where id=a.firm;end if;
   insert into public.w82_orders(firm,author,zone,kind,qty,price,created)
    values(a.firm,a.tag,a.zone,p_op,q,v,ms) returning id into k;
  elsif p_op='cancel' and a.grade>=2 and a.firm=o.firm and o.stage in ('open','made') then
   if o.kind='sale' then update public.w82_firms set stock=stock+o.qty where id=o.firm;
   else update public.w82_firms set cash=cash+o.price-(case when o.stage='made' then o.price*6/10 else 0 end),
    stock=stock+(case when o.stage='made' then o.qty else 0 end) where id=o.firm;end if;
   update public.w82_orders set stage='cancelled' where id=k;
  elsif p_op='hold' and o.kind='sale' and o.stage='open' and o.firm is distinct from a.firm and a.cash>=o.price
   and not (o.author=any(a.blocked)) and not exists(select from public.w82_members where tag=o.author and a.tag=any(blocked)) then
   if exists(select from public.w82_orders where stage='held' and buyer=a.tag and not frozen) then raise exception 'Already holding';end if;
   update public.w82_orders set stage='held',buyer=a.tag,until_at=ms+30000 where id=k;
  elsif p_op='release' and o.stage='held' and o.buyer=a.tag then
   update public.w82_orders set stage='open',buyer=null,until_at=null where id=k;
  elsif p_op='pay' and o.stage='held' and o.buyer=a.tag and o.firm is distinct from a.firm and
    not (o.author=any(a.blocked)) and not exists(select from public.w82_members where tag=o.author and a.tag=any(blocked)) then
   update public.w82_members set cash=cash-o.price,stock=stock+o.qty where uid=me;
   update public.w82_firms set cash=cash+o.price where id=o.firm;
   update public.w82_orders set stage='done',until_at=null where id=k;
   money82:=-o.price;units82:=o.qty;
  elsif p_op='make' and o.kind='job' and o.stage='open' and a.firm=o.firm and a.zone=o.zone then
   money82:=o.price*6/10;units82:=-o.qty;
   update public.w82_members set cash=cash+money82,stock=stock+units82 where uid=me;
   update public.w82_orders set stage='made',maker=a.tag where id=k;
  elsif p_op='deliver' and o.stage='made' and a.firm=o.firm and a.tag<>o.maker and a.zone=(o.zone+1)%3 then
   money82:=o.price-o.price*6/10;
   update public.w82_members set cash=cash+money82 where uid=me;
   update public.w82_firms set stock=stock+o.qty where id=o.firm;
   update public.w82_orders set stage='done',courier=a.tag where id=k;
  elsif p_op='block' and b.uid is not null then
   update public.w82_members set blocked=case when target=any(blocked) then array_remove(blocked,target) else array_append(blocked,target) end where uid=me;
  elsif p_op='report' and k is not null and p_data->>'issue' in ('fraud','abuse','delivery') then
   insert into public.w82_cases(actor,lot,issue) values(a.tag,k,p_data->>'issue');
  else raise exception 'Unavailable transaction';end if;
  if p_op in ('fund','withdraw') then money82:=-fee;end if;
  if p_op in ('store','collect') then units82:=-added;end if;
  insert into public.w82_log values(a.tag,p_nonce,p_op,p_data,ms,k,team,money82,units82);
  select * into a from public.w82_members where uid=me;
 end if;
 select * into f from public.w82_firms where id=a.firm;
 return jsonb_build_object('now',ms,'replay',replay,'me',to_jsonb(a)-'uid',
 'world',jsonb_build_object('minute',minute82,'supply',c.supply,'rate',c.rate,
  'issued',c.issued,'minted',(select count(*)*10000 from public.w82_members)+(select coalesce(sum(money),0) from public.w82_log where op='npcSell'),
  'sunk',(select -coalesce(sum(money),0) from public.w82_log where op='npcBuy'),
  'inventory',(select coalesce(sum(stock),0) from public.w82_members)+(select coalesce(sum(stock),0) from public.w82_firms)+
     (select coalesce(sum(qty),0) from public.w82_orders where kind='sale' and stage in ('open','held') or stage='made'),
  'average',(select round(avg(price::numeric/qty)) from public.w82_orders where kind='sale' and stage='done'),
  'peak',(select coalesce(max(total)*100/nullif(sum(total),0),0)::int from
    (select stock total from public.w82_members union all select stock+coalesce((select sum(qty) from public.w82_orders where firm=x.id and (kind='sale' and stage in ('open','held') or stage='made')),0) from public.w82_firms x) z)),
 'firm',case when f.id is not null then (to_jsonb(f)-'invite')||jsonb_build_object('invite',case when a.grade=3 then f.invite end,
 'members',(select jsonb_agg(jsonb_build_object('tag',tag,'grade',grade) order by grade desc,tag) from public.w82_members where firm=f.id)) end,
 'orders',(select coalesce(jsonb_agg(row_to_json(x)),'[]') from
  (select id,kind,zone,qty,price,stage,author,frozen,until_at,buyer=a.tag as held,maker=a.tag as produced,firm=a.firm as ours
   from public.w82_orders where (firm=a.firm or buyer=a.tag or maker=a.tag or courier=a.tag or
   (kind='sale' and stage in ('open','held') and not(author=any(a.blocked)) and not exists(select from public.w82_members where tag=author and a.tag=any(blocked))))
   order by (stage in ('open','held','made')) desc,(firm is not distinct from a.firm or buyer is not distinct from a.tag) desc,id desc limit 100) x),
 'history',(select coalesce(jsonb_agg(row_to_json(y)),'[]') from
  (select op,stamp,lot,money,units from public.w82_log where actor=a.tag order by stamp desc limit 25)y),
 'cases',(select coalesce(jsonb_agg(row_to_json(z)),'[]') from
  (select lot,issue,decision from public.w82_cases where actor=a.tag order by id desc limit 20)z));
end $$;
revoke all on function public.vdo_world(text,jsonb,uuid) from public,anon;
grant execute on function public.vdo_world(text,jsonb,uuid) to authenticated;

-- Keep the 72.2 seat/driver transition under the same room lock.
alter table public.vdo_travel_party add column if not exists bags int not null default 0 check(bags between 0 and 2);
do $patch$
declare s text:=pg_get_functiondef('public.vdo_travel(text,text,jsonb)'::regprocedure);
begin
 if position('m.bags' in s)>0 then return;end if;
 if position('select seat into mine' in s)=0 or position('insert into public.vdo_travel_party values' in s)=0 then raise exception 'Expected 0106';end if;
 s:=replace(s,'insert into public.vdo_travel_party values','insert into public.vdo_travel_party(owner,room,seat,nickname,seen) values');
 s:=replace(s,'select seat into mine',$body$
 if r.touched<stamp-3600000 then
  delete from public.vdo_travel_rooms where code=r.code;
  return null;
 end if;
 delete from public.vdo_travel_party where room=r.code and seen<stamp-90000;
 if found then
  r.revision:=r.revision+1;
  if not exists(select from public.vdo_travel_party where room=r.code) then
   delete from public.vdo_travel_rooms where code=r.code;
   return null;
  end if;
  update public.vdo_travel_rooms set revision=r.revision where code=r.code;
  if p_op in ('sync','restore','leave') and not exists(select from public.vdo_travel_party where owner=me and room=r.code) then return null;end if;
 end if;
 select seat into mine$body$);
 s:=replace(s,'update public.vdo_travel_party set seen=stamp',$body$
 if p_op in ('create','join') then
  update public.vdo_travel_party set bags=coalesce((p_data->>'bags')::int,0) where owner=me and room=r.code;
 end if;
 update public.vdo_travel_party set seen=stamp$body$);
 s:=replace(s,'''name'',m.nickname','''bags'',m.bags,''name'',m.nickname');
 execute s;
end $patch$;
select '202612230121_world' as file,to_regprocedure('public.vdo_world(text,jsonb,uuid)') is not null as found;

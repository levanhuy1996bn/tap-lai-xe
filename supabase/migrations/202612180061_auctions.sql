begin;
-- One public lot per ten-minute window. Only the leading bid holds funds.
create table if not exists vdo_private.auctions(
 round_id bigint primary key, model text not null, winner uuid not null references public.vdo_profiles(owner) on delete cascade,
 amount bigint not null check(amount>0), bids integer not null default 1, damage int not null, energy int not null,
 repair bigint not null, settled boolean not null default false
);
alter table vdo_private.auctions enable row level security;
revoke all on vdo_private.auctions from public,anon,authenticated;
create index if not exists auctions_pending on vdo_private.auctions(winner,round_id) where not settled;

create or replace function vdo_private.auction(op text,arg text,nonce uuid) returns jsonb
language plpgsql set search_path='' as $$
declare
 u uuid:=auth.uid(); p public.vdo_profiles%rowtype; former public.vdo_profiles%rowtype;
 lot vdo_private.auctions%rowtype;
 epoch_ms bigint; n bigint; model_id text; list_price bigint; gate int; damage int; energy int;
 opening bigint; step_size bigint; repair bigint; due bigint; delta bigint:=0; kit jsonb;
begin
 select * into strict p from public.vdo_profiles where owner=u;
 if op<>'auction_read' then
   if p.active is not null or p.changed_at>clock_timestamp()-interval '150 milliseconds' then raise exception 'Auction busy'; end if;
   perform pg_advisory_xact_lock(610052);
 end if;
 epoch_ms:=floor(extract(epoch from clock_timestamp())*1000);
 n:=epoch_ms/600000;
 select id,price,case when 'dat-city-bike'=any(p.owned) then xp else legacy end
 into strict model_id,list_price,gate from (values
   (0,'vf3',35000000,1400,50),(1,'minibus',80000000,2100,150),
   (2,'truck-c1',100000000,2400,200),(3,'tipper',135000000,2700,250),
   (4,'coach',170000000,3000,300),(5,'bmw-330i',250000000,3400,400)
 ) catalog(i,id,price,xp,legacy) where i=n%6;
 damage:=20+((n*17)%46)::int;
 energy:=15+((n*13)%56)::int;
 step_size:=list_price/100;
 opening:=step_size*(72-damage/6);
 repair:=step_size*(3+damage/10);
 select * into lot from vdo_private.auctions where round_id=n;
 due:=coalesce(lot.amount+step_size,opening);
 if op='auction_read' then
   return jsonb_build_object('round',n,'now',epoch_ms,'ends',(n+1)*600000,'model',model_id,
     'price',list_price,'xp',gate,'damage',damage,'energy',energy,'repair',repair,'step',step_size,
     'opening',opening,'next',due,'mine',coalesce(lot.winner=u,false),'bids',coalesce(lot.bids,0),
     'revision',p.revision,
     'pending',(select jsonb_build_object('round',round_id,'model',model,'amount',amount)
       from vdo_private.auctions where winner=u and not settled and round_id<n order by round_id limit 1),
     'history',coalesce((select jsonb_agg(to_jsonb(h) order by h.revision desc) from (
       select revision,action,kind,amount from public.vdo_ledger where owner=u and
       action in ('auction_bid','auction_refund','auction_claim','auction_fix','market_sale','market_buy','sell','buy','order')
       order by revision desc limit 15) h),'[]'::jsonb));
 elsif op='auction_bid' then
   if arg is distinct from n::text||':'||due::text or due>list_price or lot.winner=u or p.xp<gate
     or p.balance<due or model_id=any(p.owned) or exists(select from vdo_private.auctions where winner=u and not settled)
     then raise exception 'Invalid bid'; end if;
   if lot.winner is not null then
     select * into strict former from public.vdo_profiles where owner=lot.winner for update nowait;
     insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
       values(former.owner,former.revision+1,gen_random_uuid(),'auction_refund',model_id,lot.amount);
     update public.vdo_profiles set balance=balance+lot.amount,revision=revision+1,changed_at=clock_timestamp() where owner=former.owner;
   end if;
   insert into vdo_private.auctions as a(round_id,model,winner,amount,damage,energy,repair)
     values(n,model_id,u,due,damage,energy,repair)
     on conflict(round_id) do update set winner=u,amount=excluded.amount,bids=a.bids+1;
   delta:=-due;
 elsif op='auction_claim' then
   select * into strict lot from vdo_private.auctions where winner=u and not settled and round_id<n and round_id=arg::bigint for update;
   model_id:=lot.model;
   update vdo_private.auctions set settled=true where round_id=lot.round_id;
   if model_id=any(p.owned) then
     delta:=lot.amount;
   else
     p.owned:=array_append(p.owned,model_id);
     kit:=jsonb_build_object('damage',lot.damage,'energy',lot.energy,'auction',jsonb_build_object(
       'round',lot.round_id,'paid',lot.amount,'repair',lot.repair,'restored',false,'owners',0));
     p.garage:=p.garage||jsonb_build_object(model_id,kit);
     p.care:=p.care-model_id;
     p.paints:=p.paints-model_id;
   end if;
 elsif op='auction_fix' then
   model_id:=arg;
   kit:=p.garage->model_id;
   if (model_id=any(p.owned) and kit->'auction'->>'restored'='false') is not true
     or exists(select from jsonb_each(p.business) where value->'shift'->>'vehicle'=model_id)
     or exists(select from vdo_private.car_ads where seller=u and model=model_id)
     then raise exception 'Unavailable auction vehicle'; end if;
   delta:=-(kit->'auction'->>'repair')::bigint;
   if delta>=0 or p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
   p.garage:=p.garage||jsonb_build_object(model_id,jsonb_set(kit,'{auction,restored}','true')||'{"damage":0,"energy":100}'::jsonb);
   p.care:=p.care-model_id;
 else raise exception 'Invalid auction'; end if;
 insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount) values(u,p.revision+1,nonce,op,model_id,delta);
 update public.vdo_profiles set owned=p.owned,garage=p.garage,care=p.care,paints=p.paints,balance=p.balance+delta,
   revision=p.revision+1,changed_at=clock_timestamp() where owner=u;
 return vdo_private.vdo_career();
end $$;
revoke all on function vdo_private.auction(text,text,uuid) from public,anon,authenticated;

-- Count every transfer, including sales to friends, without exposing account IDs.
create or replace function vdo_private.auction_ownership() returns trigger
language plpgsql set search_path='' as $$
declare model_id text;
begin
 foreach model_id in array new.owned loop
   if not (model_id=any(old.owned)) and new.garage->model_id ? 'auction' then
     new.garage:=jsonb_set(new.garage,array[model_id,'auction','owners'],
       to_jsonb(coalesce((new.garage->model_id->'auction'->>'owners')::int,0)+1));
   end if;
 end loop;
 return new;
end $$;
revoke all on function vdo_private.auction_ownership() from public,anon,authenticated;
create or replace trigger auction_ownership before update of owned on public.vdo_profiles
 for each row when (old.owned is distinct from new.owned) execute function vdo_private.auction_ownership();

do $migration$
declare
 api text:=pg_get_functiondef('public.vdo_career'::regproc);
 garage text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);

begin
 if position('auctions 061' in api)>0 then return; end if;
 if position('carrier 060' in pg_get_functiondef('vdo_private.vdo_career'::regproc))=0
   or position('if p_action=''market_read'' then' in api)=0 or position('if p_action=''care'' then' in api)=0
   or position('delta:=price*3/5;' in garage)=0 then raise exception 'Apply through 060'; end if;
 api:=replace(api,'if p_action=''market_read'' then',$a$-- auctions 061
 if p_action='auction_read' then return vdo_private.auction(p_action,p_key,p_id); end if;
 if p_action='market_read' then$a$);
 api:=replace(api,'if p_action=''care'' then',$a$if p_action in ('auction_bid','auction_claim','auction_fix') then
   return vdo_private.auction(p_action,p_key,p_id);
 end if;
 if p_action='care' then$a$);
 garage:=replace(garage,'delta:=price*3/5;',$a$delta:=case when p.garage->k->'auction'->>'restored'='true'
   then price::bigint*76/100 else price*3/5 end;$a$);
 execute api;
 execute garage;

end $migration$;
commit;

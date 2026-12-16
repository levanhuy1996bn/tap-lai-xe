-- Apply after 033. Keep writes behind the existing authenticated, revision-checked RPC.
begin;
create table if not exists vdo_private.car_ads(
 id uuid primary key default gen_random_uuid(),
 seller uuid not null references public.vdo_profiles(owner) on delete cascade,
 model text not null, starter boolean not null, price bigint not null check(price>0),
 xp_gate integer not null, posted timestamptz not null default clock_timestamp(),
 unique(seller,model)
);
alter table vdo_private.car_ads enable row level security;
revoke all on vdo_private.car_ads from public,anon,authenticated;
create index if not exists car_ads_recent on vdo_private.car_ads(starter,posted desc);

-- A spare vehicle remains usable. Automatically withdraw its ad if committed elsewhere.
create or replace function vdo_private.withdraw_car() returns trigger
language plpgsql set search_path='' as $$
begin
 delete from vdo_private.car_ads a where a.seller=new.owner and
   (a.model=new.vehicle or not(a.model=any(new.owned))
    or exists(select from jsonb_each(new.business) where value->'shift'->>'vehicle'=a.model));
 return new;
end $$;
revoke all on function vdo_private.withdraw_car() from public,anon,authenticated;
create or replace trigger withdraw_car after update of vehicle,owned,business on public.vdo_profiles
 for each row when (old.vehicle is distinct from new.vehicle or old.owned is distinct from new.owned or old.business is distinct from new.business)
 execute function vdo_private.withdraw_car();

create or replace function vdo_private.car_market(op text,arg text,nonce uuid) returns jsonb
language plpgsql set search_path='' as $$
declare
 u uuid:=auth.uid(); buyer public.vdo_profiles%rowtype; vendor public.vdo_profiles%rowtype;
 ad vdo_private.car_ads%rowtype; modern boolean; car text; cost bigint; gate int; pct int;
begin
 select * into strict buyer from public.vdo_profiles where owner=u;
 modern:='dat-city-bike'=any(buyer.owned);
 if op='market_read' then
   return (select coalesce(jsonb_agg(to_jsonb(row_data)),'[]'::jsonb) from (
     select a.id,a.model,a.price,a.seller=u as mine,a.xp_gate as xp,
       a.posted<=now()-interval '7 days' as expired,
       coalesce((p.garage->a.model->>'damage')::float8,0) as damage,
       coalesce((p.garage->a.model->>'energy')::float8,100) as energy
     from vdo_private.car_ads a join public.vdo_profiles p on p.owner=a.seller
     where a.starter=modern and (a.seller=u or (p.active is null and a.posted>now()-interval '7 days'))
     order by (a.seller=u) desc,a.posted desc limit 100
   ) row_data);
 end if;
 if buyer.active is not null or buyer.changed_at>clock_timestamp()-interval '150 milliseconds' then
   raise exception 'Market busy'; end if;
 if op='market_post' and arg ~ '^[a-z0-9-]+:(6[5-9]|[78][0-9]|9[0-5])$' then
   car:=split_part(arg,':',1); pct:=split_part(arg,':',2)::int;
   select case when modern then standard else legacy end,case when modern then xp else old_xp end
    into cost,gate from (values
     ('manual',20000000,1100,null,null),('vf3',35000000,1400,140000,50),
     ('xforce',65000000,1900,null,null),('minibus',80000000,2100,315000,150),
     ('truck-c1',100000000,2400,380000,200),('tipper',135000000,2700,470000,250),
     ('coach',170000000,3000,580000,300),('bmw-330i',250000000,3400,670000,400)
    ) c(model,standard,xp,legacy,old_xp) where model=car;
   if cost is null or (car=any(buyer.owned) and car<>buyer.vehicle) is not true or
      exists(select from jsonb_each(buyer.business) where value->'shift'->>'vehicle'=car)
      then raise exception 'Not a spare car'; end if;
   delete from vdo_private.car_ads where seller=u and model=car and posted<=now()-interval '7 days';
   insert into vdo_private.car_ads(seller,model,starter,price,xp_gate) values(u,car,modern,cost*pct/100,gate);
   cost:=0;
 elsif op='market_cancel' then
   delete from vdo_private.car_ads where seller=u and id=arg::uuid returning model into strict car;
   cost:=0;
 elsif op='market_buy' then
   -- Buyer is locked by vdo_career. Never wait on an opposing purchase.
   select * into strict ad from vdo_private.car_ads where id=arg::uuid and seller<>u and starter=modern;
   select * into strict vendor from public.vdo_profiles where owner=ad.seller for update nowait;
   delete from vdo_private.car_ads where id=ad.id and posted>clock_timestamp()-interval '7 days' returning * into strict ad;
   car:=ad.model; cost:=ad.price;
   if vendor.active is not null or vendor.vehicle=car or not(car=any(vendor.owned))
     or exists(select from jsonb_each(vendor.business) where value->'shift'->>'vehicle'=car)
     or car=any(buyer.owned) or buyer.xp<ad.xp_gate or buyer.balance<cost then raise exception 'Trade unavailable'; end if;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
     values(vendor.owner,vendor.revision+1,ad.id,'market_sale',car,cost);
   update public.vdo_profiles set balance=balance+cost,revision=revision+1,changed_at=clock_timestamp(),
     owned=array_remove(owned,car),garage=garage-car,paints=paints-car,care=care-car,
     estate=estate #- array['yard',car] where owner=vendor.owner;
   buyer.owned:=array_append(buyer.owned,car);
   buyer.garage:=(buyer.garage-car)||jsonb_build_object(car,coalesce(vendor.garage->car,'{}'));
   buyer.care:=(buyer.care-car)||jsonb_build_object(car,coalesce(vendor.care->car,'{}'));
   buyer.paints:=buyer.paints-car;
   if vendor.paints ? car then buyer.paints:=buyer.paints||jsonb_build_object(car,vendor.paints->car); end if;
 else raise exception 'Invalid market request'; end if;
 insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
   values(u,buyer.revision+1,nonce,op,car,-cost);
 update public.vdo_profiles set owned=buyer.owned,garage=buyer.garage,care=buyer.care,paints=buyer.paints,
   balance=balance-cost,revision=revision+1,changed_at=clock_timestamp() where owner=u;
 return vdo_private.vdo_career();
end $$;
revoke all on function vdo_private.car_market(text,text,uuid) from public,anon,authenticated;

do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 api text:=pg_get_functiondef('public.vdo_career'::regproc);
 mark text:=$m$p.challenges:=jsonb_build_object('day',today,'week',monday,'daily',daily,'weekly',weekly);$m$;
begin
 if position('missions 034' in src)>0 and position('market_read' in api)>0 then return; end if;
 if position('property garages 033' in src)=0 or position(mark in src)=0 or
   position('if p_action=''read'' then' in api)=0 or position('if p_action=''care'' then' in api)=0
   then raise exception 'Expected SQL 033'; end if;
 src:=replace(src,mark,$missions$
         -- missions 034
         p.challenges:=jsonb_build_object('day',today,'week',monday,'daily',daily,'weekly',weekly,
           'month',left(today::text,7),'season',1+case when p.challenges->>'month'=left(today::text,7)
           then coalesce((p.challenges->>'season')::int,0) else 0 end);
         if daily=6 then delta:=delta+120000; extras:=extras||'{"daily6":120000}'::jsonb; end if;
         if weekly=24 then delta:=delta+500000; extras:=extras||'{"weekly24":500000}'::jsonb; end if;
         if (p.challenges->>'season')::int=40 then delta:=delta+1000000; extras:=extras||'{"season":1000000}'::jsonb; end if;
$missions$);
 api:=replace(api,$m$if p_action='read' then$m$,$m$if p_action='market_read' then return vdo_private.car_market(p_action,p_key,p_id); end if;
 if p_action='read' then$m$);
 api:=replace(api,$m$if p_action='care' then$m$,$m$if p_action in ('market_post','market_buy','market_cancel') then return vdo_private.car_market(p_action,p_key,p_id); end if;
 if p_action='care' then$m$);
 execute src;
 execute api;
end $migration$;
commit;

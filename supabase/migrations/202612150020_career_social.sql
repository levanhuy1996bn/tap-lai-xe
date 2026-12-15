-- Friend codes are public handles. No account IDs or email addresses in social responses.
create table public.vdo_handles(
 owner uuid primary key references public.vdo_profiles(owner) on delete cascade,
 code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))
);
create table public.vdo_links(
 a uuid references public.vdo_handles(owner) on delete cascade,
 b uuid references public.vdo_handles(owner) on delete cascade,
 sender uuid not null, accepted boolean not null default false,
 visits jsonb not null default '{}', offers jsonb not null default '{}',
 primary key(a,b), check(a<b and sender in (a,b))
);
create table public.vdo_notes(
 id uuid primary key, a uuid, b uuid, sender uuid not null, body text not null,
 sent timestamptz not null default clock_timestamp(),
 foreign key(a,b) references public.vdo_links(a,b) on delete cascade
);
create index vdo_notes_thread on public.vdo_notes(a,b,sent desc);
create table public.vdo_freight(
 trip uuid primary key, members uuid[] not null, paid timestamptz not null default clock_timestamp()
);
alter table public.vdo_handles enable row level security;
alter table public.vdo_links enable row level security;
alter table public.vdo_notes enable row level security;
alter table public.vdo_freight enable row level security;
revoke all on public.vdo_handles,public.vdo_links,public.vdo_notes,public.vdo_freight from public,anon,authenticated;

create function public.vdo_social(p_action text default 'read',p_peer text default null,
 p_value text default null,p_nonce uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 peer uuid;
 me text;
 other_code text:=upper(trim(p_peer));
 link public.vdo_links%rowtype;
 seller public.vdo_profiles%rowtype;
 buyer public.vdo_profiles%rowtype;
 offer jsonb;
 model text;
 starter boolean;
 price int;
 gate int;
 shared text;
 visit jsonb;
 notes jsonb;
begin
 if u is null then raise exception 'Authentication required'; end if;
 insert into public.vdo_profiles(owner) values(u) on conflict do nothing;
 insert into public.vdo_handles(owner) values(u) on conflict do nothing;
 select code into strict me from public.vdo_handles where owner=u;
 if p_peer is not null then
   select owner into strict peer from public.vdo_handles where code=other_code and owner<>u;
   if p_action='invite' then
     insert into public.vdo_links(a,b,sender) values(least(u,peer),greatest(u,peer),u) on conflict do nothing;
   end if;
   select * into link from public.vdo_links where a=least(u,peer) and b=greatest(u,peer) for update;
   if p_action='remove' then
     delete from public.vdo_links where a=link.a and b=link.b;
   elsif p_action='accept' and link.sender=peer and not link.accepted then
     update public.vdo_links set accepted=true where a=link.a and b=link.b;
   elsif p_action in ('invite','read') then null;
   elsif link.accepted is not true then raise exception 'Friends only';
   elsif p_action='message' and char_length(trim(p_value)) between 1 and 300 and p_nonce is not null then
     insert into public.vdo_notes(id,a,b,sender,body) values(p_nonce,link.a,link.b,u,trim(p_value))
       on conflict(id) do nothing;
   elsif p_action='share' then
     if p_value is not null and not exists(select 1 from public.vdo_profiles where owner=u and p_value=any(homes)
       and not(coalesce(estate->'leases','{}') ? p_value)) then raise exception 'Unavailable home'; end if;
     update public.vdo_links set visits=case when p_value is null then visits-me
       else visits||jsonb_build_object(me,p_value) end where a=link.a and b=link.b;
   elsif p_action='withdraw' then
     update public.vdo_links set offers=offers-me where a=link.a and b=link.b;
   elsif p_action in ('offer','purchase') then
     -- Stable row order for opposite-direction sales and concurrent settlements.
     perform 1 from public.vdo_profiles where owner in (u,peer) order by owner for update;
     select * into strict seller from public.vdo_profiles where owner=case when p_action='offer' then u else peer end;
     select * into strict buyer from public.vdo_profiles where owner=case when p_action='offer' then peer else u end;
     offer:=link.offers->other_code;
     model:=case when p_action='offer' then p_value else offer->>'model' end;
     starter:='dat-city-bike'=any(seller.owned);
     select cost*3/4,xp into strict price,gate from (values
       ('dat-road-bike',300000,100),('dat-ebike',1000000,200),('dat-underbone',3000000,400),
       ('dat-scooter',6000000,700),('manual',20000000,1100),
       ('vf3',case when starter then 35000000 else 140000 end,case when starter then 1400 else 0 end),
       ('xforce',65000000,1900),('truck-c1',case when starter then 100000000 else 380000 end,case when starter then 2400 else 200 end),
       ('bmw-330i',case when starter then 250000000 else 670000 end,case when starter then 3400 else 400 end)
     ) as models(name,cost,xp) where name=model;
     if starter<>('dat-city-bike'=any(buyer.owned)) or (not starter and model='xforce')
        or not(model=any(seller.owned)) or model=any(buyer.owned) or model=seller.vehicle
        or seller.active is not null or exists(select 1 from jsonb_each(seller.business) where value->'shift'->>'vehicle'=model)
       then raise exception 'Vehicle unavailable'; end if;
     if p_action='offer' then
       offer:=jsonb_build_object('id',gen_random_uuid(),'model',model,'price',price,'revision',seller.revision,
         'xp',gate,'damage',coalesce(seller.garage->model->'damage','0'::jsonb),'energy',coalesce(seller.garage->model->'energy','100'::jsonb));
       update public.vdo_links set offers=offers||jsonb_build_object(me,offer) where a=link.a and b=link.b;
     else
       if p_value is distinct from offer->>'id' or seller.revision<>(offer->>'revision')::bigint or
         buyer.active is not null or buyer.xp<gate or buyer.balance<price then raise exception 'Invalid purchase'; end if;
       update public.vdo_profiles set owned=array_remove(owned,model),garage=garage-model,paints=paints-model,
         estate=estate #- array['yard',model],balance=balance+price,revision=revision+1,changed_at=clock_timestamp() where owner=peer;
       update public.vdo_profiles set owned=array_append(owned,model),
         garage=garage||jsonb_build_object(model,coalesce(seller.garage->model,'{}'::jsonb)),
         paints=case when seller.paints ? model then paints||jsonb_build_object(model,seller.paints->model) else paints-model end,
         balance=balance-price,revision=revision+1,changed_at=clock_timestamp() where owner=u;
       insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount) values
         (peer,seller.revision+1,p_value::uuid,'trade',model,price),(u,buyer.revision+1,p_value::uuid,'trade',model,-price);
       update public.vdo_links set offers=offers-other_code where a=link.a and b=link.b;
     end if;
   else raise exception 'Invalid action'; end if;
   select * into link from public.vdo_links where a=least(u,peer) and b=greatest(u,peer);
   if link.accepted then
     select jsonb_agg(jsonb_build_object('id',n.id,'mine',n.sender=u,'body',n.body,'sent',n.sent) order by n.sent)
       into notes from (select * from public.vdo_notes where a=link.a and b=link.b order by sent desc limit 40)n;
     shared:=link.visits->>other_code;
     select jsonb_build_object('home',shared,'room',coalesce(estate->'rooms'->shared,'{"bed":0}'))
       into visit from public.vdo_profiles where owner=peer and shared=any(homes) and not(coalesce(estate->'leases','{}') ? shared);
   end if;
 elsif p_action is distinct from 'read' then raise exception 'Missing friend'; end if;
 return jsonb_build_object('code',me,'friends',coalesce((select jsonb_agg(jsonb_build_object(
    'code',h.code,'state',case when l.accepted then 'friend' when l.sender=u then 'sent' else 'received' end) order by h.code)
    from public.vdo_links l join public.vdo_handles h on h.owner=case when l.a=u then l.b else l.a end where u in(l.a,l.b)),'[]'),
   'notes',coalesce(notes,'[]'),'visit',visit,'shared',link.visits->>me,'selling',link.offers->me,'buying',link.offers->other_code,
   'peer',other_code,'profile',public.vdo_career());
end $$;
revoke all on function public.vdo_social from public,anon;
grant execute on function public.vdo_social to authenticated;

-- Only the authoritative room server may attest that a route was completed.
create function public.vdo_freight_pay(p_trip uuid,p_members uuid[])
returns int language plpgsql security definer set search_path='' as $$
declare
 share int;
 ids uuid[];
begin
 select array_agg(distinct id order by id) into ids from unnest(p_members) as t(id) where id is not null;
 if (cardinality(ids) between 2 and 12 and cardinality(ids)=cardinality(p_members)) is not true then
   raise exception 'Invalid crew';
 end if;
 share:=554400/cardinality(ids);
 insert into public.vdo_freight(trip,members) values(p_trip,ids) on conflict do nothing;
 if not found then
   if not exists(select 1 from public.vdo_freight where trip=p_trip and members=ids) then raise exception 'Crew mismatch'; end if;
   return share;
 end if;
 insert into public.vdo_profiles(owner) select unnest(ids) on conflict do nothing;
 perform 1 from public.vdo_profiles where owner=any(ids) order by owner for update;
 insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
   select owner,revision+1,p_trip,'freight','convoy',share from public.vdo_profiles where owner=any(ids);
 update public.vdo_profiles set balance=balance+share,revision=revision+1,changed_at=clock_timestamp() where owner=any(ids);
 return share;
end $$;
revoke all on function public.vdo_freight_pay from public,anon,authenticated;
grant execute on function public.vdo_freight_pay to service_role;

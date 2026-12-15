alter table public.vdo_profiles add column business jsonb not null default '{}';

-- Keep the existing transaction implementation private. All vehicle mutations
-- and settlements take the same profile row lock before checking availability.
alter function public.vdo_career rename to vdo_career_before_business;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;

create function public.vdo_career(p_action text default 'read',p_key text default null,
 p_id uuid default null,p_revision bigint default null,p_x float8 default null,
 p_z float8 default null,p_speed float8 default null,p_damage float8 default null,p_energy float8 default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 p public.vdo_profiles%rowtype;
 args text[]:=string_to_array(p_key,':');
 k text:=args[1];
 driver text:=args[2];
 vehicle_id text:=args[3];
 category text;
 mult int;
 price int;
 gate int;
 receipts int;
 spending int;
 wage int:=0;
 travel int:=0;
 delta int:=0;
 shop jsonb;
 shift_data jsonb;
 stamp bigint;
begin
 if u is null then raise exception 'Authentication required'; end if;
 if p_action in ('select','sell','driveout','yard') then
   select * into p from public.vdo_profiles where owner=u for update;
   vehicle_id:=case when p_action in ('driveout','yard') then args[2] else p_key end;
   if exists(select 1 from jsonb_each(p.business) where value->'shift'->>'vehicle'=vehicle_id)
     then raise exception 'Vehicle on shift'; end if;
 end if;
 if p_action is null or p_action not in ('invest','dispatch','settle') then
   return public.vdo_career_before_business(p_action,p_key,p_id,p_revision,p_x,p_z,p_speed,p_damage,p_energy);
 end if;
 select * into strict p from public.vdo_profiles where owner=u for update;
 if p_id is null or p_revision is distinct from p.revision or p.active is not null or
    p.changed_at>clock_timestamp()-interval '150 milliseconds' then raise exception 'Unavailable business'; end if;
 select cost,xp_gate,gross,expenses into strict price,gate,receipts,spending from (values
   ('cafe',300000,200,52000,32000),('shop',800000,400,145000,95000),
   ('garage',2500000,700,310000,160000),('fuel',6000000,1100,1150000,810000),
   ('delivery',4000000,900,470000,250000)
 ) as companies(name,cost,xp_gate,gross,expenses) where name=k;
 mult:=case when 'dat-city-bike'=any(p.owned) then 10 else 1 end;
 stamp:=floor(extract(epoch from clock_timestamp())*1000);
 shop:=p.business->k;
 shift_data:=nullif(shop->'shift','null'::jsonb);
 if p_action='invest' and cardinality(args)=1 and shop is null and p.xp>=gate and p.balance>=price*mult then
   delta:=-price*mult;
   shop:=jsonb_build_object('cost',-delta,'count',0,'gross',0,'expenses',0);
 elsif p_action='dispatch' and shop is not null and shift_data is null then
   if cardinality(args)=3 then
     if (driver in ('an','vy','son') and vehicle_id=any(p.owned) and vehicle_id<>p.vehicle
        and vehicle_id<>case when mult=10 then 'dat-city-bike' else 'xforce' end
        and coalesce((p.garage->vehicle_id->>'energy')::float8,100)>0
        and coalesce((p.garage->vehicle_id->>'damage')::float8,0)<100) is not true
        or exists(select 1 from jsonb_each(p.business) where value->'shift'->>'driver'=driver or value->'shift'->>'vehicle'=vehicle_id)
     then raise exception 'Unavailable team'; end if;
     category:=case when vehicle_id='truck-c1' then 'son' when vehicle_id like 'dat-%' then 'an' else 'vy' end;
     wage:=9000;
     travel:=case category when 'an' then 3000 when 'vy' then 11000 else 24000 end;
     receipts:=receipts+(case category when 'an' then 22000 when 'vy' then 42000 else 70000 end)
       +(case when category=driver then 5000 else 0 end);
   elsif cardinality(args)<>1 or k='delivery' then raise exception 'Team required'; end if;
   shift_data:=jsonb_build_object('id',p.revision+1,'due',stamp+14400000,'driver',driver,'vehicle',vehicle_id,
     'gross',receipts*mult,'expenses',spending*mult,'wage',wage*mult,'travel',travel*mult,
     'net',(receipts-spending-wage-travel)*mult);
   shop:=shop||jsonb_build_object('shift',shift_data);
 elsif p_action='settle' and cardinality(args)=2 and driver=shift_data->>'id' and stamp>=(shift_data->>'due')::bigint then
   delta:=(shift_data->>'net')::int;
   shop:=shop||jsonb_build_object('last',shift_data,'shift',null,'count',(shop->>'count')::int+1,
     'gross',(shop->>'gross')::bigint+(shift_data->>'gross')::int,
     'expenses',(shop->>'expenses')::bigint+(shift_data->>'expenses')::int+(shift_data->>'wage')::int+(shift_data->>'travel')::int);
 else raise exception 'Invalid business transition'; end if;
 insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
   values(u,p.revision+1,p_id,p_action,k,delta);
 update public.vdo_profiles set balance=p.balance+delta,revision=p.revision+1,changed_at=clock_timestamp(),
    business=p.business||jsonb_build_object(k,shop) where owner=u;
 return public.vdo_career_before_business();
end $$;
revoke all on function public.vdo_career from public,anon;
grant execute on function public.vdo_career to authenticated;

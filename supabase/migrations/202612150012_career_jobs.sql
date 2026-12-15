alter table public.vdo_profiles add column challenges jsonb not null default '{}';
alter table public.vdo_ledger add column stars smallint check (stars between 1 and 5),
 add column bonuses jsonb not null default '{}';
create or replace function public.vdo_career(p_action text default 'read',p_key text default null,
 p_id uuid default null,p_revision bigint default null,p_x float8 default null,
 p_z float8 default null,p_speed float8 default null,p_damage float8 default null,p_energy float8 default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 p public.vdo_profiles%rowtype;
 k text:=p_key;
 price int;
 kit jsonb;
 tier int;
 energy float8;
 damage float8;
 delta int:=0;
 goal_x float8;
 goal_z float8;
 seconds int;
 a int;
 b int;
 previous_level int;
 rating int;
 extras jsonb:='{}';
 today date;
 monday date;
 daily int;
 weekly int;
 timely boolean;
 precise boolean;
 safe boolean;
 stations int[]:=array[143,387,923,2274];
 pickup boolean:=p_action='pickup';
begin
 if u is null then raise exception 'Authentication required'; end if;
 insert into public.vdo_profiles(owner) values(u) on conflict do nothing;
 select * into strict p from public.vdo_profiles where owner=u for update;
 if p_action is distinct from 'read' then
   if p_id is null or p_revision is distinct from p.revision or
      p.changed_at > clock_timestamp()-interval '150 milliseconds' then raise exception 'Stale or repeated action'; end if;
   kit:=coalesce(p.garage->p.vehicle,'{}'::jsonb);
   energy:=coalesce((kit->>'energy')::float8,100);
   damage:=coalesce((kit->>'damage')::float8,0);
   if p_action in ('park','pickup','deliver') then
     if (coalesce(p_energy,energy) between 0 and 100 and coalesce(p_damage,damage) between 0 and 100) is not true then
       raise exception 'Invalid vehicle state';
     end if;
     kit:=kit||jsonb_build_object('energy',least(energy,p_energy),'damage',greatest(damage,p_damage));
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit);
   end if;
   if p_action='park' and p.active->>'id'=k then
     k:=p.vehicle;
   elsif p_action='service' and k in ('energy','repair') then
     if k='energy' then
       delta:=-ceil(100-energy)::int * (case when p.vehicle='vf3' then 120 else 200 end);
       kit:=kit||'{"energy":100}'::jsonb;
     else
       delta:=-ceil(damage)::int*500;
       kit:=kit||'{"damage":0}'::jsonb;
     end if;
     if delta=0 then raise exception 'No service needed'; end if;
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit);
   elsif p_action='rescue' and (energy<=0 or damage>=100) then
     if energy<=0 then kit:=kit||'{"energy":10}'::jsonb; end if;
     if damage>=100 then kit:=kit||'{"damage":85}'::jsonb; end if;
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit);
     k:=p.vehicle;
   elsif p.active is null and p_action='upgrade' and k in ('engine','tyres','brakes','springs') then
     tier:=coalesce((kit->>k)::int,0)+1;
     if tier>3 or p.xp<(tier-1)*200 then raise exception 'Upgrade locked'; end if;
     delta:=-tier*(case k when 'engine' then 35000 when 'tyres' then 25000 else 20000 end);
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit||jsonb_build_object(k,tier));
   elsif p.active is null and ((p_action='rim' and k in ('stock','black','silver','bronze'))
     or (p_action='stripe' and k in ('stock','gold','ice'))) then
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit||jsonb_build_object(p_action,k));
   elsif p.active is null and p_action='paint' and k ~ '^#[0-9a-f]{6}$' then
     p.paints:=p.paints||jsonb_build_object(p.vehicle,k);
   elsif p.active is null and p_action in ('buy','sell','select') then
     price:=case k when 'xforce' then 0 when 'vf3' then 140000 when 'truck-c1' then 380000 when 'bmw-330i' then 670000 end;
     if price is null then raise exception 'Unknown vehicle'; end if;
     if p_action='buy' and not(k=any(p.owned)) and p.balance>=price
       and p.xp>=(case k when 'vf3' then 50 when 'truck-c1' then 200 when 'bmw-330i' then 400 else 0 end) then
       delta:=-price;
       p.owned:=array_append(p.owned,k);
       p.vehicle:=k;
     elsif p_action='sell' and k=any(p.owned) and price>0 then
       delta:=price*3/5;
       p.garage:=p.garage-k;
       p.paints:=p.paints-k;
       p.owned:=array_remove(p.owned,k);
       if p.vehicle=k then p.vehicle:='xforce'; end if;
     elsif p_action='select' and k=any(p.owned) then p.vehicle:=k;
     else raise exception 'Vehicle unavailable'; end if;
   elsif p.active is null and p_action='accept' and
    (k in ('parcel','food') or (k='express' and p.xp>=100) or (k='assist' and p.xp>=150)
      or (p.vehicle<>'truck-c1' and ((k='taxi' and p.xp>=50) or (k='vip' and p.xp>=300)))) then
     a:=coalesce(p.station,case when k='taxi' then 1 else 0 end);
     b:=case when p.station is null then case when k='food' then 2 else a+1 end else
       (a+1+mod(p.xp+a+case when k in ('taxi','food') then 1 when k in ('assist','express') then 2 else 0 end,3))%4 end;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',a,'end',b);
     p.stage_at:=clock_timestamp();
   elsif p.active->>'id'=p_id::text then
     k:=p.active->>'kind';
     if p_action='cancel' then p.active:=null;
     elsif (pickup and p.active->>'status'='accepted') or
           (p_action='deliver' and p.active->>'status'='picked_up') then
       a:=coalesce((p.active->>'start')::int,case when k='taxi' then 1 else 0 end);
       b:=coalesce((p.active->>'end')::int,a+1);
       select x,z into strict goal_x,goal_z from (values
         (0,142.366,-13.134),(1,381.709,-6.796),(2,909.615,-27.721),(3,2223.560,-15.422)
       ) as stops(idx,x,z) where idx=case when pickup then a else b end;
       seconds:=case when pickup and p.station is not null then 0
          when pickup then (stations[a+1]-20)/23
          else (abs(stations[b+1]-stations[a+1])-24)/23 end;
       if (abs(p_speed)<0.1 and (p_x-goal_x)^2+(p_z-goal_z)^2<=100.02
         and extract(epoch from clock_timestamp()-p.stage_at)>=seconds) is not true then
         raise exception 'Invalid stop';
       end if;
       if pickup then
         p.active:=p.active||jsonb_build_object('status','picked_up','damage',p_damage,'since',floor(extract(epoch from clock_timestamp())*1000));
         p.stage_at:=clock_timestamp();
       else
         -- Delivery and reward commit together.
         previous_level:=p.xp/100;
         delta:=case k when 'parcel' then 90000 when 'taxi' then 170000 when 'food' then 110000
           when 'express' then 145000 when 'assist' then 195000 when 'vip' then 260000 end;
         p.xp:=p.xp+case k when 'parcel' then 50 when 'taxi' then 80 when 'food' then 55
           when 'express' then 65 when 'assist' then 90 when 'vip' then 110 end;
         precise:=(p_x-goal_x)^2+(p_z-goal_z)^2<=9;
         safe:=coalesce(p_damage<=(p.active->>'damage')::float8,false);
         timely:=extract(epoch from clock_timestamp()-p.stage_at)<=
           (case k when 'express' then 35 when 'food' then 55 else 90 end)+abs(stations[b+1]-stations[a+1])/5;
         if precise then p.xp:=p.xp+10; end if;
         if safe and timely then p.xp:=p.xp+5; end if;
         if k in ('taxi','vip') then rating:=1+precise::int+timely::int+2*safe::int; end if;
         today:=(clock_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date;
         monday:=date_trunc('week',today::timestamp)::date;
         daily:=1+case when p.challenges->>'day'=today::text then (p.challenges->>'daily')::int else 0 end;
         weekly:=1+case when p.challenges->>'week'=monday::text then (p.challenges->>'weekly')::int else 0 end;
         p.challenges:=jsonb_build_object('day',today,'week',monday,'daily',daily,'weekly',weekly);
         if daily=3 then delta:=delta+60000; extras:=extras||'{"daily":60000}'::jsonb; end if;
         if weekly=12 then delta:=delta+250000; extras:=extras||'{"weekly":250000}'::jsonb; end if;
         if k='express' and timely then delta:=delta+30000; extras:=extras||'{"express":30000}'::jsonb; end if;
         delta:=delta+(p.xp/100-previous_level)*50000;
         p.station:=b;
         p.active:=null;
       end if;
     else raise exception 'Invalid state'; end if;
   else raise exception 'Action denied'; end if;
   if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
   p.balance:=p.balance+delta;
   p.revision:=p.revision+1;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount,stars,bonuses)
     values(u,p.revision,p_id,p_action,k,delta,rating,extras);
   update public.vdo_profiles set challenges=p.challenges,garage=p.garage,station=p.station,paints=p.paints,balance=p.balance,xp=p.xp,owned=p.owned,vehicle=p.vehicle,
     active=p.active,stage_at=p.stage_at,revision=p.revision,changed_at=clock_timestamp() where owner=u;
 end if;
 return (to_jsonb(p)-'stage_at'-'owner'-'changed_at') || jsonb_build_object('history',coalesce((
  select jsonb_agg(jsonb_build_object('kind',h.kind,'id',h.request_id,'status','rewarded','reward',h.amount,'stars',h.stars,'bonuses',h.bonuses)
    order by h.revision desc) from (select * from public.vdo_ledger where owner=u and action='deliver'
    order by revision desc limit 20) h
 ),'[]'::jsonb));
end $$;
revoke all on function public.vdo_career from public,anon;
grant execute on function public.vdo_career to authenticated;

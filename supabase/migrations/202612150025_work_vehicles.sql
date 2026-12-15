-- Run after 024. Replace the internal transactions only; public checkpoint,
-- replay checks, RLS and the ledger remain in force.
begin;
do $$ begin
 if to_regprocedure('public.vdo_checkpoint(uuid,bigint,bigint,float8,float8,float8,float8,float8)') is null then
   raise exception 'Apply migration 024 first';
 end if;
end $$;
-- Keep the full career transaction atomic for all vehicle classes.
create or replace function public.vdo_career_before_business(p_action text default 'read',p_key text default null,
 p_id uuid default null,p_revision bigint default null,p_x float8 default null,
 p_z float8 default null,p_speed float8 default null,p_damage float8 default null,p_energy float8 default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 p public.vdo_profiles%rowtype;
 k text:=p_key;
 destinations int[];
 house_id text;
 item_id text;
 cell text;
 furniture jsonb;
 yard jsonb;
 leases jsonb;
 stamp bigint;
 sim bigint;
 wake bigint;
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
 day_id int;
 month_id int;
 day_no int;
 claims int;
 streak int;
 monday date;
 daily int;
 weekly int;
 timely boolean;
 precise boolean;
 safe boolean;
 stations int[]:=array[143,387,923,2274];
 distances int[][]:=array[
  [0,243,779,2130,1131,1326,2374,1622],
  [243,0,536,1887,892,1082,2131,1635],
  [779,536,0,1351,483,784,1595,2011],
  [2130,1887,1351,0,1513,1722,908,2967],
  [1131,892,483,1513,0,1140,1346,2367],
  [1326,1082,784,1722,1140,0,2078,1258],
  [2374,2131,1595,908,1346,2078,0,3324],
  [1622,1635,2011,2967,2367,1258,3324,0]
 ];
 starter boolean;
 cycling boolean;
 powered boolean;
 required_xp int;
 pickup boolean:=p_action='pickup';
begin
 if u is null then raise exception 'Authentication required'; end if;
 insert into public.vdo_profiles(owner) values(u) on conflict do nothing;
 select * into strict p from public.vdo_profiles where owner=u for update;
 starter:='dat-city-bike'=any(p.owned);
 powered:=p.vehicle in ('dat-ebike','dat-underbone','dat-scooter');
 cycling:=p.vehicle in ('dat-city-bike','dat-road-bike');
 if powered and (p_action in ('paint','stripe','rim','upgrade') or (p_action='service' and k='repair')) then
   raise exception 'Car required';
 end if;
 if cycling and p_action in ('service','upgrade','rescue','stripe','rim','paint') then
   raise exception 'Car required';
 end if;
 if p_action='accept' and p.vehicle in ('minibus','tipper','coach') and
   (case p.vehicle when 'minibus' then p_key in ('shuttle','transfer')
     when 'tipper' then p_key in ('sand','gravel') else p_key in ('intercity','charter') end) is not true
 then raise exception 'Incompatible assignment'; end if;
 if p_action is distinct from 'read' then
   if p_id is null or p_revision is distinct from p.revision or
      p.changed_at > clock_timestamp()-interval '150 milliseconds' then raise exception 'Stale or repeated action'; end if;
   kit:=coalesce(p.garage->p.vehicle,'{}'::jsonb);
   energy:=coalesce((kit->>'energy')::float8,100);
   damage:=coalesce((kit->>'damage')::float8,0);
   if p_action in ('park','pickup','deliver','homepark','ride','enter') then
     if (coalesce(p_energy,energy) between 0 and 100 and coalesce(p_damage,damage) between 0 and 100) is not true then
       raise exception 'Invalid vehicle state';
     end if;
     kit:=kit||jsonb_build_object('energy',least(energy,p_energy),'damage',greatest(damage,p_damage));
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit);
   end if;
   if p_action='ride' and p.active is null and abs(p_speed)<0.1 then
     p.station:=array_position(array['0:0','0:1','1:1','3:1','access/1/-2','access/1/4','sight:6/-2/x','sight:1/4/x'],k)-1;
     if p.station is null then raise exception 'Unknown destination'; end if;
     delta:=-10000;
   elsif p_action='attendance' then
     today:=(clock_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date;
     day_id:=today-date '1970-01-01';
     month_id:=to_char(today,'YYYYMM')::int;
     day_no:=extract(day from today)::int;
     if (p.attendance->>'day')::int>=day_id then raise exception 'Already claimed'; end if;
     claims:=coalesce((p.attendance->>'total')::int,0)+1;
     streak:=case when (p.attendance->>'day')::int=day_id-1 then (p.attendance->>'streak')::int+1 else 1 end;
     delta:=(case when extract(day from today+1)=1 then 25000 when day_no%7=0 then 12000 else 4000 end)
       +coalesce((array[5000,8000,10000,12000,15000,20000,30000])[claims],0);
     k:='daily';
     p.attendance:=jsonb_build_object('day',day_id,'month',month_id,'total',claims,'streak',streak,
       'best',greatest(streak,(p.attendance->>'best')::int),'amount',delta,
       'days',(case when (p.attendance->>'month')::int=month_id then p.attendance->'days' else '[]'::jsonb end)||jsonb_build_array(day_no));
   elsif p.active is null and p_action='enter' and abs(p_speed)<0.1
     and k ~ '^(room|tile|garden):-?[0-9]{1,13}$' and split_part(k,':',1)=any(p.homes) then
     p.estate:=p.estate||jsonb_build_object('offset',split_part(k,':',2)::bigint);
   elsif p.active is null and p_action in ('furnish','yard','driveout','sleep','lease','collect') then
     house_id:=split_part(k,':',1);
     item_id:=split_part(k,':',2);
     cell:=split_part(k,':',3);
     yard:=coalesce(p.estate->'yard','{}');
     leases:=coalesce(p.estate->'leases','{}');
     stamp:=floor(extract(epoch from clock_timestamp())*1000);
     if (house_id=any(p.homes) and house_id in ('room','tile','garden') and
        (leases ? house_id)=(p_action='collect') and
        cardinality(string_to_array(k,':'))=case when p_action in ('yard','furnish') then 3
        when p_action in ('sleep','driveout') then 2 else 1 end) is not true then
       raise exception 'Unavailable home';
     end if;
     if p_action='furnish' and cell ~ '^([0-9]|1[01])$' then
       furniture:=coalesce(p.estate->'rooms'->house_id,'{"bed":0}');
       price:=case item_id when 'bed' then 0 when 'plant' then 15000 when 'desk' then 65000
         when 'sofa' then 120000 when 'lamp' then 25000 when 'rug' then 40000 end;
       if price is null or exists(select 1 from jsonb_each_text(furniture) where value=cell) then
         raise exception 'Invalid placement';
       end if;
       if not (furniture ? item_id) then delta:=-price; end if;
       furniture:=furniture||jsonb_build_object(item_id,cell::int);
       p.estate:=p.estate||jsonb_build_object('rooms',coalesce(p.estate->'rooms','{}')||jsonb_build_object(house_id,furniture));
     elsif p_action='sleep' and item_id in ('6','12','18','22') then
       sim:=stamp+coalesce((p.estate->>'offset')::bigint,0);
       wake:=((sim+25200000)/86400000)*86400000+(item_id::int-7)*3600000;
       if wake<=sim then wake:=wake+86400000; end if;
       p.estate:=p.estate||jsonb_build_object('offset',wake-stamp);
       p.home:=house_id;
     elsif p_action='yard' and item_id=any(p.owned) and cell in ('0','1','2','3') then
       if cell='0' and split_part(yard->>item_id,':',1)=house_id then
         yard:=yard-item_id;
       elsif cell<>'0' and not exists(select 1 from jsonb_each_text(yard) where value=house_id||':'||cell) then
         yard:=yard||jsonb_build_object(item_id,house_id||':'||cell);
       else raise exception 'Invalid parking slot'; end if;
       p.estate:=p.estate||jsonb_build_object('yard',yard);
     elsif p_action='driveout' and item_id=any(p.owned) and split_part(yard->>item_id,':',1)=house_id then
       p.vehicle:=item_id;
       p.home:=house_id;
     elsif p_action='lease' and house_id<>'room' and p.home is distinct from house_id and
         not exists(select 1 from jsonb_each_text(yard) where split_part(value,':',1)=house_id) then
       price:=case when starter then case house_id when 'tile' then 250000 else 2250000 end
         else case house_id when 'tile' then 4250 else 12000 end end;
       leases:=leases||jsonb_build_object(house_id,jsonb_build_object('due',stamp+86400000,'amount',price));
       p.estate:=p.estate||jsonb_build_object('leases',leases);
     elsif p_action='collect' and (leases->house_id->>'due')::bigint<=stamp then
       delta:=(leases->house_id->>'amount')::int;
       p.estate:=p.estate||jsonb_build_object('leases',leases-house_id);
     else raise exception 'Invalid home action'; end if;
   elsif p.active is null and p_action in ('house','homepark') and k in ('tile','garden') then
     select x,z,cost into strict goal_x,goal_z,price from (values
       ('tile',388.8903,-111.9033,85000),('garden',938.076,-88.8203,240000)
     ) as houses(name,x,z,cost) where name=k;
     if (abs(p_speed)<0.1 and (p_x-goal_x)^2+(p_z-goal_z)^2<=289) is not true then
       raise exception 'Stop near home';
     end if;
     if starter then price:=case k when 'tile' then 5000000 else 45000000 end; end if;
     if p_action='house' and not (k=any(p.homes)) then
       delta:=-price;
       p.homes:=array_append(p.homes,k);
     elsif p_action='homepark' and k=any(p.homes) and not (coalesce(p.estate->'leases','{}') ? k)
       and abs(p_x-goal_x-(case k when 'tile' then 2 else -2 end))<=1.85 and abs(p_z-goal_z)<=3.6 then
       p.home:=k;
     else raise exception 'Invalid home action'; end if;
   elsif p_action='park' and coalesce(p.active->>'id','roam')=k then
     k:=p.vehicle;
   elsif p_action='service' and k in ('energy','repair') then
     if k='repair' and p_damage is not null then
       if (abs(p_speed)<=0.1 and p_damage between 0 and 100 and p_energy between 0 and 100) is not true then
         raise exception 'Invalid roadside repair';
       end if;
       damage:=greatest(damage,p_damage);
       kit:=kit||jsonb_build_object('energy',least(energy,p_energy));
       if p.active->>'status'='picked_up' then
         p.active:=p.active||jsonb_build_object('damaged',coalesce((p.active->>'damaged')::boolean,false)
           or damage>(p.active->>'damage')::float8,'damage',0);
       end if;
     end if;
     if k='energy' then
       delta:=-ceil(100-energy)::int * (case when p.vehicle in ('vf3','dat-ebike') then 120 else 200 end);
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
   elsif p.active is null and p_action in ('buy','order','sell','select') then
     if starter or k in ('dat-ebike','dat-underbone','dat-scooter') then
       select cost,xp_gate into price,required_xp from (values
         ('dat-city-bike',0,0),('dat-road-bike',300000,100),('dat-ebike',1000000,200),
         ('dat-underbone',3000000,400),('dat-scooter',6000000,700),('manual',20000000,1100),
         ('vf3',35000000,1400),('xforce',65000000,1900),('truck-c1',100000000,2400),
         ('minibus',80000000,2100),('tipper',135000000,2700),('coach',170000000,3000),('bmw-330i',250000000,3400)
       ) as cars(name,cost,xp_gate) where name=k;
     else
       required_xp:=case k when 'minibus' then 150 when 'tipper' then 250 when 'coach' then 300 when 'vf3' then 50 when 'truck-c1' then 200 when 'bmw-330i' then 400 else 0 end;
       price:=case k when 'minibus' then 315000 when 'tipper' then 470000 when 'coach' then 580000 when 'xforce' then 0 when 'vf3' then 140000 when 'truck-c1' then 380000 when 'bmw-330i' then 670000 end;
     end if;
     if price is null then raise exception 'Unknown vehicle'; end if;
     if p_action in ('buy','order') and not(k=any(p.owned)) and p.balance>=price
       and p.xp>=required_xp then
       delta:=-price;
       p.owned:=array_append(p.owned,k);
       if p_action='buy' then p.vehicle:=k; end if;
     elsif p_action='sell' and k=any(p.owned) and price>0 then
       delta:=price*3/5;
       p.garage:=p.garage-k;
       p.estate:=p.estate #- array['yard',k];
       p.paints:=p.paints-k;
       p.owned:=array_remove(p.owned,k);
       if p.vehicle=k then p.vehicle:=case when starter then 'dat-city-bike' else 'xforce' end; end if;
     elsif p_action='select' and k=any(p.owned) then p.vehicle:=k;
     else raise exception 'Vehicle unavailable'; end if;
   elsif p.active is null and p_action='accept' and (
      (cycling and k='bread,paper') or
      (not cycling and (k='food,parcel' or (k='tea,food' and p.xp>=100))) or
      (p.vehicle='truck-c1' and k='farm,material' and p.xp>=200)) then
     a:=coalesce(p.station,0);
     select array_agg(i order by distances[a+1][i+1],i) into destinations
       from generate_series(0,7) as t(i) where i<>a;
     p.active:=jsonb_build_object('kind',split_part(k,',',1),'id',p_id,'status','accepted',
       'start',a,'end',destinations[1],'next',jsonb_build_object('kind',split_part(k,',',2),
       'start',destinations[1],'end',destinations[2]));
     p.stage_at:=clock_timestamp();
   elsif p.active is null and p_action='accept' and cycling and k in ('paper','bread') then
     a:=coalesce(p.station,0);
     b:=case when p.vehicle='dat-road-bike' then
       case k when 'paper' then (array[2,5,4,2,1,2,3,5])[a+1] else (array[4,2,5,6,2,1,3,5])[a+1] end
       else case k when 'paper' then (array[1,0,1,2,2,2,3,5])[a+1] else (array[1,2,1,2,2,2,3,5])[a+1] end end;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',a,'end',b);
     p.stage_at:=clock_timestamp();
   elsif p.active is null and p_action='accept' and not cycling and
    (not powered or k in ('parcel','food','tea') or (k='taxi' and p.vehicle<>'dat-ebike')) and
    ((p.vehicle='minibus' and p.xp>=150 and k in ('shuttle','transfer'))
      or (p.vehicle='tipper' and p.xp>=250 and k in ('sand','gravel'))
      or (p.vehicle='coach' and p.xp>=300 and k in ('intercity','charter'))
      or k in ('parcel','food') or (k in ('express','tea','farm') and p.xp>=100)
      or (p.vehicle='truck-c1' and ((k='material' and p.xp>=200) or (k='waste' and p.xp>=150) or (k='bus' and p.xp>=250)))
      or (p.vehicle<>'truck-c1' and ((k='school' and p.xp>=100) or (k='tour' and p.xp>=200))) or (k='assist' and p.xp>=150)
      or (p.vehicle<>'truck-c1' and ((k='taxi' and p.xp>=50) or (k='vip' and p.xp>=300)))) then
     a:=coalesce(p.station,case when k='taxi' then 1 else 0 end);
     b:=case when p.station is null then
       case k when 'shuttle' then 2 when 'transfer' then 3 when 'sand' then 4 when 'gravel' then 5 when 'intercity' then 6 when 'charter' then 7 when 'tea' then 2 when 'school' then 1 when 'farm' then 5 when 'material' then 3 when 'waste' then 2 when 'bus' then 6 when 'parcel' then 1 when 'food' then 4 when 'taxi' then 2 when 'express' then 5 when 'assist' then 6 else 7 end
       else (a+1+mod(p.xp+a+case k when 'shuttle' then 1 when 'transfer' then 2 when 'sand' then 3 when 'gravel' then 4 when 'intercity' then 5 when 'charter' then 6 when 'tea' then 6 when 'school' then 1 when 'tour' then 4 when 'farm' then 3 when 'material' then 2 when 'waste' then 5 when 'bus' then 6 when 'food' then 1 when 'taxi' then 2 when 'express' then 3 when 'assist' then 4 when 'vip' then 5 else 0 end,7))%8 end;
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
         (0,142.366,-13.134),(1,381.709,-6.796),(2,909.615,-27.721),(3,2223.560,-15.422),
         (4,952.5997,-325.3895),(5,953.7061,543.6360),(6,1983.8643,-647.6404),(7,460.0770,1307.1913)
       ) as stops(idx,x,z) where idx=case when pickup then a else b end;
       seconds:=case when pickup and (cycling or powered or p.station is not null) then 0
          when pickup then (stations[a+1]-20)/23
          else (distances[a+1][b+1]-24)/23 end;
       if (abs(p_speed)<0.1 and (p_x-goal_x)^2+(p_z-goal_z)^2<=100.02
         and extract(epoch from clock_timestamp()-p.stage_at)>=seconds) is not true then
         raise exception 'Invalid stop';
       end if;
       if pickup then
         p.active:=p.active||jsonb_build_object('status','picked_up','damage',p_damage,'since',floor(extract(epoch from clock_timestamp())*1000));
         p.stage_at:=clock_timestamp();
       else
         -- p_x/p_z remain the parked vehicle coordinates. The two additional
         -- coordinates in p_key locate the walking player at the roadside NPC.
         if not powered and k in ('tea','farm','material','waste') then
           if (select ((p_key::jsonb->>0)::float8-x)^2+((p_key::jsonb->>1)::float8-z)^2<=9.01
               from (values (0,142.459,-3.984),(1,380.918,-15.912),(2,909.010,-18.592),
               (3,2223.097,-6.284),(4,956.798,-325.267),(5,957.906,543.597),
               (6,1985.107,-643.628),(7,460.181,1311.390)) as npc(idx,x,z) where idx=b)
               is not true then raise exception 'Invalid handoff'; end if;
         end if;
         -- Delivery and reward commit together.
         previous_level:=p.xp/100;
         delta:=case k when 'parcel' then 90000 when 'taxi' then 170000 when 'food' then 110000
           when 'express' then 145000 when 'assist' then 195000 when 'vip' then 260000
           when 'tea' then 125000 when 'school' then 185000 when 'tour' then 235000 when 'farm' then 155000
           when 'material' then 310000 when 'waste' then 275000 when 'bus' then 295000
           when 'shuttle' then 245000 when 'transfer' then 275000 when 'sand' then 345000
           when 'gravel' then 370000 when 'intercity' then 390000 when 'charter' then 415000 end;
         if k in ('shuttle','transfer','sand','gravel','intercity','charter') then
           delta:=delta+25*distances[a+1][b+1];
         end if;
         if cycling then
           delta:=(case k when 'paper' then 35000 else 40000 end)
             +(case p.vehicle when 'dat-road-bike' then 255000 else 0 end)
             +greatest(0,distances[a+1][b+1]-243)*(case p.vehicle when 'dat-road-bike' then 350 else 65 end);
         elsif powered then
           delta:=(case k when 'taxi' then 490000 else 320000 end)
             +distances[a+1][b+1]*(case p.vehicle when 'dat-ebike' then 240 else 320 end);
         elsif starter then delta:=delta*9;
         end if;
         p.xp:=p.xp+case k when 'paper' then 40 when 'bread' then 45 when 'parcel' then 50 when 'taxi' then 80 when 'food' then 55
           when 'express' then 65 when 'assist' then 90 when 'vip' then 110
           when 'tea' then 60 when 'school' then 85 when 'tour' then 100 when 'farm' then 75
           when 'material' then 120 when 'waste' then 105 when 'bus' then 115
           when 'shuttle' then 95 when 'transfer' then 105 when 'sand' then 125
           when 'gravel' then 135 when 'intercity' then 145 when 'charter' then 150 end;
         precise:=(p_x-goal_x)^2+(p_z-goal_z)^2<=9;
         safe:=not coalesce((p.active->>'damaged')::boolean,false) and coalesce(p_damage<=(p.active->>'damage')::float8,false);
         timely:=extract(epoch from clock_timestamp()-p.stage_at)<=
           (case k when 'express' then 35 when 'food' then 55 else 90 end)+distances[a+1][b+1]/5;
         if precise then p.xp:=p.xp+10; end if;
         if safe and timely then p.xp:=p.xp+5; end if;
         if k in ('taxi','vip','bus','school','tour','shuttle','transfer','intercity','charter') then rating:=1+precise::int+timely::int+2*safe::int; end if;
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
         if p.active ? 'next' then
           p.stage_at:=clock_timestamp();
           p.active:=(p.active->'next')||jsonb_build_object('id',gen_random_uuid(),'status','picked_up',
             'since',floor(extract(epoch from p.stage_at)*1000),'damage',p_damage,'second',true);
         else p.active:=null; end if;
       end if;
     else raise exception 'Invalid state'; end if;
   else raise exception 'Action denied'; end if;
   if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
   p.balance:=p.balance+delta;
   p.revision:=p.revision+1;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount,stars,bonuses)
     values(u,p.revision,p_id,p_action,k,delta,rating,extras);
   update public.vdo_profiles set estate=p.estate,attendance=p.attendance,homes=p.homes,home=p.home,challenges=p.challenges,garage=p.garage,station=p.station,paints=p.paints,balance=p.balance,xp=p.xp,owned=p.owned,vehicle=p.vehicle,
     active=p.active,stage_at=p.stage_at,revision=p.revision,changed_at=clock_timestamp() where owner=u;
 end if;
 return (to_jsonb(p)-'stage_at'-'owner'-'changed_at') || jsonb_build_object('transactions',coalesce((
  select jsonb_agg(to_jsonb(t) order by t.revision desc) from (
   select revision,action,kind,amount from public.vdo_ledger where owner=u and amount<>0
   order by revision desc limit 20) t
 ),'[]'::jsonb),'history',coalesce((
  select jsonb_agg(jsonb_build_object('kind',h.kind,'id',h.request_id,'status','rewarded','reward',h.amount,'stars',h.stars,'bonuses',h.bonuses)
    order by h.revision desc) from (select * from public.vdo_ledger where owner=u and action='deliver'
    order by revision desc limit 20) h
 ),'[]'::jsonb));
end $$;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;

create or replace function vdo_private.vdo_career(p_action text default 'read',p_key text default null,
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
   ('flowers',180000,120,39000,25000),('tea',550000,300,97000,59000),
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
   if cardinality(args)=2 and k<>'delivery' then
     if driver not in ('mai','linh','bao') or exists(
       select 1 from jsonb_each(p.business) where value->'shift'->>'driver'=driver
     ) then raise exception 'Unavailable staff'; end if;
     wage:=12000;
     receipts:=receipts+case when (driver='mai' and k in ('shop','flowers'))
       or (driver='linh' and k in ('cafe','tea'))
       or (driver='bao' and k in ('garage','fuel')) then 34000 else 19000 end;
   elsif cardinality(args)=3 then
     if (driver in ('an','vy','son') and vehicle_id=any(p.owned) and vehicle_id<>p.vehicle
        and vehicle_id<>case when mult=10 then 'dat-city-bike' else 'xforce' end
        and coalesce((p.garage->vehicle_id->>'energy')::float8,100)>0
        and coalesce((p.garage->vehicle_id->>'damage')::float8,0)<100) is not true
        or exists(select 1 from jsonb_each(p.business) where value->'shift'->>'driver'=driver or value->'shift'->>'vehicle'=vehicle_id)
     then raise exception 'Unavailable team'; end if;
     category:=case when vehicle_id in ('truck-c1','tipper','coach') then 'son' when vehicle_id like 'dat-%' then 'an' else 'vy' end;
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
revoke all on function vdo_private.vdo_career from public,anon,authenticated;
commit;
select '025' as version, to_regclass('public.vdo_profiles') as profiles, to_regclass('public.vdo_ledger') as ledger;

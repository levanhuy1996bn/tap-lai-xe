alter table public.vdo_profiles add column station integer check(station between 0 and 3);
update public.vdo_profiles set active=null,revision=revision+1 where active->>'kind'='cargo';
drop function public.vdo_career(text,text,uuid,bigint,float8,float8,float8);
create function public.vdo_career(p_action text default 'read',p_key text default null,
 p_id uuid default null,p_revision bigint default null,p_x float8 default null,
 p_z float8 default null,p_speed float8 default null,p_damage float8 default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 p public.vdo_profiles%rowtype;
 k text:=p_key;
 price int;
 delta int:=0;
 goal_x float8;
 goal_z float8;
 seconds int;
 a int;
 b int;
 previous_level int;
 stations int[]:=array[143,387,923,2274];
 pickup boolean:=p_action='pickup';
begin
 if u is null then raise exception 'Authentication required'; end if;
 insert into public.vdo_profiles(owner) values(u) on conflict do nothing;
 select * into strict p from public.vdo_profiles where owner=u for update;
 if p_action is distinct from 'read' then
   if p_id is null or p_revision is distinct from p.revision or
      p.changed_at > clock_timestamp()-interval '150 milliseconds' then raise exception 'Stale or repeated action'; end if;
   if p.active is null and p_action='paint' and k ~ '^#[0-9a-f]{6}$' then
     p.paints:=p.paints||jsonb_build_object(p.vehicle,k);
   elsif p.active is null and p_action in ('buy','sell','select') then
     price:=case k when 'xforce' then 0 when 'vf3' then 140000 when 'truck-c1' then 380000 when 'bmw-330i' then 670000 end;
     if price is null then raise exception 'Unknown vehicle'; end if;
     if p_action='buy' and not(k=any(p.owned)) and p.balance>=price then
       delta:=-price;
       p.owned:=array_append(p.owned,k);
       p.vehicle:=k;
     elsif p_action='sell' and k=any(p.owned) and price>0 then
       delta:=price*3/5;
       p.owned:=array_remove(p.owned,k);
       if p.vehicle=k then p.vehicle:='xforce'; end if;
     elsif p_action='select' and k=any(p.owned) then p.vehicle:=k;
     else raise exception 'Vehicle unavailable'; end if;
   elsif p.active is null and p_action='accept' and
    (k='parcel' or (k='taxi' and p.xp>=50 and p.vehicle<>'truck-c1')) then
     a:=coalesce(p.station,case when k='taxi' then 1 else 0 end);
     b:=case when p.station is null then a+1 else
       (a+1+mod(p.xp+a+case when k='taxi' then 1 else 0 end,3))%4 end;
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
         p.active:=p.active||jsonb_build_object('status','picked_up','damage',p_damage);
         p.stage_at:=clock_timestamp();
       else
         -- Delivery and reward commit together.
         previous_level:=p.xp/100;
         delta:=case k when 'parcel' then 90000 when 'taxi' then 170000 end;
         p.xp:=p.xp+case k when 'parcel' then 50 when 'taxi' then 80 end;
         if (p_x-goal_x)^2+(p_z-goal_z)^2<=9 then p.xp:=p.xp+10; end if;
         if p_damage between 0 and 100 and (p.active->>'damage')::float8=p_damage
           and extract(epoch from clock_timestamp()-p.stage_at)<=90+abs(stations[b+1]-stations[a+1])/5.0
           then p.xp:=p.xp+5; end if;
         delta:=delta+(p.xp/100-previous_level)*50000;
         p.station:=b;
         p.active:=null;
       end if;
     else raise exception 'Invalid state'; end if;
   else raise exception 'Action denied'; end if;
   p.balance:=p.balance+delta;
   p.revision:=p.revision+1;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
     values(u,p.revision,p_id,p_action,k,delta);
   update public.vdo_profiles set station=p.station,paints=p.paints,balance=p.balance,xp=p.xp,owned=p.owned,vehicle=p.vehicle,
     active=p.active,stage_at=p.stage_at,revision=p.revision,changed_at=clock_timestamp() where owner=u;
 end if;
 return (to_jsonb(p)-'stage_at'-'owner'-'changed_at') || jsonb_build_object('history',coalesce((
  select jsonb_agg(jsonb_build_object('kind',h.kind,'id',h.request_id,'status','rewarded','reward',h.amount)
    order by h.revision desc) from (select * from public.vdo_ledger where owner=u and action='deliver'
    order by revision desc limit 20) h
 ),'[]'::jsonb));
end $$;
revoke all on function public.vdo_career from public,anon;
grant execute on function public.vdo_career to authenticated;

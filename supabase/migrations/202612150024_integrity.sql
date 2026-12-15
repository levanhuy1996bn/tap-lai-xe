-- Apply after 023, before deploying the new client. No service key in the browser.
begin;
create schema if not exists vdo_private;
revoke all on schema vdo_private from public,anon,authenticated;
do $$
declare t regclass;
begin
 for t in select c.oid::regclass from pg_class c join pg_namespace n on n.oid=c.relnamespace
   where n.nspname='public' and c.relkind='r' and left(c.relname,4)='vdo_' loop
   execute format('alter table %s enable row level security',t);
   execute format('revoke all on %s from public,anon,authenticated',t);
 end loop;
 if to_regprocedure('vdo_private.vdo_career(text,text,uuid,bigint,double precision,double precision,double precision,double precision,double precision)') is null then
   alter function public.vdo_career set schema vdo_private;
   alter function public.vdo_sync set schema vdo_private;
 end if;
end $$;
grant select on public.vdo_profiles,public.vdo_ledger to authenticated;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;
alter table public.vdo_profiles add column if not exists care jsonb not null default '{}';
-- Import once, retaining original records for rollback. Never accept legacy care writes again.
update public.vdo_profiles p set care=c.items||p.care from (
 select owner,jsonb_object_agg(substr(field,6),value) items from public.vdo_cloud
 where field like 'care:%' group by owner
) c where p.owner=c.owner;

create or replace function public.vdo_sync(p_owner uuid,p_patch jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if exists(select from jsonb_object_keys(p_patch) k where k like 'care:%') then raise exception 'Server managed vehicle'; end if;
 result:=vdo_private.vdo_sync(p_owner,p_patch);
 return jsonb_set(result,'{fields}',coalesce((select jsonb_object_agg(key,value)
   from jsonb_each(result->'fields') where key not like 'care:%'),'{}'));
end $$;

create table if not exists vdo_private.alerts(
 owner uuid references auth.users on delete cascade, reason text, bucket timestamptz,
 hits int not null default 1, primary key(owner,reason,bucket)
);
create or replace function vdo_private.flag(u uuid,reason_code text) returns void
language plpgsql set search_path='' as $$
declare n int;
begin
 insert into vdo_private.alerts values(u,reason_code,date_trunc('hour',clock_timestamp()),1)
 on conflict(owner,reason,bucket) do update set hits=vdo_private.alerts.hits+1 returning hits into n;
 if n=3 then perform pg_notify('vdo_alert',reason_code); end if;
 if n=1 then delete from vdo_private.alerts where bucket<now()-interval '30 days'; end if;
end $$;

-- One active track per owner. A new session or long disconnect cannot earn the missing distance.
create table if not exists vdo_private.track(
 owner uuid primary key references public.vdo_profiles on delete cascade,
 leg uuid,vehicle text,client uuid,seq bigint,stamp timestamptz,x float8,z float8,
 origin_x float8,origin_z float8,metres float8 default 0,points int default 0
);
alter table vdo_private.track add column if not exists midway boolean not null default false;
create or replace function public.vdo_checkpoint(p_client uuid,p_seq bigint,p_revision bigint,
 p_x float8,p_z float8,p_speed float8,p_damage float8,p_energy float8)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); p public.vdo_profiles%rowtype; t vdo_private.track%rowtype;
 stamp_now timestamptz; seconds float8; d float8:=0; leg_id uuid; reason text;
 kit jsonb; wear jsonb; energy float8; damage float8; max_rate float8; dest_x float8;dest_z float8;progress float8;
begin
 if u is null then raise exception 'Login required'; end if;
 select * into strict p from public.vdo_profiles where owner=u for update;
 if p_revision is distinct from p.revision then return jsonb_build_object('status','stale'); end if;
 if (p_client is not null and p_seq>0 and abs(p_x)<10000000 and abs(p_z)<10000000 and abs(p_speed)<=55
   and p_damage between 0 and 100 and p_energy between 0 and 100) is not true then
   perform vdo_private.flag(u,'invalid_sample');return jsonb_build_object('status','invalid');
 end if;
 if p.active->>'status'='picked_up' then leg_id:=(p.active->>'id')::uuid; end if;
 select * into t from vdo_private.track where owner=u;
 stamp_now:=clock_timestamp();
 max_rate:=case p.vehicle when 'dat-city-bike' then 13 when 'dat-road-bike' then 18 when 'dat-ebike' then 16 else 45 end;
 if not found or t.leg is distinct from leg_id or t.vehicle<>p.vehicle then
   t.origin_x:=p_x;t.origin_z:=p_z;t.metres:=0;t.points:=0;t.midway:=false;
   -- Restore an in-progress 023 trip against the station recorded on the server.
   if leg_id is not null then
     select x,z into strict t.origin_x,t.origin_z from (values
       (0,142.366,-13.134),(1,381.709,-6.796),(2,909.615,-27.721),(3,2223.560,-15.422),
       (4,952.5997,-325.3895),(5,953.7061,543.6360),(6,1983.8643,-647.6404),(7,460.0770,1307.1913)
     ) as stops(idx,x,z) where idx=coalesce((p.active->>'start')::int,0);
   end if;
 else
   seconds:=extract(epoch from stamp_now-t.stamp);
   if t.client=p_client and p_seq<=t.seq then return jsonb_build_object('status','duplicate'); end if;
   if t.client is not null and t.client<>p_client and seconds<8 then
     return jsonb_build_object('status','busy');
   end if;
   if seconds<.4 then return jsonb_build_object('status','wait'); end if;
   if seconds<=20 and (t.client is null or t.client=p_client) then
     d:=sqrt((p_x-t.x)^2+(p_z-t.z)^2);
     if d>max_rate*seconds+6 or abs(p_speed)>max_rate+5 then
       perform vdo_private.flag(u,'movement_gap'); d:=0;reason:='gap';
     else
       d:=least(d,max_rate*seconds);
       if d>=1 then t.points:=t.points+1; end if;
     end if;
   end if;
 end if;
 if leg_id is not null and d>=1 and not t.midway then
   select x,z into strict dest_x,dest_z from (values
     (0,142.366,-13.134),(1,381.709,-6.796),(2,909.615,-27.721),(3,2223.560,-15.422),
     (4,952.5997,-325.3895),(5,953.7061,543.6360),(6,1983.8643,-647.6404),(7,460.0770,1307.1913)
   ) as stops(idx,x,z) where idx=(p.active->>'end')::int;
   progress:=((p_x-t.origin_x)*(dest_x-t.origin_x)+(p_z-t.origin_z)*(dest_z-t.origin_z))/
      greatest(1,(dest_x-t.origin_x)^2+(dest_z-t.origin_z)^2);
   t.midway:=progress between .1 and .9;
 end if;
 insert into vdo_private.track values(u,leg_id,p.vehicle,p_client,p_seq,stamp_now,p_x,p_z,t.origin_x,t.origin_z,t.metres+d,t.points,t.midway)
 on conflict(owner) do update set leg=excluded.leg,vehicle=excluded.vehicle,client=excluded.client,seq=excluded.seq,
 stamp=excluded.stamp,x=excluded.x,z=excluded.z,origin_x=excluded.origin_x,origin_z=excluded.origin_z,
 metres=excluded.metres,points=excluded.points,midway=excluded.midway;
 if p.vehicle not in ('dat-city-bike','dat-road-bike') then
   kit:=coalesce(p.garage->p.vehicle,'{}');
   energy:=least(p_energy,greatest(0,coalesce((kit->>'energy')::float8,100)-d/480));
   damage:=greatest(p_damage,coalesce((kit->>'damage')::float8,0));
   if p.vehicle like 'dat-%' then damage:=0; end if;
   wear:=p.care->p.vehicle;
   if p.vehicle not like 'dat-%' then
     p.care:=p.care||jsonb_build_object(p.vehicle,jsonb_build_object(
       'dirt',least(100,coalesce((wear->>'dirt')::float8,0)+d*.003),
       'tyres',least(100,coalesce((wear->>'tyres')::float8,0)+d*.001),
       'pads',least(100,coalesce((wear->>'pads')::float8,0)+d*.00015)));
   end if;
   update public.vdo_profiles set care=p.care,garage=p.garage||jsonb_build_object(p.vehicle,
     kit||jsonb_build_object('energy',energy,'damage',damage)) where owner=u;
 end if;
 return jsonb_build_object('status',coalesce(reason,'ok'),'metres',t.metres+d,'points',t.points,'energy',energy,'damage',damage);
end $$;

create or replace function public.vdo_career(p_action text default 'read',p_key text default null,
 p_id uuid default null,p_revision bigint default null,p_x float8 default null,p_z float8 default null,
 p_speed float8 default null,p_damage float8 default null,p_energy float8 default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); p public.vdo_profiles%rowtype; t vdo_private.track%rowtype;
 result jsonb; leg_id uuid; distance float8; kit jsonb;
begin
 if u is null then raise exception 'Login required'; end if;
 if p_action='read' then return vdo_private.vdo_career(); end if;
 insert into public.vdo_profiles(owner) values(u) on conflict do nothing;
 select * into strict p from public.vdo_profiles where owner=u for update;
 if exists(select from public.vdo_ledger where owner=u and request_id=p_id and action=p_action) then
   return vdo_private.vdo_career()||'{"replayed":true}'::jsonb;
 end if;
 if p_revision is distinct from p.revision or p_id is null then raise exception 'Stale action'; end if;
 if p_action='care' then
   if p_key is null or p_key not in ('dirt','tyres','pads') or p.active is not null or
     coalesce((p.care->p.vehicle->>p_key)::float8,0)<=0 then raise exception 'Invalid care'; end if;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
     values(u,p.revision+1,p_id,'care',p_key,0);
   update public.vdo_profiles set care=jsonb_set(p.care,array[p.vehicle,p_key],'0'),
     revision=p.revision+1,changed_at=clock_timestamp() where owner=u;
   return vdo_private.vdo_career();
 end if;
 if p_action='deliver' then
   if p.active->>'id' is distinct from p_id::text then raise exception 'Invalid trip'; end if;
   select * into t from vdo_private.track where owner=u;
   distance:=sqrt((p_x-t.origin_x)^2+(p_z-t.origin_z)^2);
   if (t.leg=p_id and t.vehicle=p.vehicle and p.active->>'status'='picked_up'
     and t.midway and t.points>=2 and t.metres>=greatest(40,distance*.55)
     and t.stamp>=clock_timestamp()-interval '25 seconds'
     and (p_x-t.x)^2+(p_z-t.z)^2<=400) is not true then
     perform vdo_private.flag(u,'missing_route');
     return jsonb_build_object('pending','route','metres',coalesce(t.metres,0),'midway',coalesce(t.midway,false));
   end if;
   kit:=p.garage->p.vehicle;
   p_damage:=greatest(p_damage,coalesce((kit->>'damage')::float8,0));
   p_energy:=least(p_energy,coalesce((kit->>'energy')::float8,100));
 end if;
 result:=vdo_private.vdo_career(p_action,p_key,p_id,p_revision,p_x,p_z,p_speed,p_damage,p_energy);
 if p_action in ('pickup','deliver','cancel','ride','select','service','rescue','park','accept','driveout') then
   if p_action in ('pickup','deliver','cancel','accept') or p.active is null then delete from vdo_private.track where owner=u; end if;
   if p_action in ('pickup','deliver') and result->'active'->>'status'='picked_up' then
     leg_id:=(result->'active'->>'id')::uuid;
     insert into vdo_private.track(owner,leg,vehicle,stamp,x,z,origin_x,origin_z)
       values(u,leg_id,p.vehicle,clock_timestamp(),p_x,p_z,p_x,p_z);
   end if;
 end if;
 return result;
end $$;

-- Protect the monthly board across room switches. ON CONFLICT uses the UPDATE branch.
create table if not exists vdo_private.rank_clock(
 owner uuid primary key references auth.users on delete cascade, stamp timestamptz not null
);
create or replace function vdo_private.rank_limit() returns trigger
language plpgsql security definer set search_path='' as $$
declare prev timestamptz; stamp_now timestamptz:=clock_timestamp(); added float8; base float8:=0;
begin
 if tg_op='INSERT' and exists(select from public.vdo_mileage where owner=new.owner and day=new.day) then return new; end if;
 if tg_op='UPDATE' then base:=old.metres; end if;
 added:=new.metres-base;
 select stamp into prev from vdo_private.rank_clock where owner=new.owner for update;
 if (added>=0 and added<=112 and exists(select from public.vdo_seats where owner=new.owner
    and ranked and riding is null and sampled>=stamp_now-interval '5 seconds')) is not true then
   perform vdo_private.flag(new.owner,'rank_invalid');return null;
 end if;
 if prev is not null then
   added:=least(added,22.4*greatest(0,extract(epoch from stamp_now-prev)));
 end if;
 new.metres:=base+added;
 insert into vdo_private.rank_clock values(new.owner,stamp_now)
 on conflict(owner) do update set stamp=excluded.stamp;
 return new;
end $$;
drop trigger if exists vdo_rank_limit on public.vdo_mileage;
create trigger vdo_rank_limit before insert or update on public.vdo_mileage
 for each row execute function vdo_private.rank_limit();

-- Snapshot the opening balance of legacy accounts. Never assume a fixed historical starting grant.
create table if not exists vdo_private.opening(
 owner uuid primary key references public.vdo_profiles on delete cascade, amount bigint not null
);
insert into vdo_private.opening select p.owner,p.balance-coalesce(sum(l.amount),0)
 from public.vdo_profiles p left join public.vdo_ledger l using(owner) group by p.owner on conflict do nothing;
create or replace function vdo_private.record_opening() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 insert into vdo_private.opening values(new.owner,new.balance);
 return new;
end $$;
drop trigger if exists vdo_opening on public.vdo_profiles;
create trigger vdo_opening after insert on public.vdo_profiles for each row execute function vdo_private.record_opening();
create or replace view vdo_private.discrepancies as
 select p.owner,p.balance,o.amount+coalesce(sum(l.amount),0) expected,p.revision,max(l.revision) last_revision
 from public.vdo_profiles p left join vdo_private.opening o using(owner) left join public.vdo_ledger l using(owner)
 group by p.owner,o.amount having p.balance is distinct from o.amount+coalesce(sum(l.amount),0)
 or p.revision<>coalesce(max(l.revision),0);
revoke all on all functions in schema vdo_private from public,anon,authenticated;
revoke all on all tables in schema vdo_private from public,anon,authenticated;
revoke all on function public.vdo_checkpoint,public.vdo_sync,public.vdo_career from public,anon,authenticated;
grant execute on function public.vdo_checkpoint,public.vdo_sync,public.vdo_career to authenticated;
commit;
select '024' as version,to_regprocedure('public.vdo_checkpoint(uuid,bigint,bigint,float8,float8,float8,float8,float8)') as checkpoint,
 (select count(*) from vdo_private.discrepancies) as discrepancies;

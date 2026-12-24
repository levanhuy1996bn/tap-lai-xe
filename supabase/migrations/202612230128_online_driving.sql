-- Phase 136–137. Requires 0126 and the convoy patches through 0109.
begin;
alter table public.vdo_world_positions add column if not exists sampled_at timestamptz;
create or replace function vdo_private.guard_checkpoint() returns trigger
language plpgsql set search_path=pg_catalog as $$
declare
 t timestamptz:=clock_timestamp();
 x float8:=(new.pose->>'x')::float8;
 z float8:=(new.pose->>'z')::float8;
begin
 -- Legacy rows and the first checkpoint after a vehicle/job change have no baseline.
 if tg_op='UPDATE' and old.sampled_at is not null and
    point(x,z) <-> point((old.pose->>'x')::float8,(old.pose->>'z')::float8)
      > 35+55*greatest(0,extract(epoch from t-old.sampled_at))
    and (point(x,z) <-> point(390.8903,-113))>12 then
   raise exception 'Impossible position';
 end if;
 new.sampled_at:=t;
 return new;
end $$;
drop trigger if exists guard_checkpoint on public.vdo_world_positions;
create trigger guard_checkpoint before insert or update of pose on public.vdo_world_positions
 for each row execute function vdo_private.guard_checkpoint();

create or replace function vdo_private.reset_checkpoint_clock() returns trigger
language plpgsql security definer set search_path=pg_catalog as $$
begin
 update public.vdo_world_positions set sampled_at=null where owner=new.owner and vehicle=new.vehicle;
 return new;
end $$;
drop trigger if exists reset_checkpoint_clock on public.vdo_profiles;
create trigger reset_checkpoint_clock after update of vehicle,active on public.vdo_profiles
 for each row when (old.vehicle is distinct from new.vehicle or (old.active is not null and new.active is null))
 execute function vdo_private.reset_checkpoint_clock();
revoke all on function vdo_private.guard_checkpoint(),vdo_private.reset_checkpoint_clock() from public,anon,authenticated;

-- The existing RPC locks the room and authenticates the caller before this branch.
-- Transfer room vehicles only. No garage, wallet, cargo or guild ownership changes.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_convoy(text,uuid,uuid,jsonb)'::regprocedure);
 anchor text:='elsif p_op=''resume'' then null;';
 patch text:=$sql$
   elsif p_op in ('offerWheel','takeWheel') then
     if u is null or peer.owner is null or r.trip is not null or peer.seen<stamp-interval '10 seconds'
       or abs(s.speed)>=.1 or abs(peer.speed)>=.1 or s.guild_car or peer.guild_car
       or s.vehicle like 'pro-%' or peer.vehicle like 'pro-%' then raise exception 'Wheel unavailable'; end if;
     if p_op='offerWheel' and peer.riding=s.id and s.riding is null then
       update public.vdo_seats set proposal=jsonb_build_object('kind','wheel','to',peer.id,'until',stamp+interval '20 seconds') where id=s.id;
     elsif p_op='takeWheel' and s.riding=peer.id and peer.riding is null
       and peer.proposal->>'kind'='wheel' and peer.proposal->>'to'=s.id::text
       and (peer.proposal->>'until')::timestamptz>stamp then
       update public.vdo_seats set riding=null,vehicle=peer.vehicle,plate=peer.plate,
         x=peer.x,z=peer.z,yaw=peer.yaw,speed=0,sampled=stamp,ready=false,request=null,proposal=null where id=s.id;
       update public.vdo_seats set riding=s.id,vehicle=s.vehicle,plate=s.plate,
         speed=0,sampled=stamp,ready=false,request=null,proposal=null where id=peer.id;
       update public.vdo_seats set riding=s.id where room=r.id and riding=peer.id;
     else raise exception 'Consent required'; end if;
$sql$;
begin
 if position('offerWheel' in src)>0 then return; end if;
 if position(anchor in src)=0 then raise exception 'Expected convoy resume'; end if;
 execute replace(src,anchor,anchor||patch);
end $migration$;
commit;

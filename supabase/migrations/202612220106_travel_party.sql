-- Private group tours, separate from individual career tickets.
create table if not exists public.vdo_travel_rooms(
 code text primary key, mode text not null, island boolean not null, row_no int not null,
 pace int not null default 100, leg int not null default 0, phase text not null default 'waiting',
 elapsed bigint not null default 0, anchor bigint not null, revision int not null default 0,
 touched bigint not null
);
create table if not exists public.vdo_travel_party(
 owner uuid primary key references auth.users(id) on delete cascade,
 room text not null references public.vdo_travel_rooms(code) on delete cascade,
 seat int not null check(seat between 0 and 2), nickname text not null, seen bigint not null,
 unique(room,seat) deferrable initially immediate
);
alter table public.vdo_travel_rooms enable row level security;
alter table public.vdo_travel_party enable row level security;
revoke all on public.vdo_travel_rooms,public.vdo_travel_party from anon,authenticated,public;

create or replace function public.vdo_travel(p_op text,p_code text default null,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare
 me uuid:=auth.uid();
 stamp bigint;
 r public.vdo_travel_rooms%rowtype;
 mine int;
 target int;
 driver_seen bigint;
 duration bigint;
 last_leg int;
 nickname text:=left(trim(coalesce(p_data->>'name','')),24);
begin
 if me is null or p_op is null then raise exception 'Login required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(me::text,721));
 stamp:=floor(extract(epoch from clock_timestamp())*1000);
 if p_op='create' then
   delete from public.vdo_travel_rooms where touched<stamp-3600000;
   if (p_data->>'mode' in ('coach','air') and p_data->>'row' in ('1','2')) is not true then raise exception 'Invalid tour'; end if;
   p_code:=left(replace(gen_random_uuid()::text,'-',''),12);
   insert into public.vdo_travel_rooms(code,mode,island,row_no,anchor,touched)
   values(p_code,p_data->>'mode',coalesce((p_data->>'island')::boolean,false),(p_data->>'row')::int,stamp,stamp);
 elsif p_op='restore' then
   select room into p_code from public.vdo_travel_party where owner=me;
   if not found then return null; end if;
 end if;
 select * into r from public.vdo_travel_rooms where code=p_code for update;
 if not found then raise exception 'Tour missing'; end if;
 stamp:=floor(extract(epoch from clock_timestamp())*1000);
 select seat into mine from public.vdo_travel_party where room=r.code and owner=me;
 if mine is null and p_op not in ('join','create') then raise exception 'Tour missing'; end if;
 select seen into driver_seen from public.vdo_travel_party where room=r.code and seat=0;
 last_leg:=case when r.island then 3 else 1 end;
 duration:=case when r.leg not in (0,last_leg) then 32000 when r.mode='air' then 48000 else 24000 end;
 if r.phase='moving' then
   r.elapsed:=least(duration,r.elapsed+greatest(0,least(stamp,coalesce(driver_seen+20000,r.anchor))-r.anchor)*r.pace/100);
   r.anchor:=stamp;
   if r.elapsed<duration and (driver_seen is null or driver_seen<stamp-20000) then
     r.phase:='paused';r.revision:=r.revision+1;
   elsif r.elapsed>=duration then
     r.phase:=case when r.leg=last_leg then 'done' else 'stop' end;
     r.revision:=r.revision+1;
   end if;
 end if;
 if mine is null then
   if r.phase<>'waiting' then raise exception 'Boarding closed'; end if;
   if exists(select from public.vdo_travel_party where owner=me) then raise exception 'Already travelling'; end if;
   delete from public.vdo_travel_party where room=r.code and seen<stamp-90000 and seat<>0;
   if p_op='create' then mine:=0;
   else
     select n into mine from generate_series(1,2) n where not exists
       (select from public.vdo_travel_party where room=r.code and seat=n) order by n limit 1;
     if mine is null then raise exception 'Pair full'; end if;
   end if;
   insert into public.vdo_travel_party values(me,r.code,mine,coalesce(nullif(nickname,''),'Khách'),stamp);
   r.revision:=r.revision+1;
 end if;
 update public.vdo_travel_party set seen=stamp where owner=me;
 if p_op='leave' then
   delete from public.vdo_travel_party where owner=me;
   if not exists(select from public.vdo_travel_party where room=r.code) then
     delete from public.vdo_travel_rooms where code=r.code;
     return null;
   end if;
   r.revision:=r.revision+1;
 elsif p_op not in ('create','join','restore','sync') then
   if mine<>0 or (p_data->>'revision')::int is distinct from r.revision then raise exception 'Tour changed'; end if;
   if p_op='go' and r.phase in ('waiting','paused','stop') then
     if r.phase='waiting' and not exists(select from public.vdo_travel_party where room=r.code and seat>0 and seen>=stamp-20000)
       then raise exception 'Wait for friends'; end if;
     if r.phase='stop' then r.leg:=r.leg+1;r.elapsed:=0; end if;
     r.phase:='moving';r.anchor:=stamp;
   elsif p_op='pause' and r.phase='moving' then r.phase:='paused';
   elsif p_op='pace' and r.phase='moving' then
     r.pace:=case when r.pace=100 then 50 else 100 end;
   elsif p_op='give' and r.phase<>'done' then
     target:=(p_data->>'seat')::int;
     if not exists(select from public.vdo_travel_party where room=r.code and seat=target and seat>0 and seen>=stamp-20000)
       then raise exception 'Seat offline'; end if;
     update public.vdo_travel_party set seat=target-seat where room=r.code and seat in (0,target);
     mine:=target;
     if r.phase='moving' then r.phase:='paused'; end if;
   else raise exception 'Tour changed'; end if;
   r.revision:=r.revision+1;
 end if;
 -- On disconnect the former driver keeps the successor's passenger seat.
 select seen into driver_seen from public.vdo_travel_party where room=r.code and seat=0;
 if driver_seen is null or driver_seen<stamp-20000 then
   if r.phase='moving' then r.phase:='paused'; end if;
   select seat into target from public.vdo_travel_party where room=r.code and seat>0
     and (seen>=stamp-20000 or driver_seen is null) order by (seen>=stamp-20000) desc,seat limit 1;
   if target is not null then
     update public.vdo_travel_party set seat=target-seat where room=r.code and seat in (0,target);
     if mine=target then mine:=0; end if;
     r.revision:=r.revision+1;
   end if;
 end if;
 update public.vdo_travel_rooms set touched=stamp,pace=r.pace,leg=r.leg,phase=r.phase,elapsed=r.elapsed,
   revision=r.revision,anchor=r.anchor where code=r.code;
 if p_op='leave' then return null; end if;
 duration:=case when r.leg not in (0,last_leg) then 32000 when r.mode='air' then 48000 else 24000 end;
 return to_jsonb(r)||jsonb_build_object('mine',mine,'duration',duration,'members',(
   select jsonb_agg(jsonb_build_object('name',m.nickname,'seat',seat,'online',seen>=stamp-20000) order by seat)
   from public.vdo_travel_party m where room=r.code));
end $$;
revoke all on function public.vdo_travel(text,text,jsonb) from public,anon;
grant execute on function public.vdo_travel(text,text,jsonb) to authenticated;
select '202612220106_travel_party' as file,to_regprocedure('public.vdo_travel(text,text,jsonb)') is not null as found;

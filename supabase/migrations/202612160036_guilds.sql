-- 13.0 release, after 035.
begin;
create table if not exists vdo_private.guilds(
 id uuid primary key default gen_random_uuid(),
 code text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),12)),
 title text not null, week date, trips int not null default 0, lifetime int not null default 0
);
create table if not exists vdo_private.drivers(
 owner uuid primary key references auth.users(id) on delete cascade,
 guild uuid not null references vdo_private.guilds(id) on delete cascade,
 badge uuid unique not null default gen_random_uuid(), nickname text not null,
 joined timestamptz not null default clock_timestamp(),
 room uuid references public.vdo_rooms(id) on delete set null
);
create index if not exists guild_roster on vdo_private.drivers(guild,joined);
alter table vdo_private.guilds enable row level security;
alter table vdo_private.drivers enable row level security;
revoke all on vdo_private.guilds,vdo_private.drivers from public,anon,authenticated;

-- Only a new, settled freight trip can advance the counter. A rollback also rolls back this trigger.
create or replace function vdo_private.guild_trip() returns trigger language plpgsql set search_path='' as $$
declare monday date:=date_trunc('week',new.paid at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 update vdo_private.guilds set trips=case when week=monday then trips+1 else 1 end,
  week=monday,lifetime=lifetime+1 where id in
  (select guild from vdo_private.drivers where owner=any(new.members) group by guild having count(*)>=2);
 return new;
end $$;
revoke all on function vdo_private.guild_trip() from public,anon,authenticated;
create or replace trigger count_guild_trip after insert on public.vdo_freight
 for each row execute function vdo_private.guild_trip();

create or replace function public.vdo_guild(op text default 'read',arg text default null,nick text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); g vdo_private.guilds%rowtype; captain uuid; target uuid;
 monday date:=date_trunc('week',now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 if u is null then raise exception 'Login required'; end if;
 if op<>'read' then perform pg_advisory_xact_lock(hashtextextended(u::text,129)); end if;
 select * into g from vdo_private.guilds where id=(select guild from vdo_private.drivers where owner=u);
 if op in ('create','join') then
   if g.id is not null then raise exception 'Already a member'; end if;
   if nick is null or length(trim(nick)) not between 2 and 24 or nick~'[[:cntrl:]]' then raise exception 'Invalid name'; end if;
   if op='create' then
     if arg is null or length(trim(arg)) not between 3 and 32 or arg~'[[:cntrl:]]' then raise exception 'Invalid name'; end if;
     insert into vdo_private.guilds(title) values(trim(arg)) returning * into g;
   else
     select * into g from vdo_private.guilds where code=upper(trim(arg)) for update;
     if not found then raise exception 'Invalid code'; end if;
     if (select count(*) from vdo_private.drivers where guild=g.id)>=12 then raise exception 'Guild full'; end if;
   end if;
   insert into vdo_private.drivers(owner,guild,nickname) values(u,g.id,trim(nick));
 elsif op<>'read' then
   select * into strict g from vdo_private.guilds where id=g.id for update;
   if not exists(select from vdo_private.drivers where guild=g.id and owner=u) then raise exception 'No membership'; end if;
 end if;
 if g.id is null then return '{}'::jsonb; end if;
 select owner into captain from vdo_private.drivers where guild=g.id order by joined,badge limit 1;
 if op in ('kick','rotate') and captain<>u then raise exception 'Captain only'; end if;
 if op='leave' then
   delete from vdo_private.drivers where owner=u;
   delete from vdo_private.guilds where id=g.id and not exists(select from vdo_private.drivers where guild=g.id);
   return '{}'::jsonb;
 elsif op='kick' then
   delete from vdo_private.drivers where guild=g.id and badge=arg::uuid and owner<>u;
   if not found then raise exception 'Invalid member'; end if;
 end if;
 if op in ('kick','rotate') then
   update vdo_private.guilds set code=upper(left(replace(gen_random_uuid()::text,'-',''),12)) where id=g.id returning * into g;
 elsif op='share' then
   select r.id into strict target from public.vdo_rooms r join public.vdo_seats s on s.room=r.id and s.id=r.host
    where s.owner=u and s.seen>now()-interval '35 seconds' and r.invite is not null and r.id=arg::uuid;
   update vdo_private.drivers set room=target where owner=u;
 elsif op='hide' then
   update vdo_private.drivers set room=null where owner=u;
 elsif op not in ('create','join','read') then raise exception 'Unknown operation';
 end if;
 return jsonb_build_object('title',g.title,'captain',captain=u,'code',case when captain=u then g.code end,
  'trips',case when g.week=monday then g.trips else 0 end,'lifetime',g.lifetime,
  'members',(select jsonb_agg(jsonb_build_object('badge',d.badge,'name',d.nickname,'me',d.owner=u,'captain',d.owner=captain,
    'room',r.id,'invite',r.invite) order by d.joined,d.badge)
    from vdo_private.drivers d left join public.vdo_seats s on s.owner=d.owner and s.room=d.room and s.seen>now()-interval '35 seconds'
    left join public.vdo_rooms r on r.id=s.room and r.host=s.id and r.trip is null
    where d.guild=g.id));
end $$;
revoke all on function public.vdo_guild(text,text,text) from public,anon,authenticated;
grant execute on function public.vdo_guild(text,text,text) to authenticated;
commit;

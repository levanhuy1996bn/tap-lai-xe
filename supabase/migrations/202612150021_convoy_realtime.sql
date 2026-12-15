-- Phase 6.9.1. Run after 020. Only RPCs expose state, never the seat credentials.
begin;
create table public.vdo_rooms(
 id uuid primary key default gen_random_uuid(), invite uuid, topic uuid not null default gen_random_uuid(),
 host uuid, started timestamptz not null default clock_timestamp(), weather text not null default 'clear',
 goal jsonb, trip jsonb, chat jsonb not null default '[]', banned text[] not null default '{}'
);
create table public.vdo_seats(
 id uuid primary key default gen_random_uuid(), room uuid not null references public.vdo_rooms on delete cascade,
 owner uuid unique references auth.users on delete cascade, pin text not null unique,
 slot int not null check(slot between 0 and 3), unique(room,slot), nickname text not null,
 vehicle text not null, plate text not null, ready boolean not null default false,
 riding uuid references public.vdo_seats on delete set null, request uuid references public.vdo_seats on delete set null,
 seen timestamptz not null default clock_timestamp(), sampled timestamptz not null default clock_timestamp(),
 x float8 not null,z float8 not null,yaw float8 not null default -1.57079633,speed float8 not null default 0,
 metres float8 not null default 0, baseline float8 not null default 0, ranked boolean not null default false,
 last_chat timestamptz
);
create index vdo_seats_seen on public.vdo_seats(seen);
create table public.vdo_drivers(
 owner uuid primary key references auth.users on delete cascade,
 alias text unique not null default 'Tay lái '||upper(substr(gen_random_uuid()::text,1,8)),
 club text not null check(club in ('sea','forest','sun'))
);
create table public.vdo_mileage(
 owner uuid references public.vdo_drivers on delete cascade, day date, metres float8 not null, primary key(owner,day)
);
create table public.vdo_reports(
 room uuid, reporter uuid, subject uuid, reported timestamptz not null default clock_timestamp(), primary key(room,reporter,subject)
);
alter table public.vdo_rooms enable row level security;
alter table public.vdo_seats enable row level security;
alter table public.vdo_drivers enable row level security;
alter table public.vdo_mileage enable row level security;
alter table public.vdo_reports enable row level security;
revoke all on public.vdo_rooms,public.vdo_seats,public.vdo_drivers,public.vdo_mileage,public.vdo_reports from public,anon,authenticated;

-- A room capability is distinct from the shareable invite and rotates on removal.
-- Broadcast traffic is cosmetic. Actions, chat, rewards and ranking use the seat RPC.
create function public.vdo_topic_allowed(topic_name text) returns boolean language sql
stable security definer set search_path='' as $$
 select exists(select 1 from public.vdo_rooms r join public.vdo_seats s on s.room=r.id
   where 'vdo:'||r.topic::text=topic_name and s.owner is not distinct from auth.uid()
   and s.seen>now()-interval '35 seconds')
$$;
revoke all on function public.vdo_topic_allowed from public;
grant execute on function public.vdo_topic_allowed to anon,authenticated;
create policy vdo_room_receive on realtime.messages for select to authenticated,anon using
 (extension in ('broadcast','presence') and (select public.vdo_topic_allowed(realtime.topic())));
create policy vdo_room_send on realtime.messages for insert to authenticated,anon with check
 (extension in ('broadcast','presence') and (select public.vdo_topic_allowed(realtime.topic())));

create function public.vdo_board() returns jsonb language sql stable security definer set search_path='' as $$
 with period as (select (now() at time zone 'UTC')::date d), top_drivers as (
 select alias,club,floor(sum(metres))::bigint metres,
 floor(coalesce(sum(metres) filter(where day=d),0))::bigint today
 from public.vdo_mileage join public.vdo_drivers using(owner) cross join period
 where day>=date_trunc('month',d::timestamp)::date and day<=d
 group by alias,club order by metres desc,alias limit 10)
 select jsonb_build_object('season',to_char(d,'YYYY-MM'),'weekend',extract(isodow from d)>5,
 'goal',case when extract(isodow from d)>5 then 3000 else 1000 end,
 'leaders',coalesce((select jsonb_agg(to_jsonb(t)) from top_drivers t),'[]')) from period
$$;
revoke all on function public.vdo_board from public;
grant execute on function public.vdo_board to anon,authenticated;

create function public.vdo_convoy(p_op text,p_room uuid,p_session uuid,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 pin_hash text:=encode(sha256(convert_to(p_session::text,'UTF8')),'hex');
 r public.vdo_rooms%rowtype;
 s public.vdo_seats%rowtype;
 peer public.vdo_seats%rowtype;
 stamp timestamptz:=clock_timestamp();
 today date:=(stamp at time zone 'UTC')::date;
 cutoff timestamptz:=stamp-interval '35 seconds';
 joining boolean:=p_op in ('public','private','link');
 seat_no int;
 expired int;
 elapsed float8;
 moved float8;
 px float8; pz float8; v float8;
 origin_x float8; origin_z float8;
 dest jsonb;
 destinations jsonb;
 crew uuid[];
 accounts uuid[];
 reward int;
 idx int;
 ranking jsonb;
begin
 if p_session is null or p_op is null or p_data is null or pg_column_size(p_data)>4096 then raise exception 'Invalid session'; end if;
 if joining then
   perform pg_advisory_xact_lock(691021);
   delete from public.vdo_rooms a where a.started<cutoff and not exists
     (select 1 from public.vdo_seats m where m.room=a.id and m.seen>cutoff);
   if u is not null then
     delete from public.vdo_seats where owner=u and seen<=cutoff;
     if exists(select 1 from public.vdo_seats where owner=u) then raise exception 'Already joined'; end if;
   end if;
   if p_op='link' then
     select * into strict r from public.vdo_rooms where id=p_room for update;
     if r.invite is not null and r.invite::text is distinct from p_data->>'invite' then raise exception 'Invalid invite'; end if;
   elsif p_op='public' then
     select * into r from public.vdo_rooms a where a.invite is null and a.trip is null
       and not (coalesce(u::text,pin_hash)=any(a.banned))
       and (select count(*) from public.vdo_seats m where m.room=a.id and m.seen>cutoff)<4
       order by started limit 1 for update;
   end if;
   if r.id is null then
     insert into public.vdo_rooms(invite) values(case when p_op='private' then gen_random_uuid() end) returning * into r;
   end if;
 else
   select * into strict r from public.vdo_rooms where id=p_room for update;
   select * into strict s from public.vdo_seats where room=r.id and pin=pin_hash and owner is not distinct from u and seen>cutoff;
 end if;
 delete from public.vdo_seats where room=r.id and seen<=cutoff;
 get diagnostics expired=row_count;
 if joining then
   if coalesce(u::text,pin_hash)=any(r.banned) then raise exception 'Access denied'; end if;
   select n into seat_no from generate_series(0,3) n where not exists
     (select 1 from public.vdo_seats m where m.room=r.id and m.slot=n) order by n limit 1;
   if seat_no is null then raise exception 'Room full'; end if;
   if (p_data->>'vehicle' in ('xforce','vf3','bmw-330i')) is not true then raise exception 'Invalid vehicle'; end if;
   insert into public.vdo_seats(room,owner,pin,slot,nickname,vehicle,plate,x,z)
     values(r.id,u,pin_hash,seat_no,coalesce(nullif(left(trim(p_data->>'name'),22),''),'Tài xế '||(seat_no+1)),p_data->>'vehicle',
       case when p_data->>'plate' ~ '^[0-9]{2}[A-Z]{1,2}[0-9]?-[0-9]{3}[.][0-9]{2}$' then p_data->>'plate' else '' end,
       7+seat_no*8,2) returning * into s;
   if u is not null and p_data->>'club' in ('sea','forest','sun') then
     insert into public.vdo_drivers(owner,club) values(u,p_data->>'club') on conflict(owner) do nothing;
     update public.vdo_seats set ranked=true where id=s.id;
   end if;
 elsif p_op='leave' then
   delete from public.vdo_seats where id=s.id;
   expired:=expired+1;
 else
   update public.vdo_seats set seen=stamp where id=s.id;
   if p_data ? 'id' then select * into peer from public.vdo_seats where room=r.id and id=(p_data->>'id')::uuid and id<>s.id; end if;
   if p_op='sync' then
     if s.riding is null then
       px:=(p_data->>'x')::float8; pz:=(p_data->>'z')::float8; v:=(p_data->>'speed')::float8;
       elapsed:=extract(epoch from stamp-s.sampled);
       moved:=sqrt((px-s.x)^2+(pz-s.z)^2);
       if (abs(px)<10000000 and abs(pz)<10000000 and abs(v)<=50 and abs((p_data->>'yaw')::float8)<100000
           and moved<=least(35,elapsed)*42+3) is not true then raise exception 'Invalid movement'; end if;
       moved:=least(moved,22.4*greatest(elapsed,0),112);
       update public.vdo_seats set x=px,z=pz,speed=v,yaw=(p_data->>'yaw')::float8,
          sampled=stamp,metres=metres+moved where id=s.id;
       update public.vdo_seats set x=px,z=pz,speed=v,yaw=(p_data->>'yaw')::float8,sampled=stamp where riding=s.id;
       if s.ranked and moved>0 then
         insert into public.vdo_mileage values(u,today,moved)
         on conflict(owner,day) do update set metres=public.vdo_mileage.metres+excluded.metres;
       end if;
     end if;
   elsif p_op='resume' then null;
   elsif p_op='chat' and length(trim(p_data->>'text')) between 1 and 160 and
     (s.last_chat is null or stamp-s.last_chat>=interval '1 second') then
     if jsonb_array_length(r.chat)>=20 then r.chat:=r.chat-0; end if;
     r.chat:=r.chat||jsonb_build_array(jsonb_build_object('id',s.id,'name',s.nickname,'text',trim(p_data->>'text')));
     update public.vdo_seats set last_chat=stamp where id=s.id;
   elsif p_op='report' and peer.id is not null then
     insert into public.vdo_reports(room,reporter,subject) values(r.id,s.id,peer.id) on conflict do nothing;
   elsif p_op='forget' and u is not null then
     delete from public.vdo_drivers where owner=u;
     update public.vdo_seats set ranked=false where id=s.id;
   elsif p_op='ready' and s.riding is null and r.trip is null then
     update public.vdo_seats set ready=not ready where id=s.id;
   elsif p_op='cancelRide' then update public.vdo_seats set request=null where id=s.id;
   elsif p_op='unseat' and abs(s.speed)<.1 then
     update public.vdo_seats set riding=null,speed=0,sampled=stamp where room=r.id and (id=s.id or riding=s.id);
   elsif p_op in ('askRide','allowRide') and peer.id is not null and s.riding is null and peer.riding is null
     and abs(s.speed)<.1 and abs(peer.speed)<.1 and (peer.x-s.x)^2+(peer.z-s.z)^2<=225
     and not exists(select 1 from public.vdo_seats where riding in (s.id,peer.id)) then
     if p_op='askRide' then update public.vdo_seats set request=peer.id where id=s.id;
     elsif peer.request=s.id and not coalesce((r.trip->'ids') ? peer.id::text,false) then
       update public.vdo_seats set riding=s.id,request=null,ready=false,x=s.x,z=s.z,yaw=s.yaw where id=peer.id;
       update public.vdo_seats set request=null where id=s.id;
     else raise exception 'Consent required'; end if;
   elsif p_op='rescue' and abs(s.speed)<.1 and s.riding is null and r.trip is null
     and not exists(select 1 from public.vdo_seats where riding=s.id) then
     update public.vdo_seats set x=7+slot*8,z=2,yaw=-1.57079633,speed=0,sampled=stamp where id=s.id;
   elsif r.host<>s.id then raise exception 'Host only';
   elsif p_op='kick' and peer.id is not null then
     r.banned:=array_append(r.banned,coalesce(peer.owner::text,peer.pin));
     delete from public.vdo_seats where id=peer.id;
     expired:=expired+1;
   elsif p_op='weather' and p_data->>'value' in ('clear','fog','rain','snow') then r.weather:=p_data->>'value';
   elsif p_op='goal' and r.trip is null and ((p_data->>'x')::float8-s.x)^2+((p_data->>'z')::float8-s.z)^2<=25000000 then
     r.goal:=jsonb_build_object('x',(p_data->>'x')::float8,'z',(p_data->>'z')::float8);
   elsif p_op='endTrip' then r.goal:=null;r.trip:=null;
   elsif p_op in ('freight','tour') and r.trip is null and s.ready and s.riding is null then
     select array_agg(id order by id),array_agg(owner order by id) into crew,accounts
       from public.vdo_seats where room=r.id and ready and riding is null;
     if cardinality(crew)<2 or exists(select 1 from public.vdo_seats where id=any(crew)
       and (abs(speed)>=.1 or (x-s.x)^2+(z-s.z)^2>14400 or stamp-seen>interval '10 seconds')) then raise exception 'Crew not ready'; end if;
     destinations:=p_data->'stops';
     if jsonb_array_length(destinations) is distinct from (case when p_op='tour' then 3 else 1 end) then raise exception 'Invalid route'; end if;
     origin_x:=s.x;origin_z:=s.z;
     for dest in select value from jsonb_array_elements(destinations) loop
       px:=(dest->>'x')::float8;pz:=(dest->>'z')::float8;
       if (jsonb_typeof(dest->'x')='number' and jsonb_typeof(dest->'z')='number' and
         sqrt((px-origin_x)^2+(pz-origin_z)^2) between (case when p_op='tour' then 200 else 460 end) and 850) is not true
         then raise exception 'Invalid route'; end if;
       origin_x:=px;origin_z:=pz;
     end loop;
     reward:=case when p_op='freight' and array_position(accounts,null) is null then 554400/cardinality(crew) else 0 end;
     if reward>0 and exists(select 1 from public.vdo_freight where members && accounts and paid>=stamp-interval '10 minutes') then raise exception 'Reward cooldown'; end if;
     r.trip:=jsonb_build_object('id',gen_random_uuid(),'ids',crew,'type',p_op,'stops',destinations,'index',0,
       'total',jsonb_array_length(destinations),'stage','driving','share',reward,'since',stamp);
     r.goal:=destinations->0;
     update public.vdo_seats set baseline=metres where id=any(crew);
   else raise exception 'Action unavailable'; end if;
 end if;
 if expired>0 then r.topic:=gen_random_uuid(); end if;
 if not exists(select 1 from public.vdo_seats where id=r.host) then
   select id into r.host from public.vdo_seats where room=r.id order by slot limit 1;
 end if;
 if r.host is null then delete from public.vdo_rooms where id=r.id; return '{}'::jsonb; end if;
 if r.trip->>'stage'='driving' then
   select array_agg(value::uuid) into crew from jsonb_array_elements_text(r.trip->'ids');
   if (select count(*) from public.vdo_seats where room=r.id and id=any(crew))<>cardinality(crew) then
     r.trip:=null;r.goal:=null;
   elsif stamp-(r.trip->>'since')::timestamptz>=(case when r.trip->>'type'='tour' then interval '8 seconds' else interval '18 seconds' end)
     and not exists(select 1 from public.vdo_seats where id=any(crew) and
       (stamp-seen>interval '10 seconds' or abs(speed)>=.1 or riding is not null or
       (x-(r.goal->>'x')::float8)^2+(z-(r.goal->>'z')::float8)^2>=144 or
       metres-baseline<(case when r.trip->>'type'='tour' then 180 else 400 end))) then
     idx:=(r.trip->>'index')::int+1;
     if idx<(r.trip->>'total')::int then
       r.trip:=r.trip||jsonb_build_object('index',idx,'since',stamp);
       r.goal:=r.trip->'stops'->idx;
       update public.vdo_seats set baseline=metres where id=any(crew);
     else
       if (r.trip->>'share')::int>0 then
         select array_agg(owner order by owner) into accounts from public.vdo_seats where id=any(crew);
         perform public.vdo_freight_pay((r.trip->>'id')::uuid,accounts);
       end if;
       r.trip:=r.trip||jsonb_build_object('stage','done');
       update public.vdo_seats set ready=false where room=r.id;
     end if;
   end if;
 end if;
 update public.vdo_rooms set host=r.host,topic=r.topic,banned=r.banned,weather=r.weather,goal=r.goal,trip=r.trip,chat=r.chat
   where id=r.id and (host,topic,banned,weather,goal,trip,chat) is distinct from (r.host,r.topic,r.banned,r.weather,r.goal,r.trip,r.chat);
 if p_op='leave' then return '{}'::jsonb; end if;
 select * into strict s from public.vdo_seats where id=s.id;
 if s.ranked then
   select jsonb_build_object('alias',d.alias,'club',d.club,'today',floor(coalesce(sum(m.metres) filter(where m.day=today),0)),
      'metres',floor(coalesce(sum(m.metres),0)),'goal',case when extract(isodow from today)>5 then 3000 else 1000 end)
     into ranking from public.vdo_drivers d left join public.vdo_mileage m on m.owner=d.owner and m.day>=date_trunc('month',today::timestamp)::date
     where d.owner=u group by d.alias,d.club;
 end if;
 return jsonb_build_object('room',r.id,'topic','vdo:'||r.topic,'invite',r.invite,'me',s.id,'slot',s.slot,'ranking',ranking,
   'start',floor(extract(epoch from r.started)*1000),'team',jsonb_build_object('host',r.host,'goal',r.goal,'weather',r.weather,
   'rewards',true,'trip',r.trip,'members',(select jsonb_agg(jsonb_build_object(
     'id',id,'name',nickname,'vehicle',vehicle,'plate',plate,'account',owner is not null,'ready',ready,'riding',riding,
     'request',request,'away',stamp-seen>interval '10 seconds','arrived',coalesce(abs(speed)<.1 and
     (x-(r.goal->>'x')::float8)^2+(z-(r.goal->>'z')::float8)^2<144,false),'x',x,'z',z,'yaw',yaw) order by slot)
     from public.vdo_seats where room=r.id)),'chat',r.chat);
end $$;
revoke all on function public.vdo_convoy from public;
grant execute on function public.vdo_convoy to anon,authenticated;
commit;

select '021' as version, to_regclass('public.vdo_rooms') as rooms,
  to_regprocedure('public.vdo_convoy(text,uuid,uuid,jsonb)') as convoy,
  to_regprocedure('public.vdo_board()') as leaderboard;

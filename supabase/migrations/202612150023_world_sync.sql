-- Phases 7.9 and 8.0. Apply after 022.
begin;
alter table public.vdo_rooms add column if not exists region text;
create table if not exists public.vdo_avoid(
 owner uuid references auth.users on delete cascade,
 subject uuid references auth.users on delete cascade,
 ticket uuid not null unique default gen_random_uuid(), label text not null,
 primary key(owner,subject), check(owner<>subject)
);
alter table public.vdo_avoid enable row level security;
revoke all on public.vdo_avoid from public,anon,authenticated;
create or replace function public.vdo_excluded(room_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.vdo_seats s join public.vdo_avoid b
 on (b.owner=auth.uid() and b.subject=s.owner) or (b.owner=s.owner and b.subject=auth.uid())
 where s.room=room_id and s.seen>now()-interval '35 seconds')
$$;
revoke all on function public.vdo_excluded from public,anon,authenticated;

create or replace function public.vdo_worlds(p_restore uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if p_restore is not null then delete from public.vdo_avoid where owner=auth.uid() and ticket=p_restore; end if;
 return jsonb_build_object(
 'counts',coalesce((select jsonb_object_agg(region,n) from (
   select r.region,count(*) n from public.vdo_rooms r join public.vdo_seats s on r.id=s.room
   where r.region is not null and r.trip is null and s.seen>now()-interval '35 seconds'
     and not public.vdo_excluded(r.id)
   group by r.region) zones),'{}'),
 'avoid',coalesce((select jsonb_agg(jsonb_build_object('ticket',ticket,'name',label) order by label)
   from public.vdo_avoid where owner=auth.uid()),'[]'));
end $$;
revoke all on function public.vdo_worlds from public;
grant execute on function public.vdo_worlds to anon,authenticated;

create or replace function public.vdo_share(n integer) returns integer language sql immutable set search_path='' as $$
  select case n when 2 then 277200 when 3 then 240000 when 4 then 220000 end
$$;
revoke all on function public.vdo_share from public,anon,authenticated;
create or replace function public.vdo_freight_pay(p_trip uuid,p_members uuid[])
returns int language plpgsql security definer set search_path='' as $$
declare
 share int;
 ids uuid[];
begin
 select array_agg(distinct id order by id) into ids from unnest(p_members) as t(id) where id is not null;
 if (cardinality(ids) between 2 and 4 and cardinality(ids)=cardinality(p_members)) is not true then
   raise exception 'Invalid crew';
 end if;
 share:=public.vdo_share(cardinality(ids));
 insert into public.vdo_freight(trip,members) values(p_trip,ids) on conflict do nothing;
 if not found then
   if not exists(select 1 from public.vdo_freight where trip=p_trip and members=ids) then raise exception 'Crew mismatch'; end if;
   return coalesce((select amount from public.vdo_ledger where request_id=p_trip and owner=ids[1] and action='freight'),share);
 end if;
 insert into public.vdo_profiles(owner) select unnest(ids) on conflict do nothing;
 perform 1 from public.vdo_profiles where owner=any(ids) order by owner for update;
 if exists(select 1 from public.vdo_freight where trip<>p_trip and members && ids and paid>=clock_timestamp()-interval '10 minutes')
   then raise exception 'Reward cooldown'; end if;
 insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
   select owner,revision+1,p_trip,'freight','convoy',share from public.vdo_profiles where owner=any(ids);
 update public.vdo_profiles set balance=balance+share,revision=revision+1,changed_at=clock_timestamp() where owner=any(ids);
 return share;
end $$;
revoke all on function public.vdo_freight_pay from public,anon,authenticated;
grant execute on function public.vdo_freight_pay to service_role;

create or replace function public.vdo_convoy(p_op text,p_room uuid,p_session uuid,p_data jsonb default '{}')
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
 zone text:=case when p_op='world' then p_data->>'region' end;
 joining boolean:=p_op in ('world','public','private','link');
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
   if p_op='world' and (zone in ('city','plains','coast','industry','highlands','steppe','desert')) is not true then
     raise exception 'Invalid region';
   end if;
   perform pg_advisory_xact_lock(691021);
   delete from public.vdo_rooms a where a.started<cutoff and not exists
     (select 1 from public.vdo_seats m where m.room=a.id and m.seen>cutoff);
   if u is not null then
     update public.vdo_rooms set topic=gen_random_uuid() where id in
       (select room from public.vdo_seats where owner=u and seen<=cutoff);
     delete from public.vdo_seats where owner=u and seen<=cutoff;
     if exists(select 1 from public.vdo_seats where owner=u) then raise exception 'Already joined'; end if;
   end if;
   if p_op='link' then
     select * into strict r from public.vdo_rooms where id=p_room for update;
     if r.invite is not null and r.invite::text is distinct from p_data->>'invite' then raise exception 'Invalid invite'; end if;
     if public.vdo_excluded(r.id) then raise exception 'Access denied'; end if;
   elsif p_op in ('public','world') then
     select * into r from public.vdo_rooms a where a.invite is null and a.trip is null
       and a.region is not distinct from zone and not public.vdo_excluded(a.id)
       and not (coalesce(u::text,pin_hash)=any(a.banned))
       and (select count(*) from public.vdo_seats m where m.room=a.id and m.seen>cutoff)<4
       order by started limit 1 for update;
   end if;
   if r.id is null then
     insert into public.vdo_rooms(region,invite) values(zone,case when p_op='private' then gen_random_uuid() end) returning * into r;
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
           and elapsed>0 and moved<=least(35,elapsed)*39+least(3,elapsed*2)) is not true then raise exception 'Invalid movement'; end if;
       -- Never turn repeated sub-second sync calls into unbounded ranked mileage.
       -- A car stopped at both samples needs time to accelerate and brake.
       moved:=least(moved,22.4*elapsed,112,
         elapsed*(abs(v)+abs(s.speed))/2+4*elapsed*elapsed);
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
   elsif p_op='avoid' and peer.owner is not null and u is not null then
     insert into public.vdo_avoid(owner,subject,label) values(u,peer.owner,peer.nickname)
       on conflict(owner,subject) do nothing;
     update public.vdo_seats set request=null where (id=s.id and request=peer.id) or (id=peer.id and request=s.id);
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
     and not exists(select 1 from public.vdo_avoid b where (b.owner=u and b.subject=peer.owner) or (b.owner=peer.owner and b.subject=u))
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
     reward:=case when p_op='freight' and array_position(accounts,null) is null then public.vdo_share(cardinality(crew)) else 0 end;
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
         r.trip:=r.trip||jsonb_build_object('share',public.vdo_freight_pay((r.trip->>'id')::uuid,accounts));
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
   'region',r.region,'rewards',true,'trip',r.trip,'members',(select jsonb_agg(jsonb_build_object(
     'id',id,'avoided',exists(select 1 from public.vdo_avoid b where b.owner=u and b.subject=vdo_seats.owner),'name',nickname,'vehicle',vehicle,'plate',plate,'account',owner is not null,'ready',ready,'riding',riding,
     'request',request,'away',stamp-seen>interval '10 seconds','arrived',coalesce(abs(speed)<.1 and
     (x-(r.goal->>'x')::float8)^2+(z-(r.goal->>'z')::float8)^2<144,false),'x',x,'z',z,'yaw',yaw) order by slot)
     from public.vdo_seats where room=r.id)),'chat',r.chat);
end $$;
revoke all on function public.vdo_convoy from public;
grant execute on function public.vdo_convoy to anon,authenticated;

-- Only non-currency progress crosses this interface. The career ledger
-- continues to accept actions exclusively through vdo_career.
create table if not exists public.vdo_cloud(
 owner uuid references auth.users on delete cascade,
 field text not null, value jsonb not null, revision bigint not null,
 primary key(owner,field)
);
alter table public.vdo_cloud enable row level security;
revoke all on public.vdo_cloud from public,anon,authenticated;
create or replace function public.vdo_sync(p_owner uuid,p_patch jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 k text; item jsonb; val jsonb; old public.vdo_cloud%rowtype;
 conflicts text[]:='{}'; valid boolean;
begin
 if u is null or u is distinct from p_owner then raise exception 'Invalid owner'; end if;
 if jsonb_typeof(p_patch) is distinct from 'object' or length(p_patch::text)>8192 then raise exception 'Invalid patch'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,80));
 for k,item in select * from jsonb_each(p_patch) loop
   val:=item->'value';
   if k='shirt' then
     valid:=val in ('0'::jsonb,'1'::jsonb,'2'::jsonb,'3'::jsonb);
   elsif k='look' then
     valid:=jsonb_typeof(val)='object' and val-array['skin','hair','pants','accessory']='{}'
       and val ?& array['skin','hair','pants','accessory']
       and not exists(select 1 from jsonb_each(val) f where jsonb_typeof(f.value)<>'number'
          or f.value::text !~ '^[0-3]$' or (f.key='hair' and f.value='3'));
   elsif k in ('souvenirs','stamps') then
     valid:=jsonb_typeof(val)='object' and val-array['city','plains','coast','industry','highlands','steppe','desert','market','shop']='{}'
       and (k='souvenirs' or not val ?| array['market','shop'])
       and not exists(select 1 from jsonb_each(val) f where f.value<>'true');
   elsif k in ('care:xforce','care:vf3','care:truck-c1','care:bmw-330i','care:manual') then
     valid:=jsonb_typeof(val)='object' and val-array['dirt','tyres','pads']='{}'
       and val ?& array['dirt','tyres','pads']
       and not exists(select 1 from jsonb_each(val) f where jsonb_typeof(f.value)<>'number'
          or (f.value::text)::numeric not between 0 and 100);
   else raise exception 'Unsupported field'; end if;
   if valid is not true or jsonb_typeof(item->'revision') is distinct from 'number' then raise exception 'Invalid value'; end if;
   select * into old from public.vdo_cloud where owner=u and field=k;
   if k in ('souvenirs','stamps') then
     val:=coalesce(old.value,'{}')||val;
   elsif old.value is distinct from val and (item->>'revision')::bigint<>coalesce(old.revision,0) then
     conflicts:=array_append(conflicts,k);continue;
   end if;
   if old.value is distinct from val then
     insert into public.vdo_cloud values(u,k,val,coalesce(old.revision,0)+1)
       on conflict(owner,field) do update set value=excluded.value,revision=excluded.revision;
   end if;
 end loop;
 return jsonb_build_object('conflicts',conflicts,'fields',coalesce((select jsonb_object_agg(field,
   jsonb_build_object('value',value,'revision',revision)) from public.vdo_cloud where owner=u),'{}'));
end $$;
revoke all on function public.vdo_sync from public,anon;
grant execute on function public.vdo_sync to authenticated;
commit;
select '023' as version,to_regclass('public.vdo_cloud') as cloud,
 to_regclass('public.vdo_avoid') as blocks,to_regprocedure('public.vdo_worlds(uuid)') as worlds;

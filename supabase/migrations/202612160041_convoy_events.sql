-- After 040. Guild credits are not convertible to career money.
begin;
alter table vdo_private.guilds add column if not exists credits int not null default 0,
 add column if not exists fleet text[] not null default '{}';
alter table public.vdo_seats add column if not exists guild_car boolean not null default false,
 add column if not exists proposal jsonb;

create or replace function vdo_private.guild_trip() returns trigger language plpgsql set search_path='' as $$
declare monday date:=date_trunc('week',new.paid at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 update vdo_private.guilds set
  credits=credits+1+case when week=monday and trips=2 then 2 else 0 end,
  trips=case when week=monday then trips+1 else 1 end, week=monday,lifetime=lifetime+1
 where id in (select guild from vdo_private.drivers where owner=any(new.members) group by guild having count(*)>=2);
 return new;
end $$;

do $guild$
declare src text:=pg_get_functiondef('public.vdo_guild'::regproc);
begin
 if position('guild garage 041' in src)>0 then return; end if;
 if position('elsif op=''share'' then' in src)=0 or position('''members'',(select' in src)=0 then raise exception 'Check 036'; end if;
 src:=replace(src,'elsif op=''share'' then',$body$elsif op='unlock' then
   -- guild garage 041
   if captain<>u then raise exception 'Captain only'; end if;
   if (arg in ('vf3','xforce','bmw-330i') and not(arg=any(g.fleet))) is not true then raise exception 'Invalid vehicle'; end if;
   update vdo_private.guilds set fleet=array_append(fleet,arg),
     credits=credits-case arg when 'vf3' then 1 when 'xforce' then 3 else 5 end
     where id=g.id and credits>=case arg when 'vf3' then 1 when 'xforce' then 3 else 5 end returning * into g;
   if not found then raise exception 'Insufficient credits'; end if;
 elsif op='share' then$body$);
 src:=replace(src,'''members'',(select',$body$'credits',g.credits,'fleet',g.fleet,
   'board',(select jsonb_agg(jsonb_build_object('title',t.title,'mine',t.id=g.id,'trips',t.trips) order by t.trips desc,t.id)
      from (select id,title,trips from vdo_private.guilds where week=monday and trips>0 order by trips desc,id limit 10) t),
   'members',(select$body$);
 execute src;
end $guild$;

do $migration$
declare src text:=pg_get_functiondef('public.vdo_convoy'::regproc);
 patch record;
begin
 if position('room activities 041' in src)>0 then return; end if;
 if position('personal plates 030' in src)=0 then raise exception 'Check 030'; end if;
 for patch in select * from (values
 ($a$   if u is not null and p_data->>'club'$a$,$b$   -- room activities 041
   if p_data->>'guildCar'='true' then
     if not exists(select from vdo_private.drivers d join vdo_private.guilds g on g.id=d.guild
       where d.owner=u and s.vehicle=any(g.fleet)) then raise exception 'Locked guild car'; end if;
     update public.vdo_seats set guild_car=true,plate='' where id=s.id;
   end if;
   if u is not null and p_data->>'club'$b$),
 ($a$'request',request,'away'$a$,$b$'guildCar',guild_car,'proposal',case when (proposal->>'until')::timestamptz>stamp then proposal end,
     'request',request,'away'$b$),
 ($a$   elsif p_op='cancelRide' then$a$,$b$   elsif p_op='dismiss' then
     update public.vdo_seats set proposal=null where id=s.id or (id=peer.id and proposal->>'to'=s.id::text);
   elsif p_op in ('inviteRide','takeSeat','hand','shake') and peer.id is not null and r.trip is null
     and s.riding is null and peer.riding is null and abs(s.speed)<.1 and abs(peer.speed)<.1
     and (peer.x-s.x)^2+(peer.z-s.z)^2<=225 and stamp-peer.seen<interval '10 seconds'
     and not exists(select from public.vdo_seats where riding in (s.id,peer.id))
     and not exists(select from public.vdo_avoid b where (b.owner=u and b.subject=peer.owner) or (b.owner=peer.owner and b.subject=u)) then
     if p_op in ('inviteRide','hand') and (s.last_chat is null or stamp-s.last_chat>=interval '2 seconds') then
       update public.vdo_seats set last_chat=stamp,proposal=jsonb_build_object('to',peer.id,'kind',p_op,'until',stamp+interval '20 seconds') where id=s.id;
     elsif peer.proposal->>'to'=s.id::text and (peer.proposal->>'until')::timestamptz>stamp then
       if p_op='takeSeat' and peer.proposal->>'kind'='inviteRide' then
         update public.vdo_seats set riding=peer.id,ready=false,x=peer.x,z=peer.z,yaw=peer.yaw where id=s.id;
         update public.vdo_seats set request=null,proposal=null where id in (s.id,peer.id);
       elsif p_op='shake' and peer.proposal->>'kind'='hand' then
         update public.vdo_seats set proposal=jsonb_build_object('kind','shake','to',case when id=s.id then peer.id else s.id end,
          'until',stamp+interval '4 seconds') where id in (s.id,peer.id);
       else raise exception 'Consent required'; end if;
     else raise exception 'Consent required'; end if;
   elsif p_op='cancelRide' then$b$),
 ($a$   elsif r.host<>s.id then$a$,$b$   elsif p_op='score' and r.trip->>'stage'='contest' and (r.trip->'ids') ? s.id::text
     and not ((r.trip->'scores') ? s.id::text) and s.riding is null and abs(s.speed)<.1 then
     if r.trip->>'type'='expo' and peer.id is not null and (r.trip->'ids') ? peer.id::text then
       r.trip:=jsonb_set(r.trip,array['scores',s.id::text],to_jsonb(peer.id));
     elsif r.trip->>'type' in ('parking','timed') then
       moved:=sqrt((s.x-(r.goal->>'x')::float8)^2+(s.z-(r.goal->>'z')::float8)^2);
       elapsed:=extract(epoch from stamp-(r.trip->>'since')::timestamptz);
       if r.trip->>'type'='parking' and moved<=6 then
         r.trip:=jsonb_set(r.trip,array['scores',s.id::text],to_jsonb(round(moved*100)));
       elsif r.trip->>'type'='timed' and elapsed>=8 and moved<=12 and s.metres-s.baseline>=160 then
         r.trip:=jsonb_set(r.trip,array['scores',s.id::text],to_jsonb(round(elapsed*100)/100));
       else raise exception 'Not at finish'; end if;
     else raise exception 'Invalid vote'; end if;
   elsif r.host<>s.id then$b$),
 ($a$   elsif p_op='endTrip' then$a$,$b$   elsif p_op in ('parking','timed','expo') and r.trip is null and s.ready and s.riding is null then
     select array_agg(id order by slot) into crew from public.vdo_seats where room=r.id and ready and riding is null;
     if coalesce(cardinality(crew),0)<2 or exists(select from public.vdo_seats where id=any(crew)
       and (abs(speed)>=.1 or (x-s.x)^2+(z-s.z)^2>14400 or stamp-seen>interval '10 seconds')) then raise exception 'Crew not ready'; end if;
     if p_op='expo' then r.goal:=null;
     elsif r.goal is null or exists(select from public.vdo_seats where id=any(crew)
       and sqrt((x-(r.goal->>'x')::float8)^2+(z-(r.goal->>'z')::float8)^2) not between
         (case when p_op='timed' then 200 else 10 end) and 5000) then raise exception 'Select finish'; end if;
     r.trip:=jsonb_build_object('id',gen_random_uuid(),'type',p_op,'stage','contest','scores','{}'::jsonb,'ids',crew,'since',stamp,'share',0);
     update public.vdo_seats set baseline=metres where id=any(crew);
   elsif p_op='endTrip' then$b$),
 ($a$   elsif p_op in ('freight','tour')$a$,$b$   elsif p_op in ('freight','tour','crossCountry')$b$),
 ($a$case when p_op='tour' then 3 else 1 end$a$,$b$case when p_op='tour' then 3 when p_op='crossCountry' then 7 else 1 end$b$),
 ($a$case when p_op='tour' then 200$a$,$b$case when p_op in ('tour','crossCountry') then 200$b$),
 ($a$r.trip->>'type'='tour'$a$,$b$r.trip->>'type' in ('tour','crossCountry')$b$),
 ($a$ if r.trip->>'stage'='driving' then$a$,$b$ if r.trip->>'stage'='contest' then
   select array_agg(value::uuid) into crew from jsonb_array_elements_text(r.trip->'ids');
   if (select count(*) from public.vdo_seats where room=r.id and id=any(crew))<>cardinality(crew) then
     r.trip:=null;r.goal:=null;
   elsif not exists(select from unnest(crew) as entry(id) where not ((r.trip->'scores') ? entry.id::text)) then
     r.trip:=r.trip||'{"stage":"done"}'::jsonb;
     update public.vdo_seats set ready=false where room=r.id;
   end if;
 end if;
 if r.trip->>'stage'='driving' then$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing room clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;
select '041' as version,
 position('room activities 041' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as events_ready,
 position('guild garage 041' in pg_get_functiondef('public.vdo_guild'::regproc))>0 as guild_ready;

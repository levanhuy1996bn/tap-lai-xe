-- After 043. Keep four seats per room. Membership changes use the existing room lock.
begin;
alter table vdo_private.drivers add column if not exists work_week date,
 add column if not exists deliveries integer not null default 0;

do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_convoy'::regproc);
 patch record;
begin
 if position('online 044' in src)>0 then return; end if;
 if position('room activities 041' in src)=0 then raise exception 'Missing 041'; end if;
 for patch in select * from (values
 ($a$elsif p_op='chat' and length$a$,$b$-- online 044
   elsif p_op in ('chat','nearChat') and length$b$),
 ($a$'text',trim(p_data->>'text')));$a$,$b$'text',trim(p_data->>'text')) ||
       case when p_op='nearChat' then jsonb_build_object('nearby',true,'audience',
         (select jsonb_agg(t.id) from public.vdo_seats t where t.room=r.id and
           (t.id=s.id or (stamp-t.seen<interval '10 seconds' and (t.x-s.x)^2+(t.z-s.z)^2<=2500
             and not exists(select from public.vdo_avoid b where (b.owner=u and b.subject=t.owner)
               or (b.owner=t.owner and b.subject=u))))))
         else '{}'::jsonb end);$b$),
 ($a$'chat',r.chat);$a$,$b$'chat',coalesce((select jsonb_agg(msg-'audience' order by ord)
    from jsonb_array_elements(r.chat) with ordinality as messages(msg,ord)
    where not (msg ? 'audience') or (msg->'audience') ? s.id::text),'[]'::jsonb));$b$),
 ($a$and not exists(select 1 from public.vdo_seats where riding in (s.id,peer.id)) then$a$,
  $b$and r.trip is null and stamp-peer.seen<interval '10 seconds'
     and not exists(select from public.vdo_seats where riding=case when p_op='askRide' then s.id else peer.id end)
     and (select count(*) from public.vdo_seats where riding=case when p_op='askRide' then peer.id else s.id end)<3 then$b$),
 ($a$and not exists(select from public.vdo_seats where riding in (s.id,peer.id))$a$,
  $b$and not exists(select from public.vdo_seats where riding=case when p_op='inviteRide' then peer.id else s.id end)
     and (select count(*) from public.vdo_seats where riding=case when p_op='inviteRide' then s.id else peer.id end)<3$b$)
 ) as changes(old,new) loop
  if position(patch.old in src)=0 then raise exception 'Unexpected convoy definition: %',patch.old; end if;
  src:=replace(src,patch.old,patch.new);
 end loop;
 execute src;
end $migration$;

create or replace function vdo_private.guild_trip() returns trigger language plpgsql set search_path='' as $$
declare monday date:=date_trunc('week',new.paid at time zone 'Asia/Ho_Chi_Minh')::date;
begin
 with shared as (
   update vdo_private.guilds set credits=credits+1+
     case when week=monday and trips=2 then 2 when week=monday and trips=5 then 3 else 0 end,
     trips=case when week=monday then trips+1 else 1 end, week=monday,lifetime=lifetime+1
   where id in (select guild from vdo_private.drivers where owner=any(new.members) group by guild having count(*)>=2)
   returning id
 )
 update vdo_private.drivers set work_week=monday,
   deliveries=case when work_week=monday then deliveries+1 else 1 end
 where guild in (select id from shared) and owner=any(new.members);
 return new;
end $$;

do $guild$
declare src text:=pg_get_functiondef('public.vdo_guild'::regproc);
begin
 if position('d.work_week' in src)>0 then return; end if;
 if position('''badge'',d.badge' in src)=0 then raise exception 'Unexpected guild definition'; end if;
 execute replace(src,'''badge'',d.badge',$body$'badge',d.badge,'deliveries',case when d.work_week=monday then d.deliveries else 0 end$body$);
end $guild$;
commit;

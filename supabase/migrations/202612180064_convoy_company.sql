-- Companies last for the captain's seat. Use the existing locked room and
-- freight ledger so a completed assignment can only pay once.
begin;
alter table public.vdo_seats
 add column if not exists company text,
 add column if not exists employer uuid references public.vdo_seats(id) on delete set null,
 add column if not exists offered uuid references public.vdo_seats(id) on delete set null,
 add column if not exists equipment boolean not null default false;

do $migration$
declare src text:=pg_get_functiondef('public.vdo_convoy'::regproc);
 patch record;
begin
 if position('company 064' in src)>0 then return; end if;
 if position('shared route 049' in src)=0 then raise exception 'Apply through 063 first'; end if;
 for patch in select * from (values
 ($a$p_data->>'vehicle' in ('xforce','vf3','bmw-330i')$a$,
  $b$p_data->>'vehicle' in ('xforce','vf3','bmw-330i','pro-tow','pro-flatbed','pro-digger','pro-roller','pro-van','pro-reefer','pro-mixer','pro-fire','pro-ambulance','pro-spray','pro-sweeper',
    'pro-ladder','pro-tractor','pro-harvest','pro-farm','pro-refuse','pro-tanker','pro-prime','pro-citybus','pro-limo','pro-taxi','pro-baggage','pro-stairs')$b$),
 ($a$'name',nickname,'vehicle',vehicle$a$,$b$'company',company,'employer',employer,'offered',offered,'tool',equipment,'name',nickname,'vehicle',vehicle$b$),
 ($a$sampled=stamp,metres=metres+moved$a$,$b$sampled=stamp,metres=metres+moved,
          equipment=vehicle like 'pro-%' and coalesce(p_data->'tool'='true'::jsonb,false)
            and (abs(v)<.1 or vehicle in ('pro-roller','pro-mixer','pro-spray','pro-sweeper','pro-harvest','pro-taxi'))$b$),
 ($a$   elsif r.host<>s.id then$a$,$b$   -- company 064
   elsif p_op in ('acceptHire','declineHire','quitCompany') and r.trip is null and s.id<>r.host then
     if p_op='quitCompany' and s.employer=r.host then
       update public.vdo_seats set employer=null,ready=false where id=s.id;
     elsif p_op<>'quitCompany' and s.offered=r.host and p_data->>'captain'=r.host::text then
       update public.vdo_seats set offered=null,ready=false,
         employer=case when p_op='acceptHire' then r.host end where id=s.id;
     else raise exception 'Consent required'; end if;
   elsif p_op='workStep' then
     if (r.trip->>'stage'='driving' and r.trip->>'id'=p_data->>'trip'
         and r.trip->'step'=p_data->'step' and (r.trip->'ids') ? s.id::text
         and s.vehicle=r.trip->'tasks'->>((r.trip->>'step')::int)
         and s.equipment and s.riding is null and abs(s.speed)<.1
         and stamp-s.sampled<interval '10 seconds' and s.metres-s.baseline>=400
         and (s.x-(r.goal->>'x')::float8)^2+(s.z-(r.goal->>'z')::float8)^2<144) is not true
       then raise exception 'Wrong work step'; end if;
     r.trip:=r.trip||jsonb_build_object('step',(r.trip->>'step')::int+1,
       'operators',(r.trip->'operators')||jsonb_build_array(s.id));
   elsif r.host<>s.id then$b$),
 ($a$   elsif p_op='endTrip' then$a$,$b$   elsif p_op='openCompany' and r.trip is null and s.company is null
      and length(trim(p_data->>'name')) between 2 and 32 then
     update public.vdo_seats set company=trim(p_data->>'name') where id=s.id;
   elsif p_op='offerHire' and r.trip is null and s.company is not null and peer.id is not null
     and peer.employer is null and peer.offered is null and peer.riding is null and stamp-peer.seen<interval '10 seconds'
     and not exists(select from public.vdo_avoid b where (b.owner=u and b.subject=peer.owner) or (b.owner=peer.owner and b.subject=u)) then
     update public.vdo_seats set offered=s.id where id=peer.id;
   elsif p_op='releaseDriver' and r.trip is null and (peer.employer=s.id or peer.offered=s.id) then
     update public.vdo_seats set employer=null,offered=null,ready=false where id=peer.id;
   elsif p_op='endTrip' then$b$),
 ($a$     r.goal:=destinations->0;$a$,$b$     if p_op='freight' and p_data ? 'contract' then
       declare tasks jsonb;
       begin
         tasks:=case p_data->>'contract'
           when 'rescue' then '["pro-tow","pro-flatbed"]'::jsonb
           when 'site' then '["pro-digger","pro-roller"]'::jsonb
           when 'haul' then '[]'::jsonb end;
         if s.company is null or tasks is null or exists(select from public.vdo_seats
            where id=any(crew) and id<>s.id and employer is distinct from s.id)
            then raise exception 'Hire crew first'; end if;
         if exists(select from jsonb_array_elements_text(tasks) t where not exists(
           select from public.vdo_seats where id=any(crew) and vehicle=t.value))
            then raise exception 'Equipment missing'; end if;
         r.trip:=r.trip||jsonb_build_object('contract',p_data->>'contract','company',s.company,
           'tasks',tasks,'step',0,'operators','[]'::jsonb);
       end;
     end if;
     r.goal:=destinations->0;$b$),
 ($a$   elsif stamp-(r.trip->>'since')::timestamptz>=$a$,$b$   elsif (not (r.trip ? 'tasks') or (r.trip->>'step')::int=jsonb_array_length(r.trip->'tasks'))
     and stamp-(r.trip->>'since')::timestamptz>=$b$)
 ) as edits(before_text,after_text) loop
   if position(patch.before_text in src)=0 then raise exception 'Unexpected convoy schema: %',patch.before_text; end if;
   src:=replace(src,patch.before_text,patch.after_text);
 end loop;
 execute src;
end $migration$;
commit;

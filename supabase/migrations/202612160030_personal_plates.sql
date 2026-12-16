-- Apply after 029. The ledger is the ownership record, protected by the
-- existing profile lock, request id, revision check, wallet and RLS.
begin;
alter table public.vdo_profiles add column if not exists plates jsonb not null default '{}';
create unique index if not exists vdo_plate_number on public.vdo_ledger(kind) where action='plate';

do $migration$
declare
  source text:=pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
  marker text:='   elsif p_action=''attendance'' then';
  save text:='update public.vdo_profiles set supplies=p.supplies,estate=';
  convoy text:=pg_get_functiondef('public.vdo_convoy(text,uuid,uuid,jsonb)'::regprocedure);
  client_plate text:=$old$case when p_data->>'plate' ~ '^[0-9]{2}[A-Z]{1,2}[0-9]?-[0-9]{3}[.][0-9]{2}$' then p_data->>'plate' else '' end$old$;
begin
  if position('personal plates 030' in source)=0 then
    if position(marker in source)=0 or position(save in source)=0 then
      raise exception 'Unexpected career schema. Apply migration 029 first.';
    end if;
    source:=replace(source,marker,$branch$   elsif p_action in ('plate','equip_plate') then
     -- personal plates 030
     if cycling or powered or p.active is not null or not (p.vehicle=any(p.owned)) then
       raise exception 'Plate requires idle owned car';
     end if;
     if k is null or length(k)>16 then raise exception 'Invalid plate'; end if;
     k:=upper(trim(k) collate "C");
     if k !~ '^[0-9]{2}[ -]?[A-Z]{1,2}[0-9]?[ -]?[0-9]{3}[.]?[0-9]{2}$' then
       raise exception 'Invalid plate';
     end if;
     k:=regexp_replace(k,'^([0-9]{2})[ -]?([A-Z]{1,2}[0-9]?)[ -]?([0-9]{3})[.]?([0-9]{2})$','\1\2-\3.\4');
     if p_action='plate' then
       item_id:=replace(right(k,6),'.','');
       price:=case
         when item_id ~ '^([0-9])\1{4}$' then 5000000
         when item_id ~ '([0-9])\1{3}$' or position(item_id in '0123456789')>0 then 1500000
         when item_id ~ '([0-9])\1{2}$' or item_id=reverse(item_id) then 500000
         else 150000 end;
       if exists(select from public.vdo_ledger where action='plate' and kind=k) then
         raise exception 'Plate taken';
       end if;
       delta:=-price;
     elsif not (coalesce(p.plates->p.vehicle,'[]'::jsonb) ? k) then
       raise exception 'Plate not owned';
     end if;
     -- First item is active. Selling a car does not transfer its registration.
     p.plates:=jsonb_set(p.plates,array[p.vehicle],jsonb_build_array(k)||
       (coalesce(p.plates->p.vehicle,'[]'::jsonb)-k));
     extras:=jsonb_build_object('vehicle',p.vehicle);
$branch$||marker);
    source:=replace(source,save,'update public.vdo_profiles set plates=p.plates,supplies=p.supplies,estate=');
    execute source;
  end if;
  if position('personal plates 030' in convoy)=0 then
    if position(client_plate in convoy)=0 then raise exception 'Unexpected convoy schema. Check migration 023.'; end if;
    execute replace(convoy,client_plate,$verified$/* personal plates 030 */
       coalesce((select p.plates->(p_data->>'vehicle')->>0 from public.vdo_profiles p
         where p.owner=u and (p_data->>'vehicle')=any(p.owned)),'')$verified$);
  end if;
end $migration$;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;
-- Discard unverified numbers from earlier sessions without closing rooms.
update public.vdo_seats s set plate='' where plate<>'' and not exists(
  select from public.vdo_profiles p where p.owner=s.owner and p.plates->s.vehicle->>0=s.plate
);
commit;
select '030' as version, to_regclass('public.vdo_plate_number') is not null as plates_ready,
 position('personal plates 030' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as convoy_verified;

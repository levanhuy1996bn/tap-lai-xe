begin;
do $$ begin
 if position('passenger 046' in pg_get_functiondef('public.vdo_career_before_business'::regproc))=0 then
  raise exception 'Apply 046 first';
 end if;
end $$;

-- Old entries lack a reliable vehicle identifier.
alter table public.vdo_ledger add column if not exists service_vehicle text;
create index if not exists vdo_service_history on public.vdo_ledger(owner,service_vehicle,revision desc)
 where service_vehicle is not null;

create or replace function vdo_private.tag_service() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 select vehicle into new.service_vehicle from public.vdo_profiles where owner=new.owner;
 return new;
end $$;
revoke all on function vdo_private.tag_service() from public,anon,authenticated;
create or replace trigger tag_service before insert on public.vdo_ledger for each row
 when (new.action in ('care','wash','roadfix','tow','rescue','service','fuel'))
 execute function vdo_private.tag_service();

create or replace function public.vdo_maintenance(p_vehicle text) returns jsonb
 language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by revision desc),'[]'::jsonb)
 from (select revision,action,kind,-amount as cost,created_at as stamp
       from public.vdo_ledger where owner=auth.uid() and service_vehicle=p_vehicle
       order by revision desc limit 20) t
$$;
revoke all on function public.vdo_maintenance(text) from public,anon;
grant execute on function public.vdo_maintenance(text) to authenticated;
commit;

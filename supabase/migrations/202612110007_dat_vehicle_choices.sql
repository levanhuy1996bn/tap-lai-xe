begin;

alter table public.truong_lai_dat_trips
  drop constraint truong_lai_dat_trips_vehicle_id_check,
  add constraint truong_lai_dat_trips_vehicle_id_check
  check (vehicle_id in ('xforce', 'sedan', 'hatchback', 'electric', 'manual', 'bmw-330i', 'mercedes-glc', 'vf3'));

-- Each transmission keeps its own in-progress trip and saved checkpoints.
drop index public.truong_lai_dat_one_open;
create unique index truong_lai_dat_one_open_per_transmission
  on public.truong_lai_dat_trips (user_id, transmission) where completed_at is null;

create or replace function public.truong_lai_dat_state()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with open_trips as (
    select * from public.truong_lai_dat_trips where user_id = auth.uid() and completed_at is null
  )
  select jsonb_build_object(
    'active', (select to_jsonb(t) - 'user_id' from open_trips t order by started_at desc, id limit 1),
    'open', (select coalesce(jsonb_agg(to_jsonb(t) - 'user_id' order by started_at desc, id), '[]'::jsonb)
             from open_trips t),
    'automatic', (select coalesce(sum(credited_metres), 0) from public.truong_lai_dat_trips
                  where user_id = auth.uid() and completed_at is not null and transmission = 'automatic'),
    'manual', (select coalesce(sum(credited_metres), 0) from public.truong_lai_dat_trips
               where user_id = auth.uid() and completed_at is not null and transmission = 'manual'),
    'trips', (select coalesce(jsonb_agg(to_jsonb(t) - 'user_id' order by t.completed_at desc), '[]'::jsonb)
              from (select * from public.truong_lai_dat_trips
                    where user_id = auth.uid() and completed_at is not null
                    order by completed_at desc limit 30) t)
  );
$$;

create or replace function public.truong_lai_dat_start(p_route text, p_vehicle text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  requested_transmission text := case when p_vehicle = 'manual' then 'manual' else 'automatic' end;
  trip public.truong_lai_dat_trips;
begin
  if owner_id is null then raise exception 'Authentication required'; end if;
  if p_vehicle is null or p_vehicle not in ('xforce', 'sedan', 'hatchback', 'electric', 'manual', 'bmw-330i', 'mercedes-glc', 'vf3') then
    raise exception 'Invalid DAT vehicle';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('truong-lai-dat:' || owner_id::text, 0));

  select * into trip from public.truong_lai_dat_trips
  where user_id = owner_id and transmission = requested_transmission and completed_at is null
  for update;

  if p_vehicle in ('sedan', 'hatchback') and trip.vehicle_id is distinct from p_vehicle then
    raise exception 'DAT vehicle retired';
  end if;
  if trip.id is null then
    insert into public.truong_lai_dat_trips (user_id, route_id, vehicle_id)
    values (owner_id, p_route, p_vehicle)
    returning * into trip;
  elsif trip.route_id = p_route and trip.vehicle_id <> p_vehicle then
    update public.truong_lai_dat_trips set vehicle_id = p_vehicle
    where id = trip.id
    returning * into trip;
  end if;
  return to_jsonb(trip) - 'user_id';
end;
$$;

commit;

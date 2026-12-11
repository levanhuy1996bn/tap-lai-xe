begin;

create table public.truong_lai_dat_routes (
  id text primary key,
  metres integer not null,
  checkpoints integer not null
);

-- Both values are measured from the centreline and checkpoint list in src/dat.js.
insert into public.truong_lai_dat_routes values
  ('do-thi', 361, 181), ('cao-nguyen', 407, 203), ('dong-bang', 427, 214), ('lien-tuyen', 1229, 614);

create table public.truong_lai_dat_trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  route_id text not null references public.truong_lai_dat_routes(id),
  vehicle_id text not null check (vehicle_id in ('xforce', 'sedan', 'hatchback', 'electric', 'manual')),
  transmission text generated always as
    (case when vehicle_id = 'manual' then 'manual' else 'automatic' end) stored,
  started_at timestamptz not null default clock_timestamp(),
  milestone integer not null default 0,
  seconds integer not null default 0,
  completed_at timestamptz,
  credited_metres integer not null default 0
);

create unique index truong_lai_dat_one_open
  on public.truong_lai_dat_trips (user_id) where completed_at is null;
create index truong_lai_dat_history
  on public.truong_lai_dat_trips (user_id, completed_at desc);

alter table public.truong_lai_dat_routes enable row level security;
alter table public.truong_lai_dat_trips enable row level security;
revoke all on public.truong_lai_dat_routes, public.truong_lai_dat_trips from public, anon, authenticated;

create function public.truong_lai_dat_state()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'active', (select to_jsonb(t) - 'user_id' from public.truong_lai_dat_trips t
                where t.user_id = auth.uid() and t.completed_at is null),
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

create function public.truong_lai_dat_start(p_route text, p_vehicle text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  trip public.truong_lai_dat_trips;
begin
  if owner_id is null then raise exception 'Authentication required'; end if;
  perform pg_advisory_xact_lock(hashtextextended('truong-lai-dat:' || owner_id::text, 0));

  select * into trip from public.truong_lai_dat_trips
  where user_id = owner_id and completed_at is null;
  if not found then
    insert into public.truong_lai_dat_trips (user_id, route_id, vehicle_id)
    values (owner_id, p_route, p_vehicle)
    returning * into trip;
  end if;
  return to_jsonb(trip) - 'user_id';
end;
$$;

create function public.truong_lai_dat_save(p_trip uuid, p_milestone integer, p_seconds integer)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  trip public.truong_lai_dat_trips;
  route public.truong_lai_dat_routes;
  final_milestone integer;
  wall_seconds numeric;
begin
  select * into trip from public.truong_lai_dat_trips
  where id = p_trip and user_id = auth.uid()
  for update;
  if not found then raise exception 'Trip not found'; end if;

  select * into strict route from public.truong_lai_dat_routes where id = trip.route_id;
  final_milestone := (route.checkpoints + 9) / 10;
  if p_milestone is null or p_milestone < 1 or p_milestone > final_milestone
     or p_seconds is null or p_seconds < 0 then
    raise exception 'Invalid milestone';
  end if;
  if p_milestone <= trip.milestone then return to_jsonb(trip) - 'user_id'; end if;
  if p_milestone <> trip.milestone + 1 then raise exception 'Milestone out of order'; end if;

  -- 10 checkpoints per milestone at 2 m intervals. Allow latency and rounding,
  -- but reject travel faster than 90 km/h from the server's start timestamp.
  wall_seconds := extract(epoch from clock_timestamp() - trip.started_at);
  if wall_seconds < (least(p_milestone * 10, route.checkpoints) * 2 - 2) / 25.0 then
    raise exception 'Milestone arrived too soon';
  end if;

  update public.truong_lai_dat_trips
  set milestone = p_milestone, seconds = greatest(trip.seconds, least(p_seconds, ceil(wall_seconds)::integer)),
      completed_at = case when p_milestone = final_milestone then clock_timestamp() end,
      credited_metres = case when p_milestone = final_milestone then route.metres else 0 end
  where id = trip.id
  returning * into trip;

  return to_jsonb(trip) - 'user_id';
end;
$$;

revoke all on function public.truong_lai_dat_state(), public.truong_lai_dat_start(text, text),
  public.truong_lai_dat_save(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.truong_lai_dat_state(), public.truong_lai_dat_start(text, text),
  public.truong_lai_dat_save(uuid, integer, integer) to authenticated;

commit;

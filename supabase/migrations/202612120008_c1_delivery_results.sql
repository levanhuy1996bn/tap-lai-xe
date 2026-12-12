begin;

create table public.truong_lai_c1_deliveries (
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid not null,
  seconds integer not null check (seconds between 1 and 86400),
  line_crossed boolean not null,
  misaligned boolean not null,
  collision boolean not null,
  score integer generated always as
    (100 - case when line_crossed then 10 else 0 end
         - case when misaligned then 10 else 0 end
         - case when collision then 15 else 0 end) stored,
  completed_at timestamptz not null default clock_timestamp(),
  primary key (user_id, trip_id)
);

create index truong_lai_c1_delivery_history
  on public.truong_lai_c1_deliveries (user_id, completed_at desc, trip_id);
alter table public.truong_lai_c1_deliveries enable row level security;
revoke all on public.truong_lai_c1_deliveries from public, anon, authenticated;

create function public.truong_lai_c1_delivery_finish(
  p_user uuid, p_trip uuid, p_seconds integer, p_line_crossed boolean, p_misaligned boolean, p_collision boolean
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  receipt public.truong_lai_c1_deliveries;
begin
  if owner_id is null or owner_id is distinct from p_user then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  insert into public.truong_lai_c1_deliveries (user_id, trip_id, seconds, line_crossed, misaligned, collision)
  values (owner_id, p_trip, p_seconds, p_line_crossed, p_misaligned, p_collision)
  on conflict (user_id, trip_id) do nothing;

  select * into strict receipt from public.truong_lai_c1_deliveries
  where user_id = owner_id and trip_id = p_trip;
  return to_jsonb(receipt) - 'user_id';
end;
$$;

create function public.truong_lai_c1_delivery_history()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(receipt) - 'user_id' order by completed_at desc, trip_id), '[]'::jsonb)
  from (
    select * from public.truong_lai_c1_deliveries where user_id = auth.uid()
    order by completed_at desc, trip_id limit 30
  ) receipt;
$$;

revoke all on function public.truong_lai_c1_delivery_finish(uuid, uuid, integer, boolean, boolean, boolean),
  public.truong_lai_c1_delivery_history() from public, anon, authenticated;
grant execute on function public.truong_lai_c1_delivery_finish(uuid, uuid, integer, boolean, boolean, boolean),
  public.truong_lai_c1_delivery_history() to authenticated;

commit;

begin;

create table public.truong_lai_manual_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enrolled_at timestamptz not null default clock_timestamp()
);

alter table public.truong_lai_manual_profiles enable row level security;
revoke all on public.truong_lai_manual_profiles from public, anon, authenticated;

create function public.truong_lai_manual_profile()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with owner as (select auth.uid() as id),
  passed as (
    select p.value->>'kind' as kind, p.value->>'vehicleId' is null as legacy,
      case
        when p.value->>'vehicleId' in ('xforce', 'sedan', 'hatchback', 'electric') then 'automatic'
        when p.value->>'vehicleId' = 'manual' then 'manual'
        when p.value->>'vehicleId' is null and p.value->>'vehicle' in
          ('Mitsubishi Xforce Ultimate', 'Sedan bạc', 'Hatchback đỏ', 'Xe điện xanh') then 'automatic'
        when p.value->>'vehicleId' is null and p.value->>'vehicle' = 'Sedan xanh đậm' then 'manual'
      end as transmission
    from public.truong_lai_progress p join owner on p.user_id = owner.id
    where p.record_key like 'history:%' and p.value->>'qualification' = 'hang-b'
      and p.value->'passed' = 'true'::jsonb
  ),
  scores as (
    select
      exists (select 1 from passed where kind = 'theory') as theory,
      exists (select 1 from passed where kind = 'yard' and transmission = 'automatic') as auto_yard,
      exists (select 1 from passed where kind = 'road' and transmission = 'automatic') as auto_road,
      exists (select 1 from passed where kind = 'yard' and transmission = 'manual' and legacy) as manual_yard,
      exists (select 1 from passed where kind = 'road' and transmission = 'manual' and legacy) as manual_road
  ),
  distance as (
    select coalesce(sum(t.credited_metres) filter (where t.transmission = 'automatic'), 0) as automatic,
      coalesce(sum(t.credited_metres) filter (where t.transmission = 'manual'), 0) as manual
    from public.truong_lai_dat_trips t join owner on t.user_id = owner.id
    where completed_at is not null
  )
  select jsonb_build_object(
    'enrolled_at', (select p.enrolled_at from public.truong_lai_manual_profiles p join owner on p.user_id = owner.id),
    'automatic', distance.automatic, 'manual', distance.manual,
    'automatic_passed', scores.theory and scores.auto_yard and scores.auto_road,
    'already_manual', scores.theory and scores.manual_yard and scores.manual_road
  )
  from scores cross join distance;
$$;

create function public.truong_lai_enroll_manual_profile()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  state jsonb := public.truong_lai_manual_profile();
begin
  if owner_id is null then raise exception 'Authentication required'; end if;
  if state->>'enrolled_at' is null
     and not (state->>'already_manual')::boolean
     and (state->>'automatic_passed')::boolean
     and (state->>'automatic')::bigint >= 710000 then
    insert into public.truong_lai_manual_profiles (user_id) values (owner_id)
    on conflict (user_id) do nothing;
  end if;
  return public.truong_lai_manual_profile();
end;
$$;

revoke all on function public.truong_lai_manual_profile(), public.truong_lai_enroll_manual_profile()
  from public, anon, authenticated;
grant execute on function public.truong_lai_manual_profile(), public.truong_lai_enroll_manual_profile() to authenticated;

commit;

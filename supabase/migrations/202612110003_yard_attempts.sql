begin;

create table public.truong_lai_yard_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  local_day date not null,
  primary key (user_id, attempt_id)
);

create index truong_lai_yard_attempts_daily
  on public.truong_lai_yard_attempts (user_id, local_day);

alter table public.truong_lai_yard_attempts enable row level security;
revoke all on public.truong_lai_yard_attempts from public, anon, authenticated;

create function public.truong_lai_yard_attempts_remaining()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(0, 5 - count(*)::integer)
  from public.truong_lai_yard_attempts
  where user_id = (select auth.uid())
    and local_day = (statement_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date;
$$;

create function public.truong_lai_start_yard_attempt(attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  today date;
  remaining integer;
begin
  if owner_id is null or attempt_id is null then
    raise exception 'An authenticated user and attempt ID are required';
  end if;

  -- Serialize starts for this account, including starts from other tabs or devices.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('truong-lai-yard:' || owner_id::text, 0));
  today := (clock_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date;
  select greatest(0, 5 - count(*)::integer) into remaining
  from public.truong_lai_yard_attempts as attempts
  where attempts.user_id = owner_id and attempts.local_day = today;

  if exists (
    select 1 from public.truong_lai_yard_attempts as attempts
    where attempts.user_id = owner_id and attempts.attempt_id = truong_lai_start_yard_attempt.attempt_id
      and attempts.local_day = today
  ) then
    return jsonb_build_object('allowed', true, 'remaining', remaining);
  end if;

  if remaining = 0 or exists (
    select 1 from public.truong_lai_yard_attempts as attempts
    where attempts.user_id = owner_id and attempts.attempt_id = truong_lai_start_yard_attempt.attempt_id
  ) then
    return jsonb_build_object('allowed', false, 'remaining', remaining);
  end if;

  insert into public.truong_lai_yard_attempts (user_id, attempt_id, local_day)
    values (owner_id, attempt_id, today);
  return jsonb_build_object('allowed', true, 'remaining', remaining - 1);
end;
$$;

revoke all on function public.truong_lai_yard_attempts_remaining() from public, anon, authenticated;
revoke all on function public.truong_lai_start_yard_attempt(uuid) from public, anon, authenticated;
grant execute on function public.truong_lai_yard_attempts_remaining() to authenticated;
grant execute on function public.truong_lai_start_yard_attempt(uuid) to authenticated;

commit;

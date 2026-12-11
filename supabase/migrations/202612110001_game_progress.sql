begin;

create table public.truong_lai_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  record_key text not null check (length(record_key) between 1 and 160),
  value jsonb not null check (octet_length(value::text) <= 32000),
  changed_at timestamptz not null,
  primary key (user_id, record_key)
);

alter table public.truong_lai_progress enable row level security;
revoke all on public.truong_lai_progress from public, anon, authenticated;
grant select, insert, update on public.truong_lai_progress to authenticated;

create policy own_progress_read on public.truong_lai_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy own_progress_insert on public.truong_lai_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy own_progress_update on public.truong_lai_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.truong_lai_save_progress(owner uuid, records jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.truong_lai_progress as current (user_id, record_key, value, changed_at)
  select owner, incoming.record_key, incoming.value, incoming.changed_at
  from jsonb_to_recordset(records) as incoming(record_key text, value jsonb, changed_at timestamptz)
  where owner = (select auth.uid())
  on conflict (user_id, record_key) do update
  set value = excluded.value, changed_at = excluded.changed_at
  where current.changed_at < excluded.changed_at;
$$;

revoke all on function public.truong_lai_save_progress(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.truong_lai_save_progress(uuid, jsonb) to authenticated;
commit;

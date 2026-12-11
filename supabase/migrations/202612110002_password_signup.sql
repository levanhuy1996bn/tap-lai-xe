begin;

create function public.truong_lai_validate_signup(event jsonb)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select case
    when event #>> '{user,app_metadata,provider}' = 'google' then '{}'::jsonb
    when event #>> '{user,app_metadata,provider}' = 'email'
      and event #>> '{user,email}' ~ '^[0-9a-f]{64}@email[.]truonglaiao[.]example$' then '{}'::jsonb
    else '{"error":{"http_code":400,"message":"Hãy tạo tài khoản từ ứng dụng Trường Lái Ảo."}}'::jsonb
  end;
$$;

grant usage on schema public to supabase_auth_admin;
revoke all on function public.truong_lai_validate_signup(jsonb) from public, anon, authenticated;
grant execute on function public.truong_lai_validate_signup(jsonb) to supabase_auth_admin;

commit;

begin;

create or replace function public.truong_lai_validate_signup(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  provider text := event #>> '{user,app_metadata,provider}';
  signup_email text := event #>> '{user,email}';
  login_email text := lower(btrim(event #>> '{user,user_metadata,login_email}'));
begin
  if provider = 'google' then
    return '{}'::jsonb;
  end if;

  if provider = 'email' and login_email <> '' and signup_email =
    encode(sha256(convert_to(login_email, 'UTF8')), 'hex') || '@email.truonglaiao.example' then
    if exists (
      select 1 from auth.identities as identity
      where identity.provider = 'google' and identity.email = login_email
    ) then
      return '{"error":{"http_code":409,"message":"truong_lai_google_account_exists"}}'::jsonb;
    end if;
    return '{}'::jsonb;
  end if;

  return '{"error":{"http_code":400,"message":"Hãy tạo tài khoản từ ứng dụng Trường Lái Ảo."}}'::jsonb;
end;
$$;

revoke all on function public.truong_lai_validate_signup(jsonb) from public, anon, authenticated;
grant execute on function public.truong_lai_validate_signup(jsonb) to supabase_auth_admin;

commit;

begin;
create or replace function public.truong_lai_validate_signup(event jsonb)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  provider_id text := event #>> '{user,app_metadata,provider}';
  signup_email text := lower(btrim(event #>> '{user,email}'));
  login_email text := lower(btrim(event #>> '{user,user_metadata,login_email}'));
  suffix constant text := '@email.truonglaiao.example';
begin
  if provider_id = 'google' then return '{}'::jsonb; end if;
  if provider_id = 'facebook' then
    if coalesce(signup_email,'') = '' or signup_email like '%' || suffix then
      return '{"error":{"http_code":400,"message":"facebook_email_required"}}'::jsonb;
    end if;
    -- Existing password accounts use a synthetic address. Require authenticated linking.
    if exists (select 1 from auth.users u where u.email =
      encode(sha256(convert_to(signup_email,'UTF8')),'hex') || suffix) then
      return '{"error":{"http_code":409,"message":"existing_password_account"}}'::jsonb;
    end if;
    return '{}'::jsonb;
  end if;
  if provider_id='email' and login_email <> '' and signup_email =
    encode(sha256(convert_to(login_email,'UTF8')),'hex') || suffix then
    if exists(select 1 from auth.identities i where i.provider in ('facebook','google')
      and lower(i.email)=login_email) then
      return '{"error":{"http_code":409,"message":"existing_social_account"}}'::jsonb;
    end if;
    return '{}'::jsonb;
  end if;
  return '{"error":{"http_code":400,"message":"Hãy tạo tài khoản từ Thế Giới Tài Xế."}}'::jsonb;
end;
$$;
revoke all on function public.truong_lai_validate_signup(jsonb) from public, anon, authenticated;
grant execute on function public.truong_lai_validate_signup(jsonb) to supabase_auth_admin;
commit;

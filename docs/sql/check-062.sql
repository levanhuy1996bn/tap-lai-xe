select '062' as version,
  position('facebook_email_required' in pg_get_functiondef('public.truong_lai_validate_signup(jsonb)'::regprocedure))>0
  and has_function_privilege('supabase_auth_admin','public.truong_lai_validate_signup(jsonb)','execute')
  and not has_function_privilege('authenticated','public.truong_lai_validate_signup(jsonb)','execute') as signup_ready;

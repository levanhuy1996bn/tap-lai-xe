-- Preserve the deployed signup checks and privileges, changing only the visible error.
do $brand$
declare
  src text := pg_get_functiondef('public.truong_lai_validate_signup(jsonb)'::regprocedure);
begin
  if position('Việt Nam Life' in src)>0 then return; end if;
  if position('Thế Giới Tài Xế' in src)=0 then raise exception 'Expected signup hook from 062'; end if;
  execute replace(src,'Thế Giới Tài Xế','Việt Nam Life');
end $brand$;

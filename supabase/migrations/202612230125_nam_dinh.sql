-- Register the Nam Dinh counter without changing existing ownership or prices.
begin;
do $migration$
declare
  src text := pg_get_functiondef('public.vdo_career_before_business'::regproc);
  anchor text := '(''kito-vua'',3320,980)';
  counter text := '(''nam-dinh'',520,400)';
begin
  if position(counter in src)>0 then return; end if;
  if position(anchor in src)=0 then raise exception 'Expected parish gift sites from 0069'; end if;
  execute replace(src,anchor,anchor||','||counter);
end
$migration$;
commit;

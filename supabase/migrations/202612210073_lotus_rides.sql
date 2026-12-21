-- After 072. Extend only the booth list, retaining prices and transaction checks.
do $migration$
declare
  src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
  marker text:=$key$('pass-entrance',-546.55,311)$key$;
begin
  if position('''unicorn'',-583,414.55' in src)>0 then return; end if;
  if position(marker in src)=0 then raise exception 'Expected migration 072'; end if;
  execute replace(src,marker,marker || $lots$,
         ('unicorn',-583,414.55),('pumpkin',-549,414.55),
         ('eagle',-583,462.55),('temple',-549,462.55),
         ('dolphin',-583,510.55),('octopus',-549,510.55),
         ('lava',-583,558.55),('thunder',-549,558.55),
         ('rocket',-583,606.55),('orbit',-549,606.55)$lots$);
end $migration$;

-- Apply after 073. Keep the existing ticket prices, replay and location checks.
do $migration$
declare
  src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
  marker text:=$key$('orbit',-549,606.55)$key$;
begin
  if position('''lagoon'',-578,784.55' in src)>0 then return; end if;
  if position(marker in src)=0 then raise exception 'Expected migration 073'; end if;
  execute replace(src,marker,marker || $lots$,
         ('lagoon',-578,784.55),('sunburst',-566,784.55),
         ('ribbon',-554,784.55),('typhoon',-542,784.55)$lots$);
end $migration$;

-- Same fare, park pass, location check and replay protection as water slides.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$key$('typhoon',-542,784.55)$key$;
begin
 if position('''safari'',-606,652.55' in src)>0 then return; end if;
 if position(marker in src)=0 or position('yacht0' in src)=0 then raise exception 'Expected 076'; end if;
 execute replace(src,marker,marker || $lot$,('safari',-606,652.55)$lot$);
end $migration$;

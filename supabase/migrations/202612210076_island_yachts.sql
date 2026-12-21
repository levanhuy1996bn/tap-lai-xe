-- Extend the existing locked, replay-safe ticket function after 075.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$key$('typhoon',-542,784.55)$key$;
begin
 if position('yacht0' in src)>0 then return; end if;
 if position(marker in src)=0 or position('when k=''cable'' then -50000' in src)=0
    or position('booth.id not in (''cable'',''pass-entrance'')' in src)=0 then
   raise exception 'Missing winter ticket checks';
 end if;
 src:=replace(src,marker,marker || $lots$,
         ('yacht0',-957.55,825),('yacht1',-1143.55,625),('yacht2',-967.55,399)$lots$);
 src:=replace(src,'when k=''cable'' then -50000','when k=''cable'' then -50000 when k in (''yacht0'',''yacht1'',''yacht2'') then -30000');
 execute replace(src,'booth.id not in (''cable'',''pass-entrance'')','booth.id not in (''cable'',''pass-entrance'',''yacht0'',''yacht1'',''yacht2'')');
end $migration$;

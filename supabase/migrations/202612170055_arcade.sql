-- Cosmetic prizes only. Preserve the existing boolean and discovery stamp checks.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_sync(uuid,jsonb)'::regprocedure);
 old_keys text:=$keys$'market','shop']$keys$;
 new_keys text:=$keys$'market','shop','strike','eight','honey','berry','mint']$keys$;
begin
 if position(new_keys in src)>0 then return; end if;
 if position('rentals 054' in pg_get_functiondef('vdo_private.vdo_career'::regproc))=0 or
   position('val-array[''city''' in src)=0 or position('not val ?| array[''market'',''shop'']' in src)=0
   then raise exception 'Apply through 054 first'; end if;
 execute replace(src,old_keys,new_keys);
end $migration$;
commit;

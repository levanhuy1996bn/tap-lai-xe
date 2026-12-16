-- After 034. Preserve the required legacy look fields and the existing numeric range checks.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_sync(uuid,jsonb)'::regprocedure);
 old_keys text:=$keys$val-array['skin','hair','pants','accessory']$keys$;
 new_keys text:=$keys$val-array['skin','hair','pants','accessory','cut','face','top']$keys$;
begin
 if position(new_keys in src)>0 then return; end if;
 if position(old_keys in src)=0 or position('^[0-3]$' in src)=0
   or to_regclass('vdo_private.car_ads') is null then raise exception 'Expected schema after 034'; end if;
 execute replace(src,old_keys,new_keys);
end $migration$;
commit;

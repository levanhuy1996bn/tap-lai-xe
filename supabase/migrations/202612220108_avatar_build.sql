-- Extend only the optional look fields. Keep the numeric checks from 035.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_sync(uuid,jsonb)'::regprocedure);
 old_keys text:=$keys$val-array['skin','hair','pants','accessory','cut','face','top']$keys$;
 new_keys text:=$keys$val-array['skin','hair','pants','accessory','cut','face','top','build']$keys$;
begin
 if position(new_keys in src)>0 then return; end if;
 if position(old_keys in src)=0 or position('^[0-3]$' in src)=0 then
   raise exception 'Expected avatar styles from migration 035'; end if;
 execute replace(src,old_keys,new_keys);
end $migration$;
commit;

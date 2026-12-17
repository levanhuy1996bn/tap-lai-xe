select '047' as version,
 exists(select from pg_trigger where tgrelid='public.vdo_ledger'::regclass and tgname='tag_service' and tgenabled='O') as tagging,
 has_function_privilege('authenticated','public.vdo_maintenance(text)','EXECUTE')
 and not has_function_privilege('anon','public.vdo_maintenance(text)','EXECUTE') as access_ok;

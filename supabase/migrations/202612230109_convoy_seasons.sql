-- Extend the room host's existing allow-list without replacing later convoy features.
do $$
declare
  src text:=pg_get_functiondef('public.vdo_convoy(text,uuid,uuid,jsonb)'::regprocedure);
  old_clause text:=$q$p_op='weather' and p_data->>'value' in ('clear','fog','rain','snow')$q$;
  new_clause text:=$q$p_op='weather' and p_data->>'value' in ('clear','fog','rain','snow','season')$q$;
begin
  if position(new_clause in src)>0 then return; end if;
  if position(old_clause in src)=0 then
    raise exception 'Unexpected convoy weather clause. Check installed convoy migrations.';
  end if;
  execute replace(src,old_clause,new_clause);
end $$;

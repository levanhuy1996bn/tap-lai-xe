-- Avoid casting arbitrary flight commands while PostgreSQL plans the belt check.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old_clause text:=$s$right(k,1)::int<=bags102$s$;
 new_clause text:=$s$(case right(k,1) when '1' then 1 when '2' then 2 end)<=bags102$s$;
begin
 if position(new_clause in src)>0 then return; end if;
 if position(old_clause in src)=0 then raise exception 'Expected air passenger baggage check'; end if;
 execute replace(src,old_clause,new_clause);
end $migration$;
select '202612230122_air_bag_validation' as file,
 position($s$(case right(k,1) when '1' then 1 when '2' then 2 end)<=bags102$s$ in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as found;

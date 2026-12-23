-- Extend the locked trip transaction. Return fare is prepaid on departure.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
begin
 if position('Invalid coastal order' in src)>0 then return; end if;
 if position('Invalid city trip' in src)=0 then raise exception 'Expected 080'; end if;
 src:=replace(src,$m$'trip_arrive','trip_collect'$m$,$m$'trip_arrive','trip_collect','trip_coast'$m$);
 src:=replace(src,$m$if p_action='trip_book' and ticket is null$m$,$m$
 if p_action='trip_coast' then
   if (p.driver_life->>'arrival'='3' and not (p.driver_life->'visit' ? k)
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or (k='gift' and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid coastal order'; end if;
   delta:=case when k='room' then -4000 else -2000 end;
   p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);
 elsif p_action='trip_book' and ticket is null$m$);
 src:=replace(src,'^[012]:[012]:','^[0123]:[0123]:');
 src:=replace(src,$m$delta:=case when a+b=1 then -3000$m$,$m$
   if coalesce(p.driver_life->>'arrival','')='3' then
     if a<>3 or b::text is distinct from p.driver_life#>>'{visit,back}' then raise exception 'Wrong return'; end if;
   elsif a=3 then raise exception 'Wrong city'; end if;
   delta:=case when b=3 then -12000 when a=3 then 0 when a+b=1 then -3000$m$);
 src:=replace(src,'case when a+b=1 then 8','case when a=3 or b=3 then 24 when a+b=1 then 8');
 src:=replace(src,'(2,910,-17)) as s(i,x,z)','(2,910,-17),(3,0,0)) as s(i,x,z)');
 src:=replace(src,'where i=a and (p_x-x)^2+(p_z-z)^2<=36','where i=a and (p_x-x)^2+(p_z-z)^2<=case when a=3 then 9 else 36 end');
 src:=replace(src,$m$p.driver_life:=p.driver_life||jsonb_build_object('arrival',ticket->'to');$m$,$m$
   if ticket->>'to'='3' then
     p.driver_life:=p.driver_life||jsonb_build_object('visit',jsonb_build_object('back',ticket->'from'));
   elsif ticket->>'from'='3' then p.driver_life:=p.driver_life-'visit'; end if;
   p.driver_life:=p.driver_life||jsonb_build_object('arrival',ticket->'to');$m$);
 src:=replace(src,$m$p_action='trip_collect' and ticket is null$m$,$m$p_action='trip_collect' and coalesce(p.driver_life->>'arrival','')<>'3' and ticket is null$m$);
 execute src;
end $migration$;

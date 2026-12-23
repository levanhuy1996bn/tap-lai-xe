-- Keep the existing trip lock, balance check and receipt handling.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old text:=$q$if (p.driver_life->>'arrival'='3' and not (p.driver_life->'visit' ? k)
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or (k='gift' and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid coastal order'; end if;
   delta:=case when k='room' then -4000 else -2000 end;
   p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);$q$;
begin
 if position('Invalid Ben Ngoc order' in src)>0 then return; end if;
 if position(old in src)=0 then raise exception 'Missing coastal order'; end if;
 execute replace(src,old,$q$if (p.driver_life->>'arrival'='3' and jsonb_typeof(p.driver_life->'visit')='object'
     and coalesce(ticket->>'status','') not in ('aboard','resting')
     and ((k='room' and (p_x+16)^2+p_z^2<=9) or
          (k in ('gift','salt','shell','card','soup','lime','store','claim') and (p_x-16)^2+p_z^2<=9))) is not true
     then raise exception 'Invalid Ben Ngoc order'; end if;
   if k in ('store','claim') then
     if coalesce(p.driver_life#>>'{visit,locker}','false')::boolean=(k='store') then raise exception 'Invalid locker'; end if;
     delta:=0;
     p.driver_life:=jsonb_set(p.driver_life,'{visit,locker}',to_jsonb(k='store'));
   else
     if p.driver_life->'visit' ? k then raise exception 'Duplicate coastal order'; end if;
     delta:=case k when 'room' then -4000 when 'gift' then -2000 when 'salt' then -1500
       when 'shell' then -1000 when 'card' then -500 when 'soup' then -1500 when 'lime' then -500 end;
     p.driver_life:=jsonb_set(p.driver_life,array['visit',k],'true'::jsonb);
     if k in ('card','shell') then
       p.driver_life:=jsonb_set(p.driver_life,'{benNgoc}',coalesce(p.driver_life->'benNgoc','{}') ||
         jsonb_build_object(k,coalesce((p.driver_life#>>array['benNgoc',k])::int,0)+1));
     end if;
   end if;$q$);
end $migration$;

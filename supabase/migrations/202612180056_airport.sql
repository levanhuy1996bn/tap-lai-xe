begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('airport 056' in src)>0 then return; end if;
 for patch in select * from (values
 ($a$p_key in ('shuttle','transfer')$a$,$b$p_key in ('shuttle','transfer','airbus')$b$),
 ($a$p_key in ('intercity','charter')$a$,$b$p_key in ('intercity','charter','airbus')$b$),
 ($a$   -- municipal 053$a$,$b$   -- airport 056
   elsif p_action='accept' and k in ('airpickup','baggage','airbus','aircargo') then
     if (p.active is null and case k
       when 'airpickup' then p.vehicle in ('manual','vf3','xforce','bmw-330i') and p.xp>=150
       when 'airbus' then p.vehicle in ('minibus','coach') and p.xp>=250
       when 'baggage' then p.vehicle='truck-c1' and p.xp>=200
       when 'aircargo' then p.vehicle='truck-c1' and p.xp>=300 end) is not true then
       raise exception 'Invalid airport job';
     end if;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',4,'end',2,'completed',0);
     if k='airpickup' then
       p.active:=p.active||jsonb_build_object('flightAt',ceil((extract(epoch from clock_timestamp())+30)/120)*120000);
     end if;
     p.stage_at:=clock_timestamp();
   elsif p_action='deliver' and p.active->>'kind' in ('airpickup','baggage','airbus','aircargo')
     and p.active->>'completed' is distinct from '2' then raise exception 'Incomplete airport route';
   -- municipal 053$b$),
 ($a$   elsif p_action='work_site' then$a$,$b$   elsif p_action='work_site' then
     if p.active->>'kind'='airpickup' and k='0' and
       ((p.active->>'flightAt')::numeric<=extract(epoch from clock_timestamp())*1000) is not true then
       raise exception 'Flight not ready';
     end if;$b$),
 ($a$('refuse','0',219.28$a$,$b$('airpickup','0',1060,-748),('airpickup','1',1110,-748),
       ('airbus','0',1060,-748),('airbus','1',1165,-804),
       ('baggage','0',1165,-804),('baggage','1',1200,-750),
       ('aircargo','0',1165,-804),('aircargo','1',1200,-750),
       ('refuse','0',219.28$b$),
 ($a$b:=coalesce((p.active->>'end')::int,a+1);$a$,$b$b:=coalesce((p.active->>'end')::int,a+1);
       if k in ('airpickup','baggage','airbus','aircargo') then
         stations[5]:=1131;
         distances[a+1][b+1]:=case k when 'airpickup' then 1601 when 'airbus' then 1800 else 1918 end;
       end if;$b$),
 ($a$when 'refuse' then 280000$a$,$b$when 'airpickup' then 310000 when 'baggage' then 345000 when 'airbus' then 380000 when 'aircargo' then 410000 when 'refuse' then 280000$b$),
 ($a$when 'refuse' then 110$a$,$b$when 'airpickup' then 115 when 'baggage' then 125 when 'airbus' then 140 when 'aircargo' then 150 when 'refuse' then 110$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Apply through 055, missing clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 fuel text:=pg_get_functiondef('vdo_private.tank_litres'::regproc);
 marker text:='elsif starter or k in (''dat-road-bike'',''dat-ebike'',''dat-underbone'',''dat-scooter'') then -- bicycle 045';
begin
 if position('sports 066' in src)>0 then return; end if;
 if position('fuel litres 065' in src)=0 or position(marker in src)=0 or position('price*3/5' in src)=0
   or position('when ''xforce'' then 42' in fuel)=0 then raise exception 'Expected career schema 065'; end if;
 execute replace(fuel,'when ''xforce'' then 42',$sql$when 'xforce' then 42
   when 'corsa-6s' then 64 when 'falco-r' then 80 when 'strale-82' then 60$sql$);
 src:=replace(src,marker,$sql$elsif k in ('strale-82','corsa-6s','falco-r') then -- sports 066
       select cost,xp_gate into price,required_xp from (values
         ('strale-82',650000000,4200),('corsa-6s',950000000,5000),('falco-r',1450000000,6000)
       ) as cars(name,cost,xp_gate) where name=k;
     $sql$||marker);
 execute replace(src,'price*3/5','price::bigint*3/5');
end $migration$;
commit;

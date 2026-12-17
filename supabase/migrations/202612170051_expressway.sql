-- Fixed centreline lengths, 10 VND per metre. The RPC already locks the
-- profile and records the request ID, revision and amount in the ledger.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='   -- ferry 050';
begin
 if position('expressway 051' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Apply 050 first'; end if;
 src:=replace(src,marker,$branch$
   -- expressway 051
   elsif p_action='toll' then
     delta:=case
       when k in ('west:east','east:west') then -5640
       when k in ('west:south','south:west') then -3520
       when k in ('east:south','south:east') then -3620 end;
     if (delta is not null and p.balance+delta>=0 and
         case split_part(k,':',2)
           when 'west' then abs(p_x+415)<10 and p_z between 550 and 575
           when 'east' then abs(p_x+205)<10 and p_z between 550 and 575
           when 'south' then abs(p_x+315)<10 and p_z between 790 and 815
         end) is not true then raise exception 'Invalid toll'; end if;
$branch$||marker);
 execute src;
end $migration$;
commit;

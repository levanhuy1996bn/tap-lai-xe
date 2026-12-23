-- S01 uses the career row lock and receipt handling. Each leg is acknowledged once.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''skipper'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid river journey' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 094'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'river' is not null and p_action not in ('river','read','report') then
   raise exception 'Finish river journey first';
 end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='river' then
   declare
     r95 jsonb:=p.driver_life->'river';
     start95 int;
     end95 int;
     idx95 int:=(r95->>'index')::int;
     stop95 int;
     legs95 int;
     bus95 boolean:=k='bus';
     tour95 boolean:=k='tour';
     now95 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life ?| array['skiff','skipper','ticket']
       or p.driver_life->>'arrival'='3' or p.driver_life#>'{work,shift}' is not null
       or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid river journey'; end if;
     delta:=0;
     if r95 is null then
       select i into start95 from (values(0,-368,510),(1,-368,550),(2,-282,550),(3,-282,510)) q(i,x,z)
         where abs(p_x-x)<=2.8 and abs(p_z-z)<=3;
       if start95 is null or (bus95 or tour95 or k ~ '^to:[0-3]$') is not true then raise exception 'Invalid quay'; end if;
       end95:=case when tour95 or bus95 then start95 else right(k,1)::int end;
       legs95:=case when tour95 then 4 when bus95 then 1 else abs(end95-start95) end;
       delta:=-2000*legs95;
       if legs95=0 or p.balance+delta<0 then raise exception 'Invalid river fare'; end if;
       r95:=jsonb_build_object('from',start95,'to',end95,'tour',tour95,'bus',bus95,
         'step',case when end95<start95 then -1 else 1 end,'legs',legs95,'index',0,'fare',-delta,
         'seconds',case when bus95 then 24 when tour95 then 16 else 10 end,'started',now95);
     else
       stop95:=((r95->>'from')::int+(idx95+1)*(r95->>'step')::int+4)%4;
       if now95<(r95->>'started')::bigint+1000*(r95->>'seconds')::int then raise exception 'Still in transit'; end if;
       if not (r95->>'bus')::boolean and (abs(p_x+325-(case when stop95<2 then -36 else 36 end))<=.2
         and abs(p_z-(case when stop95 in (1,2) then 550 else 510 end))<=.2) is not true then raise exception 'Wrong quay'; end if;
       if k='next' and idx95+1<(r95->>'legs')::int then
         r95:=r95||jsonb_build_object('index',idx95+1,'started',now95);
       elsif k='land' then
         if not (r95->>'bus')::boolean then
           p.driver_life:=p.driver_life||jsonb_build_object('riverTrips',coalesce((p.driver_life->>'riverTrips')::int,0)+1);
         end if;
         r95:=null;
       else raise exception 'Invalid river stop'; end if;
     end if;
     p.driver_life:=p.driver_life-'river';
     if r95 is not null then p.driver_life:=p.driver_life||jsonb_build_object('river',r95); end if;
   end;
 $sql$||marker);
end $migration$;

select '202612220095_river_bus' as file,
       strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),
              'Invalid river journey')>0 as found;

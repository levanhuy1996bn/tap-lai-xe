-- Use the existing profile lock, replay guard and ledger. Price is server-owned.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='   -- decor 048';
begin
 if position('ferry 050' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Apply through 048 first'; end if;
 src:=replace(src,marker,$branch$
   -- ferry 050
   elsif p_action='ferry' then
     if (k in ('west','east') and abs(p_speed)<0.1 and abs(p_z-480)<=4
       and abs(p_x-(case k when 'west' then -376 else -274 end))<=8
       and p.balance>=5000) is not true then raise exception 'Invalid ferry ticket'; end if;
     delta:=-5000;
$branch$||marker);
 execute src;
end $migration$;
commit;

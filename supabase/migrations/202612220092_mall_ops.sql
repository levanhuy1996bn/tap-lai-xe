-- Mall work uses the same locked profile, action IDs and wallet as retail.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''mall'' then';
begin
 if position('Invalid mall operation' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected 091'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='mall_ops' then
   declare
     ops92 jsonb:=coalesce(p.driver_life->'mallOps','{}');
     shift92 jsonb:=ops92->'shift';
     role92 text:=shift92->>'role';
     step92 int:=(shift92->>'step')::int;
     finished92 int:=coalesce((ops92->>'count')::int,0);
     now92 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     site92 int:=case when p.driver_life->>'arrival'='3' then
         case when (p_x-16)^2+p_z^2<=9 then 3 end
       when (p_x-420.214)^2+(p_z+124.303)^2<=441 then 0
       when (p_x-333)^2+(p_z+366)^2<=196 then 1
       when (p_x+367)^2+(p_z-257)^2<=81 then 2 end;
   begin
     if p.active is not null or site92 is null or p.driver_life#>'{work,shift}' is not null
       or p.driver_life->'ticket' is not null then raise exception 'Invalid mall operation'; end if;
     delta:=0;
     if shift92 is null and k in ('guard','manager','kiosk') then
       if k='kiosk' then delta:=-6000; end if;
       ops92:=ops92||jsonb_build_object('shift',jsonb_build_object('role',k,'site',site92,
          'seed',finished92%3,'step',0,'started',now92));
     elsif shift92 is not null and k='cancel' then
       ops92:=ops92-'shift';
     elsif site92=(shift92->>'site')::int and step92=3 and k='finish' and now92>=(shift92->>'started')::bigint+3000 then
       delta:=case role92 when 'guard' then 15000 when 'manager' then 20000 when 'kiosk' then 12000 end;
       ops92:=(ops92-'shift')||jsonb_build_object('count',finished92+1,role92,coalesce((ops92->>role92)::int,0)+1);
     elsif site92=(shift92->>'site')::int and step92<3 and k='serve:'||step92||':'||(((shift92->>'seed')::int+step92)%3) then
       ops92:=jsonb_set(ops92,'{shift,step}',to_jsonb(step92+1));
     else raise exception 'Invalid mall operation'; end if;
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     p.driver_life:=p.driver_life||jsonb_build_object('mallOps',ops92);
   end;
 $sql$||marker);
end $migration$;

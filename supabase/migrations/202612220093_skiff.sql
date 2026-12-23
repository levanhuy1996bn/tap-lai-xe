-- Pedestrian skiff. Keep vehicle ferry tickets and coach reservations separate.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''mall_ops'' then';
begin
 if position('Invalid skiff ticket' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected 092'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='skiff' then
   declare
     pass93 jsonb:=p.driver_life->'skiff';
     side93 int:=case when p_x< -325 then -1 else 1 end;
     d93 float8:=abs(p_x+325);
     now93 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life->'ticket' is not null or p.driver_life->>'arrival'='3'
       or p.driver_life#>'{work,shift}' is not null or p_x is null or p_z is null
       then raise exception 'Invalid skiff ticket'; end if;
     delta:=0;
     if k='land' and pass93 ? 'seat' and side93=-(pass93->>'side')::int
       and abs(d93-26.8)<=2 and abs(p_z-499.5)<=2 and now93>=(pass93->>'boarded')::bigint+8000 then
       p.driver_life:=(p.driver_life-'skiff')||jsonb_build_object('skiffTrips',coalesce((p.driver_life->>'skiffTrips')::int,0)+1);
     elsif (abs(p_z-499.5)<=2.4 and d93 between 30.4 and 49) is not true then raise exception 'Not on skiff pier';
     elsif k='buy' and pass93 is null and p.balance>=2000 then
       delta:=-2000;
       p.driver_life:=p.driver_life||jsonb_build_object('skiff',jsonb_build_object('side',side93,'issued',now93,'id',p_id));
     elsif pass93 is null or pass93 ? 'seat' or side93<>(pass93->>'side')::int then raise exception 'Invalid skiff ticket';
     elsif k='refund' then
       delta:=2000;
       p.driver_life:=p.driver_life-'skiff';
     elsif k='vest' and not(pass93 ? 'vest') and now93>=(pass93->>'issued')::bigint+2400 then
       p.driver_life:=jsonb_set(p.driver_life,'{skiff,vest}','true');
     elsif k ~ '^board:[3-6]$' and pass93->>'vest'='true' and d93<=33.7 then
       p.driver_life:=jsonb_set(p.driver_life,'{skiff}',pass93||jsonb_build_object('seat',right(k,1)::int,'boarded',now93));
     else raise exception 'Invalid skiff ticket'; end if;
   end;
 $sql$||marker);
end $migration$;

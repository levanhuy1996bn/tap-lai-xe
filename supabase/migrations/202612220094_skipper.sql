-- One locked manifest. Fare proceeds become spendable only on handover.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''skiff'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid skipper duty' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 093'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'skipper' is not null and p_action not in ('skipper','read','report') then
   raise exception 'Finish skipper duty first';
 end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='skipper' then
   declare
     duty94 jsonb:=p.driver_life->'skipper';
     stats94 jsonb:=coalesce(p.driver_life->'skipperStats','{}');
     stage94 text:=duty94->>'stage';
     side94 int:=(duty94->>'side')::int;
     trips94 int:=(duty94->>'trips')::int;
     people94 int:=(duty94->>'passengers')::int;
     practice94 boolean:=(duty94->>'practice')::boolean;
     now94 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life->'ticket' is not null or p.driver_life->'skiff' is not null
       or p.driver_life->>'arrival'='3' or p.driver_life#>'{work,shift}' is not null
       or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid skipper duty'; end if;
     delta:=0;
     if duty94 is null then
       if (k in ('hire','practice') and abs(p_x+325) between 30.4 and 33.7 and abs(p_z-499.5)<=2.4) is not true
         then raise exception 'Not on pontoon'; end if;
       duty94:=jsonb_build_object('side',case when p_x< -325 then -1 else 1 end,'stage','moored',
         'practice',k='practice','trips',0,'passengers',0,'count',0);
     elsif k='abort' or (k='finish' and stage94='moored') then
       delta:=people94*2000;
       if trips94>0 and not practice94 then
         p.driver_life:=p.driver_life||jsonb_build_object('skipperStats',jsonb_build_object(
           'trips',coalesce((stats94->>'trips')::int,0)+trips94,
           'passengers',coalesce((stats94->>'passengers')::int,0)+people94,
           'income',coalesce((stats94->>'income')::bigint,0)+delta));
       end if;
       duty94:=null;
     elsif stage94='sailing' then
       if (k='moor' and now94>=(duty94->>'started')::bigint+8000 and abs(p_speed)<=.65
         and abs(p_x+325+side94*26.8)<=1.6 and abs(p_z-499.5)<=1) is not true then
         raise exception 'Invalid skiff docking'; end if;
       duty94:=(duty94-'started')||jsonb_build_object('stage','moored','side',-side94,
         'trips',trips94+1,'passengers',people94+(duty94->>'count')::int,'count',0);
     elsif (abs(p_x+325-side94*26.8)<=.1 and abs(p_z-499.5)<=.1) is not true then
       raise exception 'Wrong mooring';
     elsif stage94='moored' and not practice94 and k ~ '^load:[1-6]$' then
       if right(k,1)::int>8-trips94%5 then raise exception 'Queue too short'; end if;
       duty94:=duty94||jsonb_build_object('count',right(k,1)::int,'stage','loaded');
     elsif stage94='loaded' and k='collect' then
       duty94:=duty94||jsonb_build_object('stage','paid');
     elsif k='cast' and (stage94='paid' or (practice94 and stage94='moored')) then
       duty94:=duty94||jsonb_build_object('stage','sailing','started',now94);
     else raise exception 'Invalid skipper duty'; end if;
     p.driver_life:=p.driver_life-'skipper';
     if duty94 is not null then p.driver_life:=p.driver_life||jsonb_build_object('skipper',duty94); end if;
   end;
 $sql$||marker);
end $migration$;

-- Apply after 030. Extend the locked career transaction and its replay ledger.
begin;
alter table public.vdo_profiles add column if not exists road jsonb not null default '{}';
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
 marker text:='   elsif p_action in (''plate'',''equip_plate'') then';
begin
 if position('road care 031' in src)>0 then return; end if;
 if position(marker in src)=0 or position('update public.vdo_profiles set plates=' in src)=0 then
   raise exception 'Apply 030 first';
 end if;
 src:=replace(src,' pickup boolean:=',' due jsonb; insured jsonb; station jsonb; unit int; pickup boolean:=');
 src:=replace(src,' if p_action is distinct from ''read'' then',$code$
 -- road care 031
 due:=coalesce(p.road->'due','[]');
 insured:=coalesce(p.road->'insured','{}');
 if p_action='accept' and k='vip' and jsonb_array_length(due)>=3 then raise exception 'Low reputation'; end if;
 if p_action is distinct from 'read' then$code$);
 src:=replace(src,marker,$branch$   elsif p_action='report' then
     if k in ('front','rear','left','right','speed','wrong','red','park') then
       if k in ('front','rear','left','right') then
         p.road:=jsonb_set(p.road,'{crashes}',jsonb_build_array(k)||(coalesce(p.road->'crashes','[]')-9));
       elsif jsonb_array_length(due)<10 then
         p.road:=jsonb_set(p.road,'{due}',due||jsonb_build_array(k));
       end if;
     else raise exception 'Invalid incident'; end if;
   elsif p_action='fine' then
     if (due ? k) is not true then raise exception 'Missing ticket'; end if;
     delta:=case k when 'speed' then -20000 when 'red' then -40000 when 'wrong' then -50000 else -15000 end;
     select jsonb_agg(value order by ordinality) into due from jsonb_array_elements(due)
       with ordinality where ordinality<>(select min(i) from jsonb_array_elements_text(due) with ordinality t(v,i) where v=k);
     p.road:=p.road||jsonb_build_object('due',coalesce(due,'[]'),'paid',jsonb_build_array(k)||(coalesce(p.road->'paid','[]')-9));
   elsif p_action in ('fuel','insure','roadfix','tow') then
     if cycling or (powered and p_action<>'fuel') or
       (abs(p_speed)<=.1 and p_damage between 0 and 100 and p_energy between 0 and 100) is not true
       then raise exception 'Invalid roadside service'; end if;
     if p_action<>'fuel' then k:=p.vehicle; end if;
     energy:=least(energy,p_energy);
     damage:=greatest(damage,p_damage);
     if p_action='fuel' then
       -- vdo3 energy stops in generator order
       if k is null or k !~ '^[0-9]{1,3}:[0-9]{1,5}$' then raise exception 'Invalid station'; end if;
       tier:=split_part(k,':',1)::int;
       station:='[[142.37,-13.13],[797.27,-2.26],[1472.61,-28.81],[2012.62,2.36],[2696.68,-5.92],[3211.8,0.03],[1403.22,-639.61],[1691.5,-649.39],[2041.72,-658.29],[953.71,543.64],[1183.3,1269.17],[2077.73,1263.3],[2459.4,1269.1],[2643.31,1288.85],[2874.16,991.86],[3001.07,1303.91],[3879.92,-72.41],[1617.55,167.81],[239.78,-409.77],[305.85,-323.13],[1707.14,-403.04],[3675.28,487.57],[2400.35,-679.1]]'::jsonb->tier;
       unit:=((case when p.vehicle in ('vf3','dat-ebike') then 120 else 200 end)
          +((((clock_timestamp() at time zone 'Asia/Ho_Chi_Minh')::date-date '1970-01-01')*7+tier*11)%31-15)*2)
          *(case when starter and not powered then 9 else 1 end);
       if (energy<100 and k=tier::text||':'||unit::text and
          (p_x-(station->>0)::float8)^2+(p_z-(station->>1)::float8)^2<=625) is not true
          then raise exception 'Invalid station or quote'; end if;
       delta:=-ceil(100-energy)::int*unit;
       if p.active is not null then
         p.active:=p.active||jsonb_build_object('fuelPaid',coalesce((p.active->>'fuelPaid')::bigint,0)-delta);
       end if;
       energy:=100;
     elsif p_action='insure' then
       if damage>0 or insured ? p.vehicle then raise exception 'Invalid insurance'; end if;
       delta:=-25000;
       insured:=insured||jsonb_build_object(p.vehicle,true);
     else
       if damage<=0 then raise exception 'No damage'; end if;
       price:=ceil(damage)::int*500*(case when starter then 9 else 1 end);
       if insured ? p.vehicle then price:=ceil(price/4.0); end if;
       delta:=-price-(case when p_action='tow' then 30000 else 10000 end);
       insured:=insured-p.vehicle;
       if p.active->>'status'='picked_up' then
         p.active:=p.active||jsonb_build_object('damaged',coalesce((p.active->>'damaged')::boolean,false)
           or damage>(p.active->>'damage')::float8,'damage',0);
       end if;
       damage:=0;
     end if;
     p.road:=jsonb_set(p.road,'{insured}',insured);
     p.garage:=p.garage||jsonb_build_object(p.vehicle,kit||jsonb_build_object('damage',damage,'energy',energy));
$branch$||marker);
 src:=replace(src,'update public.vdo_profiles set plates=', 'update public.vdo_profiles set road=p.road,plates=');
 execute src;
end $migration$;
commit;

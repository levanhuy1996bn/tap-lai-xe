-- Apply after 031. Keep the public RPC, revision and replay checks.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_career(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
 marker text:=' if p_action is null or p_action not in (''invest'',''dispatch'',''settle'') then';
begin
 if position('fleet wash 032' in src)>0 then return; end if;
 if position(marker in src)=0 or position('road care 031' in pg_get_functiondef('public.vdo_career_before_business'::regproc))=0 then
   raise exception 'Expected career schema after 031';
 end if;
 src:=replace(src,marker,$branch$
 -- fleet wash 032
 if p_action in ('recruit','haul','payout','wash') or
    (k='transport' and p_action in ('invest','dispatch','settle')) then
   select * into strict p from public.vdo_profiles where owner=u for update;
   if p_id is null or p_revision is distinct from p.revision or
      p.changed_at>clock_timestamp()-interval '150 milliseconds' then raise exception 'Stale fleet action'; end if;
   mult:=case when 'dat-city-bike'=any(p.owned) then 10 else 1 end;
   stamp:=floor(extract(epoch from clock_timestamp())*1000);
   if p_action='wash' then
     -- Stable vdo3 garage stops, verified against the generator in tests.
     if p.vehicle like 'dat-%' or p.active->>'kind'='bus' or
       (abs(p_speed)<=.1 and exists(select from jsonb_array_elements('[[1095.6457,-8.3557,0.2526,-0.9676],[1856.7622,28.0168,0.3083,0.9513],[2439.4426,5.312,-0.0605,0.9982],[2996.9999,14.7095,0.0404,0.9992],[3669.405,10.2113,-0.142,0.9899],[-553.4335,-636.2618,-0.0321,0.9995],[-99.5744,-664.077,-0.3709,0.9287],[954.7488,-325.327,0.9996,0.0291],[1138.7199,-659.0303,-0.0961,0.9954],[2327.0829,-658.7068,0.3651,0.931],[2658.2339,-613.8842,-0.2613,0.9653],[3290.904,-626.4259,-0.1546,0.988],[-415.2823,1296.4621,0.1433,0.9897],[3307.9669,1314.1887,-0.2882,0.9576],[-683.8878,482.723,-0.9985,-0.0549],[-630.5922,1139.8662,-0.9973,-0.0732],[186.5133,-78.5028,0.005,-1],[753.5084,-52.0984,-0.2292,-0.9734],[1576.4057,-29.16,0.0039,-1],[2147.1473,-75.4272,0.2264,0.974],[3333.2433,-42.3471,0.2172,0.9761],[484.965,-153.6254,-0.0862,0.9963],[2763.3541,-178.5388,0.0598,0.9982],[280.4203,181.1882,0.0093,1],[-23.95,85.7278,-1,0],[2725.9791,156.1334,-0.0484,0.9988],[173.3703,-344.694,0.9935,-0.1141],[394.2167,-543.9023,-0.0073,1],[857.333,254.6038,0.1282,0.9918],[805.3876,517.9965,0.9994,0.0338],[1072.2256,565.7782,-0.0497,0.9988],[1455.2351,-333.6589,0.9721,0.2345],[1746.3553,-245.0322,0.033,0.9995],[1640.5925,-537.1213,-0.1115,0.9938],[2811.5396,416.2746,-0.0388,-0.9992],[2919.737,683.9871,0.5832,0.8124],[3404.0422,249.0562,0.1629,0.9866],[3431.5716,568.9206,-0.0479,0.9989],[3675.5969,355.6773,-0.9888,0.1493],[825.4437,-603.0481,0.1025,0.9947],[2244.5033,-340.1973,1,-0.0098],[2871.1243,-438.0921,0.997,0.0775],[3519.4899,-305.7947,1,0.0097],[-104.7786,1254.3592,-0.26,0.9656],[215.7255,1285.2512,0.007,1],[314.4858,801.6209,-1,0.008],[516.8842,1300.7025,0.2255,0.9742],[860.9546,1318.1597,0.371,0.9286],[954.9897,912.6333,-1,0.0093],[1134.8017,1272.5544,0.1074,0.9942],[1416.3343,1311.618,-0.0587,0.9983],[1610.6901,490.3867,-0.9998,-0.0176],[1703.2956,1288.3517,0.009,1],[2126.6493,1265.276,-0.0954,0.9954],[2241.3019,445.4584,-1,-0.0045],[2494.5807,1276.1893,-0.2212,0.9752],[2787.1115,1303.4699,0.2305,0.9731],[2873.2562,1040.5139,-0.9997,0.0256],[3516.9384,1007.8159,-1,0.0043],[-631.0832,-388.003,-0.9291,-0.3699],[-652.0803,191.0684,-0.9867,0.1627],[-601.9134,774.517,-0.9992,0.04],[-395.1988,32.7811,0.2349,-0.972]]'::jsonb) g
        cross join lateral (select p_x-(g->>0)::float8 as dx,p_z-(g->>1)::float8 as dz,
         (g->>2)::float8 as nx,(g->>3)::float8 as nz) bay
        where abs(dx*nx+dz*nz)<=.951 and abs(dx*nz-dz*nx)<=5.001)) is not true
       then raise exception 'Invalid wash stop'; end if;
     k:=p.vehicle;
     p.care:=p.care||jsonb_build_object(k,coalesce(p.care->k,'{}')||'{"dirt":0}'::jsonb);
   elsif p.active is not null then raise exception 'Finish active job';
   elsif p_action='invest' and p_key='transport' and p.xp>=1000 and not (p.business ? 'transport') then
     delta:=-5000000*mult;
     p.business:=p.business||jsonb_build_object(k,jsonb_build_object('cost',-delta,'count',0,'gross',0,'expenses',0));
   elsif p.business ? 'transport' and k in ('an','vy','son') and p_action in ('recruit','haul','payout') then
     driver:=k;
     k:='fleet_'||driver;
     shop:=p.business->k;
     shift_data:=nullif(shop->'shift','null'::jsonb);
     vehicle_id:=args[2];
     if p_action='recruit' and shop is null and cardinality(args)=1 and
       not exists(select from jsonb_each(p.business) where value->'shift'->>'driver'=driver) then
       delta:=-mult*(case driver when 'an' then 120000 when 'vy' then 200000 else 320000 end);
       shop:=jsonb_build_object('cost',-delta,'count',0,'gross',0,'expenses',0);
     elsif p_action='haul' and cardinality(args)=3 and shop is not null and shift_data is null then
       category:=case when vehicle_id in ('truck-c1','tipper','coach') then 'son' when vehicle_id like 'dat-%' then 'an' else 'vy' end;
       if (category=driver and vehicle_id=any(p.owned) and vehicle_id<>p.vehicle
         and vehicle_id<>case when mult=10 then 'dat-city-bike' else 'xforce' end
         and coalesce((p.garage->vehicle_id->>'energy')::float8,100)>0
         and coalesce((p.garage->vehicle_id->>'damage')::float8,0)<100
         and ((args[3]='local' and driver in ('an','vy')) or (args[3]='regional' and driver in ('vy','son'))
           or (args[3]='depot' and driver='son'))) is not true
         or exists(select from jsonb_each(p.business) where value->'shift'->>'driver'=driver or value->'shift'->>'vehicle'=vehicle_id)
         then raise exception 'Unavailable driver or vehicle'; end if;
       select hours,gross,expenses,salary,fuel into strict gate,receipts,spending,wage,travel
       from (values ('local',2,170000,55000,30000,15000),('regional',4,410000,130000,60000,40000),
         ('depot',6,690000,205000,95000,70000)) r(name,hours,gross,expenses,salary,fuel) where name=args[3];
       price:=least(5,(shop->>'count')::int/3);
       receipts:=receipts+price*5000;
       shift_data:=jsonb_build_object('driver',driver,'vehicle',vehicle_id,'id',p.revision+1,'route',args[3],
         'level',price,'due',stamp+gate*3600000,'gross',receipts*mult,'expenses',spending*mult,
         'wage',wage*mult,'travel',travel*mult,'net',(receipts-spending-wage-travel)*mult);
       shop:=shop||jsonb_build_object('shift',shift_data);
     elsif p_action='payout' and cardinality(args)=2 and args[2]=shift_data->>'id' and stamp>=(shift_data->>'due')::bigint then
       delta:=(shift_data->>'net')::int;
       shop:=shop||jsonb_build_object('last',shift_data,'shift',null,'count',(shop->>'count')::int+1,
         'gross',(shop->>'gross')::bigint+(shift_data->>'gross')::int,
         'expenses',(shop->>'expenses')::bigint+(shift_data->>'gross')::int-delta);
     else raise exception 'Invalid fleet action'; end if;
     p.business:=p.business||jsonb_build_object(k,shop);
   else raise exception 'Unavailable transport'; end if;
   if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
     values(u,p.revision+1,p_id,p_action,k,delta);
   update public.vdo_profiles set business=p.business,care=p.care,balance=p.balance+delta,
     revision=p.revision+1,changed_at=clock_timestamp() where owner=u;
   return public.vdo_career_before_business();
 end if;
$branch$||marker);
 execute src;
end $migration$;
commit;

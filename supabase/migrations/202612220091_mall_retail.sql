-- Use the existing profile lock, revision, ledger and idempotent receipts.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid mall order' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Missing career transaction'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='mall' then
   declare
     shop jsonb:=coalesce(p.driver_life->'mall','{}');
     orders91 jsonb:=coalesce(shop->'orders','{}');
     op91 text:=split_part(k,':',1);
     sku text:=split_part(k,':',2);
     receipt91 jsonb:=orders91->sku;
     address91 text:=receipt91->>'home';
     room91 jsonb:=coalesce(p.estate->'rooms'->address91,'{"bed":0}');
     prices91 jsonb:='{"coral":3500,"jade":4000,"radio":5000,"timer":3000,"plant":15000,"lamp":25000,"bay":1500,"street":2000,"rice":2500,"noodle":2000,"film":3000,"play":1000}';
     other91 text:='{"coral":"jade","jade":"coral","radio":"timer","timer":"radio","plant":"lamp","lamp":"plant","bay":"street","street":"bay"}'::jsonb->>sku;
     free91 int;
   begin
     if p.active is not null or (prices91 ? sku and k=op91||':'||sku) is not true then raise exception 'Invalid mall order'; end if;
     if op91<>'install' and (coalesce(p.driver_life#>>'{ticket,status}','') not in ('aboard','resting') and
        case when p.driver_life->>'arrival'='3' then (p_x-16)^2+p_z^2<=9
        else (p_x-420.214)^2+(p_z+124.303)^2<=441 or (p_x-333)^2+(p_z+366)^2<=196 or
          (p_x+367)^2+(p_z-257)^2<=81 end) is not true then raise exception 'Outside mall'; end if;
     delta:=0;
     if op91='buy' and receipt91 is null then
       delta:=-(prices91->>sku)::int;
       if sku in ('rice','noodle') then
         p.driver_life:=p.driver_life||jsonb_build_object('meal',greatest((p.driver_life->>'meal')::bigint,
           floor(extract(epoch from clock_timestamp())*1000)::bigint)+600000);
       elsif sku in ('plant','lamp') then
         if (p.home=any(p.homes)) is not true or p.estate->'rooms'->p.home ? sku then raise exception 'Invalid delivery'; end if;
         orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','sealed','home',p.home));
       else orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','sealed')); end if;
     elsif op91 in ('refund','swap') and receipt91->>'state'='sealed' and other91 is not null then
       orders91:=orders91-sku;
       delta:=(prices91->>sku)::int;
       if op91='swap' then
         if orders91 ? other91 or room91 ? other91 then raise exception 'Duplicate item'; end if;
         delta:=delta-(prices91->>other91)::int;
         orders91:=orders91||jsonb_build_object(other91,receipt91);
       end if;
     elsif op91='install' and sku in ('plant','lamp') and receipt91->>'state'='sealed'
       and address91=any(p.homes) and not(room91 ? sku) and p.estate->'leases'->address91 is null then
       select n into free91 from generate_series(0,11) n where not exists
         (select 1 from jsonb_each_text(room91) where value=n::text) order by n limit 1;
       if free91 is null then raise exception 'Room full'; end if;
       p.estate:=p.estate||jsonb_build_object('rooms',coalesce(p.estate->'rooms','{}')||
         jsonb_build_object(address91,room91||jsonb_build_object(sku,free91)));
       orders91:=orders91-sku;
     elsif op91='use' and receipt91 is not null and sku not in ('plant','lamp','rice','noodle') then
       if sku in ('film','play') then orders91:=orders91-sku;
       else orders91:=orders91||jsonb_build_object(sku,jsonb_build_object('state','used')); end if;
       if sku in ('coral','jade') then
         shop:=shop||jsonb_build_object('wear',case when shop->>'wear'=sku then null else sku end);
       end if;
     else raise exception 'Invalid mall order'; end if;
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     p.driver_life:=p.driver_life||jsonb_build_object('mall',shop||jsonb_build_object('orders',orders91));
   end;
 $sql$||marker);
end $migration$;

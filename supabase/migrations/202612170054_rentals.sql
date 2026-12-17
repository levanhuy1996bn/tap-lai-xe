-- Rental slots share the fleet's vehicle reservation and market withdrawal checks.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 marker text:=' -- fleet wash 032';
begin
 if position('rentals 054' in src)>0 then return; end if;
 if position(marker in src)=0 or position('municipal 053' in pg_get_functiondef('public.vdo_career_before_business'::regproc))=0
 then raise exception 'Apply through 053 first'; end if;
 src:=replace(src,marker,$branch$
 -- rentals 054
 if p_action in ('rent_out','rent_return') then
   select * into strict p from public.vdo_profiles where owner=u for update;
   if p_id is null or p_revision is distinct from p.revision or
      p.changed_at>clock_timestamp()-interval '150 milliseconds' then raise exception 'Stale rental'; end if;
   vehicle_id:=args[1];
   if (p.active is null and cardinality(args)=2 and vehicle_id=any(p.owned)
       and vehicle_id<>p.vehicle) is not true then raise exception 'Unavailable rental'; end if;
   k:='rental_'||vehicle_id;
   shop:=coalesce(p.business->k,'{"gross":0,"expenses":0,"count":0,"cost":0}'::jsonb);
   shift_data:=nullif(shop->'shift','null'::jsonb);
   stamp:=floor(extract(epoch from clock_timestamp())*1000);
   if p_action='rent_out' then
     if args[2] not in ('2','6','12') or vehicle_id=(case when 'dat-city-bike'=any(p.owned) then 'dat-city-bike' else 'xforce' end)
       or coalesce((p.garage->vehicle_id->>'energy')::float8,100)<=0
       or coalesce((p.garage->vehicle_id->>'damage')::float8,0)>=100
       or exists(select from jsonb_each(p.business) where value->'shift'->>'vehicle'=vehicle_id)
     then raise exception 'Unavailable rental'; end if;
     mult:=case when 'dat-city-bike'=any(p.owned) then 10 else 1 end;
     price:=mult*case when vehicle_id like 'dat-%' then 4000 when vehicle_id in ('truck-c1','tipper','coach') then 36000 else 20000 end;
     receipts:=price*args[2]::int;
     spending:=receipts/5;
     shift_data:=jsonb_build_object('vehicle',vehicle_id,'id',p.revision+1,'hours',args[2]::int,
       'due',stamp+args[2]::bigint*3600000,'deposit',price*4,'gross',receipts,'expenses',spending,'net',receipts-spending);
     shop:=shop||jsonb_build_object('shift',shift_data);
     delta:=0;
   else
     if (shift_data->>'vehicle'=vehicle_id and args[2]=shift_data->>'id' and stamp>=(shift_data->>'due')::bigint) is not true
     then raise exception 'Rental not due'; end if;
     delta:=(shift_data->>'net')::int;
     shop:=shop||jsonb_build_object('shift',null,'last',shift_data,'count',(shop->>'count')::int+1,
       'gross',(shop->>'gross')::bigint+(shift_data->>'gross')::int,
       'expenses',(shop->>'expenses')::bigint+(shift_data->>'expenses')::int);
   end if;
   insert into public.vdo_ledger(owner,revision,request_id,action,kind,amount)
     values(u,p.revision+1,p_id,p_action,vehicle_id,delta);
   update public.vdo_profiles set business=p.business||jsonb_build_object(k,shop),balance=p.balance+delta,
     revision=p.revision+1,changed_at=clock_timestamp() where owner=u;
   return public.vdo_career_before_business();
 end if;
$branch$||marker);
 execute src;
end $migration$;
commit;

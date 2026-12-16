-- Apply after 036. Preserve existing vehicles, XP gates and the unsellable Xforce.
begin;
do $$
declare
 garage text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 market text:=pg_get_functiondef('vdo_private.car_market'::regproc);
 social text:=pg_get_functiondef('public.vdo_social'::regproc);
 row_price record;
begin
 if position('vehicle prices 037' in garage)>0 then return; end if;
 for row_price in select * from (values
   ('vf3',140000,35000000),('minibus',315000,80000000),('truck-c1',380000,100000000),
   ('tipper',470000,135000000),('coach',580000,170000000),('bmw-330i',670000,250000000)
 ) as catalog(model,old_price,new_price)
 loop
   if position(format('when %L then %s',row_price.model,row_price.old_price) in garage)=0
     or position(','||row_price.old_price||',' in market)=0 then raise exception 'Unexpected catalog for %',row_price.model; end if;
   garage:=replace(garage,format('when %L then %s',row_price.model,row_price.old_price),
     format('when %L then %s',row_price.model,row_price.new_price));
   market:=replace(market,','||row_price.old_price||',',','||row_price.new_price||',');
   if row_price.model in ('vf3','truck-c1','bmw-330i') then
     if position('else '||row_price.old_price||' end' in social)=0 then raise exception 'Unexpected friend catalog'; end if;
     social:=replace(social,'else '||row_price.old_price||' end','else '||row_price.new_price||' end');
   end if;
 end loop;
 -- Never charge more than the price in the accepted friend offer.
 if position('if p_value is distinct from offer' in social)=0 then raise exception 'Unexpected offer check'; end if;
 social:=replace(social,'if p_value is distinct from offer',
   'if price is distinct from (offer->>''price'')::integer or p_value is distinct from offer');
 execute replace(garage,'price:=case k when ''minibus''','/* vehicle prices 037 */ price:=case k when ''minibus''');
 execute market;
 execute social;
 -- Expire low-price listings. Sellers can repost at a newly chosen percentage.
 update vdo_private.car_ads set posted=now()-interval '8 days'
 where not starter and price<1000000 and posted>now()-interval '7 days';
end $$;
commit;
select '037' as version,position('vehicle prices 037' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as prices_ready;

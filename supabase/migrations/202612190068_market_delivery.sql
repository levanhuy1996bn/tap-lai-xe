-- Select the transferred car in the same write as ownership and payment.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.car_market'::regproc);
 marker text:='set owned=buyer.owned,garage=buyer.garage';
begin
 if position('showroom delivery 068' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected vehicle transfer in car_market'; end if;
 execute replace(src,marker,$sql$set vehicle=case when op='market_buy' then car else buyer.vehicle end, -- showroom delivery 068
   owned=buyer.owned,garage=buyer.garage$sql$);
end $migration$;
commit;

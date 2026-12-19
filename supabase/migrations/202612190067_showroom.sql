-- The vdo3 showroom stop and its width + 6 m interaction radius match game/dealer.js.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career'::regproc);
 marker text:='if p_revision is distinct from p.revision or p_id is null then raise exception ''Stale action''; end if;';
begin
 if position('Showroom stop required' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected career revision guard'; end if;
 execute replace(src,marker,marker||$sql$
 if p_action in ('buy','order','market_buy','auction_bid') and
    (p_x is null or p_z is null or p_speed is null or not (abs(p_speed)<0.1 and
     (p_x-381.70904856980053)^2+(p_z+6.796112743388835)^2 < 14.6^2)) then
   raise exception 'Showroom stop required';
 end if;
 $sql$);
end $migration$;
commit;

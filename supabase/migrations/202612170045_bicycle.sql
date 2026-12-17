-- After 044. Keep dat-city-bike as the starter economy marker.
do $$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 anchor text:=$a$if starter or k in ('dat-ebike','dat-underbone','dat-scooter') then$a$;
begin
 if position('bicycle 045' in src)>0 then return; end if;
 if position('online 044' in pg_get_functiondef('public.vdo_convoy'::regproc))=0
    or position(anchor in src)=0 then raise exception 'Expected garage and online 044'; end if;
 execute replace(src,anchor,$b$if starter or k in ('dat-road-bike','dat-ebike','dat-underbone','dat-scooter') then -- bicycle 045$b$);
end $$;

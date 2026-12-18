-- Prices in game dong. Preserve the owner lock, request id and revision checks.
begin;
create or replace function vdo_private.tank_litres(model text) returns integer
language sql immutable set search_path='' as $$
 select case model
   when 'xforce' then 42
   when 'manual' then 45
   when 'sedan' then 45
   when 'hatchback' then 40
   when 'bmw-330i' then 59
   when 'mercedes-glc' then 62
   when 'truck-c1' then 75
   when 'isuzu-nqr' then 100
   when 'volvo-fh-container' then 400
   when 'minibus' then 80
   when 'coach' then 250
   when 'tipper' then 150
   when 'dat-scooter' then 5
   when 'dat-underbone' then 4
   when 'pro-courier' then 6
   when 'pro-ambulance' then 80
   when 'pro-fire' then 180
   when 'pro-ladder' then 220
   when 'pro-tow' then 100
   when 'pro-flatbed' then 120
   when 'pro-tractor' then 90
   when 'pro-harvest' then 160
   when 'pro-farm' then 35
   when 'pro-digger' then 200
   when 'pro-roller' then 120
   when 'pro-mixer' then 200
   when 'pro-refuse' then 180
   when 'pro-sweeper' then 80
   when 'pro-spray' then 120
   when 'pro-reefer' then 110
   when 'pro-tanker' then 220
   when 'pro-prime' then 400
   when 'pro-citybus' then 220
   when 'pro-limo' then 80
   when 'pro-baggage' then 45
   when 'pro-stairs' then 60
   when 'pro-van' then 65
   when 'vf5' then 0 when 'electric' then 0 when 'pro-taxi' then 0 when 'vf3' then 0 when 'dat-ebike' then 0
   when 'dat-city-bike' then 0 when 'dat-road-bike' then 0 else 45 end
$$;
revoke all on function vdo_private.tank_litres(text) from public,anon,authenticated;

do $migration$
declare src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('fuel litres 065' in src)>0 then return; end if;
 if position('company 064' in pg_get_functiondef('public.vdo_convoy'::regproc))=0 then raise exception 'Apply through 064'; end if;
 for patch in select * from (values
 ($a$     if delta>=0 then raise exception 'Already serviced';$a$,$b$     tank:=vdo_private.tank_litres(k);
     if tank>0 then
       delta:=-(case when starter and k not like 'dat-%' and k<>'pro-courier' then 9 else 1 end)*
         ceil(coalesce((kit->>'damage')::float8,0))::int*500-
         18*ceil((100-coalesce((kit->>'energy')::float8,100))*tank*10-1e-7)::int;
     end if;
     if delta>=0 then raise exception 'Already serviced';$b$),
 ($a$station jsonb; unit int;$a$,$b$station jsonb; unit int; tank int; refill int; -- fuel litres 065
 $b$),
 ($a$'^[0-9]{1,3}:[0-9]{1,5}$'$a$,$b$'^[0-9]{1,3}:[0-9]{1,5}(:[1-9][0-9]{0,5})?$'$b$),
 ($a$       if (energy<100 and k=tier::text||':'||unit::text and$a$,$b$       tank:=vdo_private.tank_litres(p.vehicle);
       if tank>0 then
         refill:=nullif(split_part(k,':',3),'')::int;
         if (refill between 1 and ceil((100-energy)*tank*10-1e-7)::int) is not true
           then raise exception 'Invalid station or quote'; end if;
       end if;
       if (energy<100 and k=tier::text||':'||case when tank>0 then '18000:'||refill::text else unit::text end and$b$),
 ($a$       delta:=-ceil(100-energy)::int*unit;$a$,$b$       delta:=case when tank>0 then -18*refill else -ceil(100-energy)::int*unit end;$b$),
 ($a$       energy:=100;
     elsif p_action='insure'$a$,$b$       energy:=case when tank>0 then least(100,energy+refill/(tank*10.0)) else 100 end;
     elsif p_action='insure'$b$),
 ($a$       delta:=-ceil(100-energy)::int * (case when starter and not powered then 9 else 1 end) * (case when p.vehicle in ('vf3','dat-ebike','pro-taxi') then 120 else 200 end);$a$,$b$       tank:=vdo_private.tank_litres(p.vehicle);
       if tank>0 then
         delta:=-18*ceil((100-energy)*tank*10-1e-7)::int;
       else
       delta:=-ceil(100-energy)::int * (case when starter and not powered then 9 else 1 end) * (case when p.vehicle in ('vf3','dat-ebike','pro-taxi') then 120 else 200 end);
       end if;$b$)
 ) as edits(before_text,after_text) loop
   if position(patch.before_text in src)=0 then raise exception 'Unexpected fuel schema %',patch.before_text; end if;
   src:=replace(src,patch.before_text,patch.after_text);
 end loop;
 execute src;
end $migration$;
commit;

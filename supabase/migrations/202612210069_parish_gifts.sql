-- Price, location, collection and debit share the existing locked career write.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''contract'' and k=''five''';
begin
 if position('Invalid parish gift' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected driver life 040'; end if;
 execute replace(src,marker,$sql$
   elsif p_action='gift' then
     if not exists (
       select from (values
         ('anh-sao',120,440),('an-binh',760,-220),('thien-an',1160,880),
         ('duc-ba',2440,-220),('thanh-giuse',2040,520),('fatima',520,1040),
         ('la-vang',1800,960),('man-coi',2680,940),('thanh-phero',3080,-220),('kito-vua',3320,980)
       ) as site(id,x,road_z)
       where k=site.id||':'||split_part(k,':',2)
         and abs(p_x-(site.x-64))<=2.25 and p_z-(site.road_z-51) between -3.83 and -2.15
         and abs(p_speed)<0.1
     ) or p.driver_life->'gifts' ? k then raise exception 'Invalid parish gift'; end if;
     delta:=case split_part(k,':',2) when 'candle' then -5000 when 'cross' then -12000
       when 'rosary' then -15000 when 'frame' then -18000 end;
     if delta is null then raise exception 'Invalid parish gift'; end if;
     p.driver_life:=p.driver_life||jsonb_build_object('gifts',
       coalesce(p.driver_life->'gifts','{}'::jsonb)||jsonb_build_object(k,true));
   $sql$||marker);
end $migration$;
commit;

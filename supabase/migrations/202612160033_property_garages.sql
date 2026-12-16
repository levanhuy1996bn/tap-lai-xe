-- Extend the locked transaction after 032. No new client write privileges.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
 marker text:='   elsif p.active is null and p_action=''enter''';
 yard_marker text:='cell in (''0'',''1'',''2'',''3'')';
begin
 if position('property garages 033' in src)>0 then return; end if;
 if position('fleet wash 032' in pg_get_functiondef('vdo_private.vdo_career'::regproc))=0 or
    position(marker in src)=0 or position(yard_marker in src)=0 or position('room|tile|garden' in src)=0
    then raise exception 'Apply 032 first and verify the career schema'; end if;
 src:=replace(src,marker,$actions$
   -- property garages 033
   elsif p.active is null and p_action='plot' and k in ('creek','grove') then
     select x,z,cost into strict goal_x,goal_z,price from (values
       ('creek',318.8903,-111.9033,160000),('grove',918.076,-88.8203,250000)
     ) a(name,x,z,cost) where name=k;
     if (abs(p_speed)<.1 and (p_x-goal_x)^2+(p_z-goal_z)^2<=289 and not (k=any(p.homes))
       and not (coalesce(p.estate->'plots','{}') ? k)) is not true then raise exception 'Invalid lot'; end if;
     delta:=-price*(case when starter then 100 else 1 end);
     p.estate:=p.estate||jsonb_build_object('plots',coalesce(p.estate->'plots','{}')||jsonb_build_object(k,'land'));
   elsif p.active is null and p_action='build' and k ~ '^(creek|grove):(modern|duplex)$' then
     house_id:=split_part(k,':',1);
     item_id:=split_part(k,':',2);
     if p.estate->'plots'->>house_id is distinct from 'land' or house_id=any(p.homes) then raise exception 'Land required'; end if;
     delta:=-(case item_id when 'modern' then 240000 else 350000 end)*(case when starter then 100 else 1 end);
     p.homes:=array_append(p.homes,house_id);
     p.estate:=jsonb_set(p.estate,array['plots',house_id],to_jsonb(item_id));
   elsif p.active is null and p_action='expand' and k=any(p.homes) and k<>'room' then
     tier:=coalesce((p.estate->'capacity'->>k)::int,3);
     if tier not in (3,6) or coalesce(p.estate->'leases','{}') ? k then raise exception 'Unavailable expansion'; end if;
     delta:=-(case tier when 3 then 90000 else 160000 end)*(case when starter then 100 else 1 end);
     p.estate:=p.estate||jsonb_build_object('capacity',coalesce(p.estate->'capacity','{}')||jsonb_build_object(k,tier+3));
   elsif p.active is null and p_action='homepark' and k in ('creek','grove') and k=any(p.homes) then
     goal_x:=case k when 'creek' then 320.8903 else 916.076 end;
     goal_z:=case k when 'creek' then -111.9033 else -88.8203 end;
     if (abs(p_speed)<.1 and abs(p_x-goal_x)<=1.85 and abs(p_z-goal_z)<=3.6
       and not (coalesce(p.estate->'leases','{}') ? k)) is not true then raise exception 'Invalid home bay'; end if;
     p.home:=k;
$actions$||marker);
 src:=replace(src,'room|tile|garden','room|tile|garden|creek|grove');
 src:=replace(src,$old$house_id in ('room','tile','garden')$old$,$new$house_id in ('room','tile','garden','creek','grove')$new$);
 src:=replace(src,yard_marker,$new$cell ~ '^[0-9]$' and cell::int<=coalesce((p.estate->'capacity'->>house_id)::int,3)$new$);
 src:=replace(src,$old$p_action='driveout' and item_id=any(p.owned)$old$,$new$p_action='driveout' and item_id=any(p.owned)
      and coalesce((p.garage->item_id->>'energy')::float8,100)>0
      and coalesce((p.garage->item_id->>'damage')::float8,0)<100$new$);
 src:=replace(src,$old$price:=case when starter then case house_id$old$,$new$price:=case
       when house_id in ('creek','grove') then (case house_id when 'creek' then 20000 else 24500 end)*(case when starter then 100 else 1 end)
       when starter then case house_id$new$);
 execute src;
end $migration$;
commit;

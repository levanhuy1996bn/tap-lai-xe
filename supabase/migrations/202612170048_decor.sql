-- Apply after 047. Reuse the locked profile, revision and idempotency checks.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='   -- housing 042';
begin
 if position('decor 048' in src)>0 then return; end if;
 if position(marker in src)=0 or to_regprocedure('public.vdo_maintenance(text)') is null
   then raise exception 'Apply through 047 first'; end if;
 src:=replace(src,marker,$branch$
   -- decor 048
   elsif p.active is null and p_action='arrange'
     and k ~ '^(room|tile|garden|creek|grove):(oak|sea|rose):[0-9abx]{6}$' then
     house_id:=split_part(k,':',1);
     if (house_id=any(p.homes) and not (coalesce(p.estate->'leases','{}') ? house_id)) is not true
       then raise exception 'Unavailable home'; end if;
     select jsonb_object_agg(f.name,strpos('0123456789ab',f.code)-1) into furniture
     from (select name,substr(split_part(k,':',3),idx::int,1) as code
       from unnest(array['bed','plant','desk','sofa','lamp','rug']) with ordinality as t(name,idx)) f
     where f.code<>'x';
     if furniture is null or
        (select count(distinct value)<>count(*) from jsonb_each_text(furniture)) or
        exists(select 1 from jsonb_object_keys(coalesce(p.estate->'rooms'->house_id,'{"bed":0}')) old_item
          full join jsonb_object_keys(furniture) new_item on old_item=new_item
          where old_item is null or new_item is null)
       then raise exception 'Invalid furniture layout'; end if;
     p.estate:=p.estate||jsonb_build_object(
       'rooms',coalesce(p.estate->'rooms','{}')||jsonb_build_object(house_id,furniture),
       'themes',coalesce(p.estate->'themes','{}')||jsonb_build_object(house_id,split_part(k,':',2)));
$branch$||marker);
 execute src;
end $migration$;
commit;

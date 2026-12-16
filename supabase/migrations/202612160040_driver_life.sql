-- Apply after 039. All effects and rewards stay in the existing locked transaction.
begin;
alter table public.vdo_profiles add column if not exists driver_life jsonb not null default '{}';
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('driver life 040' in src)>0 then return; end if;
 if position('service jobs 039' in src)=0 then raise exception 'Apply 039 first'; end if;
 for patch in select * from (values
 ($a$   elsif p_action in ('supply','consume') then$a$,$b$   elsif p_action='fleetcare' and p.active is null and p.business ? 'transport'
     and k=any(p.owned) and k<>p.vehicle and p.garage ? k
     and not exists(select from jsonb_each(p.business) where value->'shift'->>'vehicle'=k) then
     kit:=p.garage->k;
     delta:=-(case when starter and k not like 'dat-%' then 9 else 1 end)*
       (ceil(coalesce((kit->>'damage')::float8,0))::int*500+
        ceil(100-coalesce((kit->>'energy')::float8,100))::int*(case when k in ('vf3','dat-ebike') then 120 else 200 end));
     if delta>=0 then raise exception 'Already serviced'; end if;
     p.garage:=p.garage||jsonb_build_object(k,kit||'{"damage":0,"energy":100}'::jsonb);
   elsif p_action='contract' and k='five' and p.active is null and not (p.driver_life ? 'contract') then
     -- driver life 040
     p.driver_life:=p.driver_life||'{"contract":0}'::jsonb;
   elsif p_action in ('supply','consume') then$b$),
 ($a$when 'water' then 8000 end;$a$,$b$when 'water' then 8000 when 'milkTea' then 25000 when 'pho' then 40000 end;$b$),
 ($a$if a<=0 then raise exception 'Empty bag'; end if;$a$,$b$if a<=0 then raise exception 'Empty bag'; end if;
       if k in ('coffee','pho') then
         p.driver_life:=p.driver_life||jsonb_build_object(case when k='pho' then 'meal' else 'coffee' end,
           floor(extract(epoch from clock_timestamp())*1000)::bigint+case when k='pho' then 600000 else 300000 end);
       end if;$b$),
 ($a$k text:=p_key;$a$,$b$k text:=case when p_action='accept' and p_key ~ '^taxi:[1-6]$' then 'taxi' else p_key end;$b$),
 ($a$b:=case when p.station is null then$a$,$b$b:=case when k='intercity' then (array[6,2,3,7,1,0,4,5])[a+1] when p.station is null then$b$),
 ($a$   elsif p.active->>'id'=p_id::text then$a$,$b$     if k='taxi' and extract(hour from clock_timestamp() at time zone 'Asia/Ho_Chi_Minh') in (6,7,8,16,17,18) then
       p.active:=p.active||'{"rush":20000}'::jsonb;
     end if;
   elsif p.active->>'id'=p_id::text then$b$),
 ($a$     if k='taxi' and extract(hour$a$,$b$     if k='taxi' and p_key ~ '^taxi:[1-6]$' then
       b:=(a+1+mod(mod(b-a+8,8)-1+right(p_key,1)::int,7))%8;
       p.active:=p.active||jsonb_build_object('end',b);
     end if;
     if k='taxi' and extract(hour$b$),
 ($a$previous_level:=p.xp/100;$a$,$b$previous_level:=p.xp/100;
         xp_before_040:=p.xp;$b$),
 ($a$pickup boolean:=p_action='pickup';$a$,$b$pickup boolean:=p_action='pickup';
 xp_before_040 integer;$b$),
 ($a$if precise then p.xp:=p.xp+10; end if;$a$,$b$if (p.driver_life->>'meal')::bigint>extract(epoch from clock_timestamp())*1000 then
           p.xp:=p.xp+round((p.xp-xp_before_040)*0.05)::int;
         end if;
         if precise then p.xp:=p.xp+10; end if;$b$),
 ($a$delta:=delta+(p.xp/100-previous_level)*50000;$a$,$b$if k='taxi' and rating=5 then
           delta:=delta+15000; extras:=extras||'{"tip":15000}'::jsonb;
         end if;
         if k='taxi' and p.active ? 'rush' then
           delta:=delta+20000; extras:=extras||'{"rush":20000}'::jsonb;
         end if;
         if p.driver_life ? 'contract' then
           if (p.driver_life->>'contract')::int=4 then
             delta:=delta+100000; extras:=extras||'{"contract":100000}'::jsonb;
             p.driver_life:=p.driver_life-'contract';
           else
             p.driver_life:=p.driver_life||jsonb_build_object('contract',(p.driver_life->>'contract')::int+1);
           end if;
         end if;
         delta:=delta+(p.xp/100-previous_level)*50000;$b$),
 ($a$supplies=p.supplies,estate=$a$,$b$driver_life=p.driver_life,supplies=p.supplies,estate=$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing career clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;
commit;
select '040' as version,position('driver life 040' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as driver_life_ready;

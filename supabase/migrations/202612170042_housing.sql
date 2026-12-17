-- Apply after 041. Extend the existing locked, revision-checked ledger transaction.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
 social text:=pg_get_functiondef('public.vdo_social'::regproc);
 marker text:='   -- property garages 033';
begin
 if position('housing 042' in src)>0 then return; end if;
 if position(marker in src)=0 or position('modern|duplex' in src)=0 or
    position('''room'',coalesce(estate' in social)=0 then raise exception 'Check housing and social migrations'; end if;
 src:=replace(src,'modern|duplex','modern|duplex|apartment');
 src:=replace(src,'when ''modern'' then 240000 else 350000','when ''modern'' then 240000 when ''apartment'' then 420000 else 350000');
 src:=replace(src,marker,$actions$
   -- housing 042
   elsif p.active is null and p_action='decorate' and k ~ '^(room|tile|garden|creek|grove):(oak|sea|rose)$' then
     house_id:=split_part(k,':',1);
     if (house_id=any(p.homes) and not (coalesce(p.estate->'leases','{}') ? house_id)) is not true
       then raise exception 'Unavailable home'; end if;
     p.estate:=p.estate||jsonb_build_object('themes',coalesce(p.estate->'themes','{}')||jsonb_build_object(house_id,split_part(k,':',2)));
   elsif p.active is null and p_action='sellhome' and k in ('tile','garden','creek','grove') then
     if (k=any(p.homes) and p.home is distinct from k and not (coalesce(p.estate->'leases','{}') ? k)
       and not exists(select 1 from jsonb_each_text(coalesce(p.estate->'yard','{}')) where value like k||':%'))
       is not true then raise exception 'Unavailable home'; end if;
     price:=case k when 'tile' then case when starter then 5000000 else 85000 end
                   when 'garden' then case when starter then 45000000 else 240000 end
                   else ((case k when 'creek' then 160000 else 250000 end)+
                    (case p.estate->'plots'->>k when 'modern' then 240000 when 'duplex' then 350000 when 'apartment' then 420000 end))
                    *(case when starter then 100 else 1 end) end;
     if price is null then raise exception 'Unknown design'; end if;
     delta:=price*7/10;
     p.homes:=array_remove(p.homes,k);
     p.estate:=p.estate #- array['plots',k] #- array['rooms',k] #- array['capacity',k] #- array['themes',k];
     update public.vdo_links l set visits=l.visits-h.code from public.vdo_handles h
       where h.owner=u and u in (l.a,l.b) and l.visits->>h.code=k;
$actions$||marker);
 social:=replace(social,'''room'',coalesce(estate',$visit$'design',estate->'plots'->>shared,'theme',estate->'themes'->>shared,'room',coalesce(estate$visit$);
 social:=replace(social,'''code'',h.code,''state''',$badge$'code',h.code,'invited',l.accepted and exists(
   select 1 from public.vdo_profiles invited_house where invited_house.owner=h.owner
   and (l.visits->>h.code)=any(invited_house.homes)
   and not (coalesce(invited_house.estate->'leases','{}') ? (l.visits->>h.code))
 ),'state'$badge$);
 execute src;
 execute social;
end $migration$;
commit;

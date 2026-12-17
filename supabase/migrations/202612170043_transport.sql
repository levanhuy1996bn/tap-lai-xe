-- Apply after 042. All new payments use the existing locked career transaction.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 fleet text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 patch record;
begin
 if position('transport 043' in src)>0 then return; end if;
 if position('housing 042' in src)=0 then raise exception 'Apply 042 first'; end if;
 for patch in select * from (values
 ($a$   -- housing 042$a$,$b$
   -- transport 043
   elsif p.active is null and p_action='accept' and k='container' and p.vehicle='truck-c1' and p.xp>=350 then
     a:=case when p.station=3 then 3 else 2 end;
     p.active:=jsonb_build_object('kind',k,'id',p_id,'status','accepted','start',a,'end',5-a);
     p.stage_at:=clock_timestamp();
   -- housing 042$b$),
 ($a$when 'assist' then 195000$a$,$b$when 'container' then 440000 when 'assist' then 195000$b$),
 ($a$when 'assist' then 90$a$,$b$when 'container' then 145 when 'assist' then 90$b$),
 ($a$(cycling and k='bread,paper')$a$,$b$(cycling and k='bread,paper') or
      (k='food,parcel,express' and p.xp>=100 and not cycling and not powered)$b$),
 ($a$'end',destinations[2]));$a$,$b$'end',destinations[2]));
     if k='food,parcel,express' then
       p.active:=p.active||jsonb_build_object('leg',1);
       p.active:=jsonb_set(p.active,'{next}',(p.active->'next')||jsonb_build_object('leg',2,
         'next',jsonb_build_object('kind','express','leg',3,'start',destinations[2],'end',destinations[3])));
     end if;$b$),
 ($a$if k='taxi' and extract(hour$a$,$b$if k='taxi' then
       price:=case when extract(hour from clock_timestamp() at time zone 'Asia/Ho_Chi_Minh') between 6 and 17
          then case when b in (2,3) then 35000 else 0 end
          else case when b in (6,7) then 45000 else 0 end end;
       p.active:=p.active||jsonb_build_object('demand',price);
     end if;
     if k='taxi' and extract(hour$b$),
 ($a$if k='taxi' and rating=5 then$a$,$b$if k='taxi' and (p.active->>'demand')::int in (35000,45000) then
           price:=(p.active->>'demand')::int;
           delta:=delta+price; extras:=extras||jsonb_build_object('demand',price);
         end if;
         if safe and timely and precise then
           price:=case k when 'container' then 85000 when 'vip' then 75000 when 'bus' then 45000
             when 'assist' then 55000 when 'mechanic' then 55000 else 0 end;
           if price>0 then
             delta:=delta+price; extras:=extras||jsonb_build_object('quality',price);
           end if;
         end if;
         if k='taxi' and rating=5 then$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 if position($a$args[3]='depot' and driver='son'$a$ in fleet)=0 or position('(''depot'',6,690000' in fleet)=0
 then raise exception 'Check fleet 032'; end if;
 fleet:=replace(fleet,$a$args[3]='depot' and driver='son'$a$,$b$(args[3]='depot' and driver='son') or (args[3]='port' and driver='son' and vehicle_id='truck-c1') or (args[3]='airport' and driver='lan')$b$);
 fleet:=replace(fleet,'(''depot'',6,690000','(''port'',8,990000,290000,135000,105000),(''depot'',6,690000');
 fleet:=replace(fleet,$a$k in ('an','vy','son') and p_action in ('recruit'$a$,$b$k in ('an','vy','son','lan') and p_action in ('recruit'$b$);
 fleet:=replace(fleet,'when ''vy'' then 200000 else 320000','when ''vy'' then 200000 when ''lan'' then 280000 else 320000');
 fleet:=replace(fleet,'if (category=driver and vehicle_id','if ((category=driver or (category=''vy'' and driver=''lan'')) and vehicle_id');
 fleet:=replace(fleet,'(''port'',8,990000','(''airport'',5,560000,155000,85000,55000),(''port'',8,990000');
 execute src;
 execute fleet;
end $migration$;
commit;

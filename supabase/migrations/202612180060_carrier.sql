begin;
do $migration$
declare
 src text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 patch record;
begin
 if position('carrier 060' in src)>0 then return; end if;
 if position('regulars 059' in pg_get_functiondef('public.vdo_career_before_business'::regproc))=0 then raise exception 'Apply 059 first'; end if;
 for patch in select * from (values
 ($a$stamp bigint;$a$,$b$stamp bigint;
 fleet_day bigint;
 fleet_hours int;
 branch_key text;
 branch_bonus int;
 fleet_count bigint;$b$),
 ($a$if p_action in ('recruit','haul','payout','wash')$a$,$b$-- carrier 060
 if p_action in ('brand','branch','recruit','haul','payout','wash')$b$),
 ($a$   elsif p_action='invest' and p_key='transport'$a$,$b$   elsif p_action='brand' and p.business ? 'transport' then
     if (cardinality(args)=2 and k in ('truck','compass','anchor','wings') and args[2]=btrim(args[2])
       and args[2] ~ '^[A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ][A-Za-z0-9À-ÖØ-öø-ÿĂăĐđĨĩŨũƠơƯưẠ-ỹ .&-]{2,27}$') is not true
       then raise exception 'Invalid brand'; end if;
     p.business:=jsonb_set(p.business,'{transport}',(p.business->'transport')||jsonb_build_object('logo',k,'name',args[2]));
     k:='transport';
   elsif p_action='branch' and p.business ? 'transport' then
     select coalesce(sum((value->>'count')::bigint),0) into fleet_count from jsonb_each(p.business)
       where key in ('fleet_an','fleet_vy','fleet_lan','fleet_son');
     if (p_key in ('city','air','port') and fleet_count>=case k when 'city' then 3 when 'air' then 6 else 10 end
       and (p.business->'transport'->'branches'->k) is null) is not true then raise exception 'Unavailable branch'; end if;
     delta:=-mult*case k when 'city' then 900000 when 'air' then 1500000 else 2400000 end;
     p.business:=jsonb_set(p.business,'{transport,branches}',coalesce(p.business->'transport'->'branches','{}'::jsonb)||jsonb_build_object(k,-delta));
   elsif p_action='invest' and p_key='transport'$b$),
 ($a$receipts:=receipts+price*5000;$a$,$b$fleet_day:=(stamp+25200000)/86400000;
       fleet_hours:=gate+case when (shop->>'day')::bigint=fleet_day then (shop->>'hours')::int else 0 end;
       if fleet_hours>12 then raise exception 'Daily fleet limit'; end if;
       shop:=shop||jsonb_build_object('day',fleet_day,'hours',fleet_hours);
       branch_key:=case when args[3] in ('local','regional') then 'city' when args[3]='airport' then 'air' else 'port' end;
       branch_bonus:=case when p.business->'transport'->'branches' ? branch_key
         then case branch_key when 'city' then 30000 when 'air' then 65000 else 95000 end else 0 end;
       receipts:=receipts+price*5000+branch_bonus;$b$),
 ($a$'net',(receipts-spending-wage-travel)*mult);$a$,$b$'net',(receipts-spending-wage-travel)*mult);
       if branch_bonus>0 then shift_data:=shift_data||jsonb_build_object('branch',branch_key,'bonus',branch_bonus*mult); end if;$b$),
 ($a$shop:=shop||jsonb_build_object('last',shift_data,'shift',null,'count',$a$,$b$shop:=shop||jsonb_build_object('last',shift_data,'shift',null,
         'wages',coalesce((shop->>'wages')::bigint,0)+(shift_data->>'wage')::int,
         'travel',coalesce((shop->>'travel')::bigint,0)+(shift_data->>'travel')::int,'count',$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing carrier clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

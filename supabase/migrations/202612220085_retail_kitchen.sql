-- Extend 084 while retaining its revision lock, ledger and saved drink orders.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''work_shift'' then';
begin
 if position('Invalid trade step' in src)>0 then return; end if;
 if position(marker in src)=0 or position('Invalid service shift' in src)=0 then
   raise exception 'Expected migration 084';
 end if;
 execute replace(src,marker,$body$
 elsif p_action='work_shift' and (
   (p.driver_life#>>'{work,shift,venue}')::int>=2 or
   (p.driver_life#>'{work,shift}' is null and k ~ '^start:[2-7]:[012]$')
 ) then
   declare
     w jsonb:=coalesce(p.driver_life->'work','{}'::jsonb);
     s jsonb:=w->'shift';
     total int:=coalesce((w->>'count')::int,0);
     ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
     v int:=case when s is null then substr(k,7,1)::int else (s->>'venue')::int end;
     pts int:=coalesce((w->'skills'->>(v::text))::int,0);
     m int:=(s->>'mode')::int;
     d int:=(s->>'done')::int;
     st int:=(s->>'step')::int;
     mistakes int:=(s->>'errors')::int;
     seed int:=(s->>'seed')::int;
     idx int; stars int; gained int; parcel jsonb; items jsonb;
   begin
     if s is null and p.active is null and not (p.driver_life ? 'ticket')
        and p.driver_life->>'arrival' is distinct from '3' then
       m:=right(k,1)::int;
       if pts<(array[0,2,6])[m+1] then raise exception 'Skill required'; end if;
       s:=jsonb_build_object('venue',v,'mode',m,'seed',total%4,'step',0,'done',0,'errors',0,'started',ts);
       if v=7 and p.business ? 'cafe' then s:=s||'{"owned":true}'::jsonb; end if;
     elsif s is not null and k='leave' then
       w:=w||jsonb_build_object('leave',ts);
       s:=null;
     elsif st=6 and k='finish' then
       stars:=greatest(1,5-mistakes);
       gained:=case when stars>=4 then 2 else 1 end;
       delta:=(array[15000,40000,65000])[m+1]+v*5000+case when s ? 'owned' then 5000 else 0 end;
       w:=w||jsonb_build_object('skills',coalesce(w->'skills','{}'::jsonb)||jsonb_build_object(v::text,pts+gained),
         'count',total+1,'review',jsonb_build_object('venue',v,'mode',m,'stars',stars,'pay',delta,
         'started',s->'started','ended',ts,'promoted',(pts<2 and pts+gained>=2) or (pts<6 and pts+gained>=6)));
       s:=null;
     elsif st<6 and k ~ '^pick:[0-2]:[0-5]:[0-2]$' and substr(k,6,1)::int=d and substr(k,8,1)::int=st then
       idx:=right(k,1)::int;
       if idx<>(seed+v+d+st/2+st)%3 then mistakes:=mistakes+1;
       elsif st=5 then
         if v>=5 and d>0 and ts>(s->>'deadline')::bigint then mistakes:=mistakes+1; end if;
         if v=7 then
           parcel:=jsonb_build_object('to',case when (seed+d)%2=0 then 'Showroom' else 'Khu nhà trọ' end,
             'qty',1+(seed+d)%2,'placed',ts,'due',ts+30000);
           items:=jsonb_build_array(parcel)||coalesce(w->'deliveries','[]'::jsonb);
           if jsonb_array_length(items)>5 then items:=items-5; end if;
           w:=w||jsonb_build_object('deliveries',items);
         end if;
         if d<m then
           d:=d+1; st:=0;
           if v>=5 then s:=s||jsonb_build_object('deadline',ts+60000); end if;
         else st:=6; end if;
       else st:=st+1; end if;
       s:=s||jsonb_build_object('done',d,'step',st,'errors',mistakes);
     else raise exception 'Invalid trade step'; end if;
     if s is null then w:=w-'shift'; else w:=w||jsonb_build_object('shift',s); end if;
     p.driver_life:=p.driver_life||jsonb_build_object('work',w);
   end;
 $body$||marker);
end $migration$;

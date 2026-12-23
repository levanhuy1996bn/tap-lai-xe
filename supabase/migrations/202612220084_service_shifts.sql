-- Reuse the locked career transaction, revision check and payment ledger.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''coach_step'' then';
begin
 if position('Invalid service shift' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected migration 083'; end if;
 src:=replace(src,'if p_action is distinct from ''read'' then',$body$
 if p.driver_life#>'{work,shift}' is not null and p_action in ('accept','trip_book','regular') then
   raise exception 'Finish service shift first';
 end if;
 if p_action is distinct from 'read' then$body$);
 execute replace(src,marker,$body$
 elsif p_action='work_shift' then
   declare
     w jsonb:=coalesce(p.driver_life->'work','{}'::jsonb);
     s jsonb:=w->'shift';
     pts int:=coalesce((w->>'points')::int,0);
     total int:=coalesce((w->>'count')::int,0);
     ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
     v int:=(s->>'venue')::int;
     m int:=(s->>'mode')::int;
     d int:=(s->>'done')::int;
     st int:=(s->>'step')::int;
     mistakes int:=(s->>'errors')::int;
     idx int; drink int; expected int; stars int; gained int;
   begin
     if s is null and k ~ '^start:[01]:[012]$' and p.active is null and not (p.driver_life ? 'ticket')
        and p.driver_life->>'arrival' is distinct from '3' then
       v:=substr(k,7,1)::int;
       m:=right(k,1)::int;
       if pts<(array[0,2,6])[m+1] then raise exception 'Skill required'; end if;
       s:=jsonb_build_object('venue',v,'mode',m,'seed',total%4,'step',0,'done',0,'errors',0,'started',ts);
     elsif s is not null and k='leave' then
       w:=w||jsonb_build_object('leave',ts);
       s:=null;
     elsif st=6 and k='finish' then
       stars:=greatest(1,5-mistakes);
       gained:=case when stars>=4 then 2 else 1 end;
       delta:=(array[15000,40000,65000])[m+1]+v*5000;
       w:=w||jsonb_build_object('points',pts+gained,'count',total+1,
         'review',jsonb_build_object('venue',v,'mode',m,'stars',stars,'pay',delta,'started',s->'started','ended',ts,
           'promoted',(pts<2 and pts+gained>=2) or (pts<6 and pts+gained>=6)));
       s:=null;
     elsif st<6 and k ~ '^pick:[0-2]:[0-5]:[0-3]$' and substr(k,6,1)::int=d and substr(k,8,1)::int=st then
       idx:=right(k,1)::int;
       if idx>=(array[1,2,2,2,4,4])[st+1] then raise exception 'Invalid choice'; end if;
       drink:=v*2+((total+d)%2);
       expected:=case st when 0 then 0 when 1 then (array[0,0,1,0])[drink+1]
         when 2 then (array[1,0,0,1])[drink+1] when 3 then 1-drink%2
         when 4 then (total+d)%4 else 3-drink end;
       if idx<>expected then mistakes:=mistakes+1;
       elsif st=5 and d<m then d:=d+1; st:=0;
       else st:=st+1; end if;
       s:=s||jsonb_build_object('done',d,'step',st,'errors',mistakes);
     else raise exception 'Invalid service shift'; end if;
     if s is null then w:=w-'shift'; else w:=w||jsonb_build_object('shift',s); end if;
     p.driver_life:=p.driver_life||jsonb_build_object('work',w);
   end;
 $body$||marker);
end $migration$;

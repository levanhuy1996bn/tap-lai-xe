-- A single mixed-service manifest per player. Pilot movement and payment use 101.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''air_trip'' then';
 guard text:='if p_action is distinct from ''read'' then';
 receipt text:='p.driver_life:=p.driver_life||jsonb_build_object(''pilotReceipt'',jsonb_build_object(';
 tail101 text:='''paid'',delta,''at'',now101,''diverted'',alt101,''retries'',retries101));';
 cancel101 text:='elsif t101 is not null and k=''abort'' then t101:=null;';
begin
 if position('Invalid airport duty' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 or position(receipt in src)=0
    or position(tail101 in src)=0 or position(cancel101 in src)=0 then raise exception 'Expected 102'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life ? 'airOps' and p_action not in ('air_ops','read','report')
   and not (p_action='pilot' and p.driver_life#>>'{pilot,cargo}' is not null) then raise exception 'Finish airport duty first'; end if;
 $sql$||guard);
 src:=replace(src,cancel101,$sql$
   elsif t101 is not null and k='abort' then
     if t101 ? 'cargo' then p.driver_life:=jsonb_set(p.driver_life,'{airOps,step}','17'); end if;
     t101:=null;
 $sql$);
 src:=replace(src,receipt,$sql$
   if t101 ? 'cargo' then
     if t101->>'cargo' is distinct from p.driver_life#>>'{airOps,id}' or p.driver_life#>>'{airOps,step}' is distinct from '18'
       then raise exception 'Invalid cargo manifest'; end if;
     p.driver_life:=(p.driver_life-'airOps')||jsonb_build_object('airOpsReceipt',
       (p.driver_life->'airOps')||jsonb_build_object('step',19,'at',now101,'diverted',alt101,
       'paid',(p.driver_life#>>'{airOps,paid}')::int+delta));
   else
 $sql$||receipt);
 src:=replace(src,tail101,tail101||' end if;');
 execute replace(src,marker,$sql$
 elsif p_action='air_ops' then
   declare
     m103 jsonb:=p.driver_life->'airOps';
     step103 int:=(m103->>'step')::int;
     seats103 jsonb:=m103->'seats';
     code103 text:='TX246C-'||upper(left(m103->>'id',6));
     now103 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     role103 int;
     chair103 text:=split_part(k,':',2);
     expected103 text;
   begin
     if p.active is not null or k is null or p.driver_life->>'arrival' is distinct from '3' or p.driver_life->'visit' is null
        or p.driver_life ?| array['ticket','pilot','airTrip','captain','bayTrip','seaFreight']
        or p.driver_life#>'{work,shift}' is not null or p.driver_life#>'{mallOps,shift}' is not null
        then raise exception 'Invalid airport duty'; end if;
     delta:=0;
     if m103 is null and k ~ '^start:[0-3]$' then
       role103:=right(k,1)::int;
       m103:=jsonb_build_object('id',p_id,'step',(array[0,3,10,17])[role103+1],
         'first',role103,'paid',0,'started',now103,'seats',case when role103=0 then '[]'::jsonb else '["1A","1D","2B"]'::jsonb end);
     elsif m103 is not null and k='abort' then m103:=null;
     else
       expected103:=case
         when step103<3 then 'seat:'||chair103||':'||(array[1,2,0])[step103+1]::text
         when step103<6 then 'board:'||(seats103->>(step103-3))
         when step103<9 then 'serve:'||(seats103->>(step103-6))||':'||(step103-6)::text
         when step103=9 then 'secure'
         when step103=10 then 'stand:H2'
         when step103 between 11 and 13 then 'load:'||code103||'-'||(seats103->>(case when step103=11 then 0 else 1 end))||
           (case when step103=13 then '-2' else '-1' end)
         when step103=14 then code103||'-P1:A'
         when step103=15 then code103||'-P2:B'
         when step103=16 then 'clear'
         when step103=17 then 'weight:780' end;
       if k is distinct from expected103 then raise exception 'Invalid airport duty'; end if;
       if step103<3 then
         if chair103 !~ '^[12][A-D]$' or seats103 ? chair103 then raise exception 'Invalid seat'; end if;
         m103:=m103||jsonb_build_object('seats',seats103||jsonb_build_array(chair103));
       end if;
       if step103 in (2,9,16) then
         if now103-(m103->>'started')::bigint<5000 then raise exception 'Airport shift in progress'; end if;
         delta:=case step103 when 2 then 35000 when 9 then 42000 else 48000 end;
         m103:=m103||jsonb_build_object('paid',(m103->>'paid')::int+delta,'started',now103);
       elsif step103=17 then
         p.driver_life:=p.driver_life||jsonb_build_object('pilot',jsonb_build_object('step',0,'started',now103,
           'diverted',false,'retries',0,'cargo',m103->>'id'));
       end if;
       m103:=m103||jsonb_build_object('step',step103+1);
     end if;
     p.driver_life:=p.driver_life-'airOps';
     if m103 is not null then p.driver_life:=p.driver_life||jsonb_build_object('airOps',m103); end if;
   end;
 $sql$||marker);
end $migration$;
select '202612220103_air_ops' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid airport duty')>0 as found;

-- Hòa An. Use the same locked profile, revision and retry ledger as other careers.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 delivery text:='p.station:=b;';
begin
 if position('Invalid hospital action' in src)>0 then return; end if;
 if position('Invalid rail network' in src)=0 or position(marker in src)=0 or position(delivery in src)=0 then
   raise exception 'Expected migrations through 0112';
 end if;
 src:=replace(src,delivery,$hook$
   if p.active->>'kind'='ambulance' then
     p.driver_life:=jsonb_set(p.driver_life,'{hospital}',coalesce(p.driver_life->'hospital','{}')||jsonb_build_object('incoming',p.active->>'id'));
   end if;
 $hook$||delivery);
 execute replace(src,marker,$sql$
 elsif p_action='hospital' then
 declare
   h74 jsonb:=coalesce(p.driver_life->'hospital','{}');
   v74 jsonb:=h74->'visit';
   w74 jsonb:=h74->'shift';
   stage74 text:=v74->>'stage';
   role74 text:=w74->>'role';
   step74 int:=(w74->>'step')::int;
   urgent74 boolean:=coalesce((w74->>'urgent')::boolean,false);
   ms74 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   ready74 bigint:=(v74->>'ready')::bigint;
   serial74 int:=coalesce((h74->>'serial')::int,0);
   count74 int:=coalesce((h74->>'completed')::int,0);
   bill74 jsonb;
   steps74 text[];
   op74 text;
 begin
   if p_id is null or k is null then raise exception 'Invalid hospital action'; end if;
   delta:=0;
   if k='rest' and coalesce((h74->>'rest')::bigint,0)<=ms74 then
     h74:=h74||jsonb_build_object('rest',ms74+8000,'recovered',ms74+8000,'beforeRest',
       least(100,greatest(0,(ms74-greatest(coalesce((h74->>'recovered')::bigint,0),coalesce((p.active->>'since')::bigint,(w74->>'start')::bigint,ms74)))/6000)));
   elsif k in ('book','later','move','follow') and w74 is null and
     ((k='move' and stage74='book') or (k<>'move' and v74 is null and (k<>'follow' or jsonb_array_length(h74->'history')>0))) then
     v74:=jsonb_build_object('id',coalesce(v74->>'id',p_id::text),'stage','book',
       'at',case when k='move' then greatest((v74->>'at')::bigint,ms74)+30000 when k='later' then ms74+60000 else ms74+10000 end,
       'follow',k='follow' or coalesce((v74->>'follow')::boolean,false));
   elsif k='leave' and stage74 in ('book','queue') then v74:=null;
   elsif k='queue' and w74 is null and (v74 is null or stage74='book' and (v74->>'at')::bigint<=ms74 or stage74='queue' and (v74->>'until')::bigint<=ms74) then
     h74:=h74||jsonb_build_object('serial',serial74+1);
     v74:=jsonb_build_object('id',coalesce(v74->>'id',p_id::text),'stage','queue','number',serial74+1,
       'ready',ms74+6000,'until',ms74+66000,'follow',coalesce((v74->>'follow')::boolean,false));
   elsif k='call' and w74 is null and (v74 is null or stage74 in ('book','queue')) then
     v74:=jsonb_build_object('id',p_id,'stage','dispatch','start',ms74,'ready',ms74+3000,'urgent',true);
   elsif k='locate' and stage74='dispatch' and ms74>=ready74 then
     v74:=v74||jsonb_build_object('stage','ride','ready',ms74+5000);
   elsif k='admit' and stage74='ride' and ms74>=ready74 then v74:=v74||'{"stage":"ward"}';
   elsif k='exam' and stage74='queue' and ms74>=ready74 and ms74<(v74->>'until')::bigint then
     v74:=v74||jsonb_build_object('stage','exam','ready',ms74+5000);
   elsif k in ('bed1','bed2') and stage74='ward' and ms74>=(v74->>'start')::bigint+(case when k='bed1' then 18000 else 30000 end) then
     v74:=v74||jsonb_build_object('stage','bed','bed',right(k,1)::int,'ready',ms74+6000);
   elsif k='release' and stage74 in ('exam','bed') and ms74>=ready74 then v74:=(v74-'bed')||'{"stage":"pharmacy"}';
   elsif k='pack' and stage74='pharmacy' then v74:=v74||'{"stage":"bill"}';
   elsif k='pay' and stage74='bill' then
     bill74:='{"exam":1200,"pack":400}';
     if v74->>'urgent'='true' then bill74:=bill74||'{"transport":800,"bed":600}'; end if;
     select -sum(value::int) into delta from jsonb_each_text(bill74);
     if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
     bill74:=jsonb_build_object('code','HA-'||(v74->>'id'),'lines',bill74,'total',-delta,'at',ms74,'follow',coalesce((v74->>'follow')::boolean,false));
     h74:=h74||jsonb_build_object('recovered',ms74,'history',(jsonb_build_array(bill74)||coalesce(h74->'history','[]'))-20);
     v74:=null;
   elsif k in ('desk','nurse','doctor','pharm') and w74 is null and v74 is null and p.active is null
     and p.driver_life#>'{work,shift}' is null and p.driver_life#>'{mallOps,shift}' is null then
     w74:=jsonb_build_object('role',k,'id',coalesce(h74->>'incoming',p_id::text),'start',ms74,'step',0,
       'urgent',h74 ? 'incoming' or k='nurse' or k='doctor' and count74%2=1);
     h74:=h74-'incoming'-'transfer';
   elsif k='continue' and h74 ? 'transfer' and w74 is null and v74 is null and p.active is null
     and p.driver_life#>'{work,shift}' is null and p.driver_life#>'{mallOps,shift}' is null then
     w74:=(h74->'transfer')||jsonb_build_object('start',ms74,'step',0);
     h74:=h74-'transfer';
   elsif w74 is not null then
     steps74:=case role74
       when 'desk' then array['verify','route'||urgent74::int]
       when 'nurse' then array['receive','bed','release']
       when 'doctor' then array['read','care'||urgent74::int,'finish']
       when 'pharm' then array['stock','prepare','match-'||upper(left(w74->>'id',8)),'return'] end;
     op74:=steps74[step74+1];
     if k='pause' and op74 is not null and w74->>'paused' is distinct from 'true' then w74:=w74||'{"paused":true}';
     elsif k='resume' and p.active is null and p.driver_life#>'{work,shift}' is null and p.driver_life#>'{mallOps,shift}' is null and w74->>'paused'='true' then w74:=w74||'{"paused":false}';
     elsif k='handover' then
       if step74=cardinality(steps74) and w74->>'paused' is distinct from 'true' and ms74>=(w74->>'start')::bigint+8000 then
         if role74<>'pharm' then
           h74:=h74||jsonb_build_object('transfer',jsonb_build_object('id',w74->>'id','urgent',urgent74,
             'role',case role74 when 'desk' then 'nurse' when 'nurse' then 'doctor' else 'pharm' end));
         end if;
         delta:=2500; h74:=h74||jsonb_build_object('completed',count74+1);
       end if;
       h74:=h74||jsonb_build_object('last',jsonb_build_object('id',w74->>'id','role',role74,'step',step74,'at',ms74,'pay',delta));
       w74:=null;
     else
       if op74 is null or w74->>'paused'='true' or ms74<(w74->>'ready')::bigint then raise exception 'Invalid hospital action'; end if;
       if op74='bed' then
         if k not in ('bed1','bed2') or ms74<(w74->>'start')::bigint+(case when k='bed1' then 18000 else 30000 end) then raise exception 'Invalid hospital action'; end if;
         w74:=w74||jsonb_build_object('bed',right(k,1)::int);
       elsif k<>op74 then raise exception 'Invalid hospital action';
       elsif k='release' then w74:=w74-'bed'; end if;
       if role74='pharm' then w74:=w74||jsonb_build_object('stock',(array[2,1,1,0])[step74+1]); end if;
       w74:=w74||jsonb_build_object('step',step74+1,'ready',ms74+case when op74 in ('bed','care0','care1') then 6000 else 0 end);
     end if;
   else raise exception 'Invalid hospital action'; end if;
   h74:=h74-'visit'-'shift';
   if v74 is not null then h74:=h74||jsonb_build_object('visit',v74); end if;
   if w74 is not null then h74:=h74||jsonb_build_object('shift',w74); end if;
   p.driver_life:=jsonb_set(p.driver_life,'{hospital}',h74);
 end;
 $sql$||marker);
end $migration$;
select '202612230113_hospital' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid hospital action')>0 as found;

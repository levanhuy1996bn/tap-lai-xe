-- After 037. Keep the original balances, offence keys, fee schedule and RPC grants.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 issued text:=$anchor$p.road:=jsonb_set(p.road,'{due}',due||jsonb_build_array(k));$anchor$;
 settled text:=$anchor$if (due ? k) is not true then raise exception 'Missing ticket'; end if;$anchor$;
begin
 if position('traffic tickets 038' in src)>0 then return; end if;
 if position('vehicle prices 037' in src)=0 or position(issued in src)=0 or position(settled in src)=0 then
   raise exception 'Expected migrations 031 and 037';
 end if;
 src:=replace(src,issued,issued||$code$
         -- traffic tickets 038
         p.road:=jsonb_set(p.road,'{tickets}',
           jsonb_build_array(jsonb_build_object('key',k,'vehicle',p.vehicle,'paid',false,
             'at',floor(extract(epoch from clock_timestamp())*1000)::bigint))
           ||(coalesce(p.road->'tickets','[]')-29));
 $code$);
 src:=replace(src,settled,settled||$code$
     -- Pay the oldest matching entry. Earlier tickets may predate this history.
     declare
       idx integer;
       tracked integer;
     begin
       select max(i)-1,count(*) into idx,tracked
         from jsonb_array_elements(p.road->'tickets') with ordinality t(ticket,i)
         where ticket->>'key'=k and ticket->>'paid'='false';
       if idx is not null and tracked=(select count(*) from jsonb_array_elements_text(due) t(v) where v=k) then
         p.road:=jsonb_set(p.road,array['tickets',idx::text,'paid'],'true');
       end if;
     end;
 $code$);
 execute src;
end $migration$;
commit;
select '038' as version,position('traffic tickets 038' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as tickets_ready;

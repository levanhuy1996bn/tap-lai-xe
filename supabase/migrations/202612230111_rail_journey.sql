-- Keep boarding, station transfers and duty pay inside the career transaction.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid rail journey' in src)>0 then return; end if;
 if position('Invalid rail ticket' in src)=0 or position(marker in src)=0 or position(guard in src)=0 then
   raise exception 'Expected migrations through 0110';
 end if;
 src:=replace(src,guard,$q$
 if (p.driver_life ? 'railRide' or p.driver_life ? 'railDuty') and
   p_action not in ('read','report','rail_store','rail_request','rail_exit','rail_inspect','rail_signal','rail_doors','rail_quit')
 then raise exception 'Finish rail journey first'; end if;
 $q$||guard);
 execute replace(src,marker,$sql$
 elsif p_action in ('rail_check','rail_store','rail_request','rail_exit','rail_return','rail_shift','rail_inspect','rail_signal','rail_doors','rail_quit') then
 declare
   j111 jsonb:=p.driver_life;
   r111 jsonb:=j111->'railRide';
   d111 jsonb:=j111->'railDuty';
   t111 jsonb:=j111->'rail';
   ms111 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   age111 bigint:=ms111-(r111->>'slot')::bigint;
   stop111 int;
   score111 int;
   pose111 text:=split_part(k,'|',3);
 begin
   delta:=0;
   if k is null or p.active is not null or j111 ? 'ticket' or j111#>'{work,shift}' is not null or
      j111#>'{mallOps,shift}' is not null then raise exception 'Invalid rail journey'; end if;
   if p_action='rail_check' then
     if (t111->>'paid'='true' and (t111->>'depart')::bigint>ms111 and
       (t111->>'from')::int=case when j111 ? 'railMiddle' then 1 when j111->>'arrival'='3' then 2 else 0 end and
       split_part(k,'|',1)=t111->>'id' and split_part(k,'|',2)=(t111->>'coach')||
         case when (t111->>'seat')::int<=case when t111->>'coach'='1' then 6 else 4 end then 'A' else 'B' end
       and (pose111='none' or pose111 ~ '^-?[0-9]{1,6}[.][0-9]{4}:-?[0-9]{1,6}[.][0-9]{4}:-?[0-9]{1,6}[.][0-9]{4}$'))
       is not true then raise exception 'Invalid rail journey'; end if;
     j111:=(j111-'rail')||jsonb_build_object('railRide',t111||'{"stored":false}'::jsonb,
        'parking',coalesce(j111->'parking',jsonb_build_object('pose',pose111,'vehicle',p.vehicle,'origin',0)));
   elsif p_action='rail_return' and j111 ? 'railMiddle' then
     j111:=(j111-'railMiddle')||'{"arrival":0}'::jsonb;
   elsif r111 is not null and k=r111->>'id' then
     if p_action='rail_store' and r111->>'stored'='false' then
       j111:=jsonb_set(j111,'{railRide,stored}','true');
     elsif p_action='rail_request' and r111->>'from'<>'1' and not (r111 ? 'request') and age111<52000 then
       j111:=jsonb_set(j111,'{railRide,request}','true');
     elsif p_action='rail_exit' and r111->>'stored'='true' then
       if r111->>'from'<>'1' and age111>=48000 and (age111<52000 or r111 ? 'request') then stop111:=1;
       elsif age111>=104000 then stop111:=case when (r111->>'from')::int<(r111->>'to')::int then 2 else 0 end;
       else raise exception 'Invalid rail journey'; end if;
       j111:=(j111-'railRide'-'railMiddle'-'visit')||jsonb_build_object('arrival',case when stop111=2 then 3 else 0 end);
       if stop111=1 then j111:=j111||'{"railMiddle":true}'::jsonb;
       elsif stop111=2 then j111:=j111||jsonb_build_object('visit',jsonb_build_object('back',coalesce((j111#>>'{parking,origin}')::int,0))); end if;
       delete from public.vdo_rail_claims where owner=auth.uid();
     else raise exception 'Invalid rail journey'; end if;
   elsif p_action='rail_shift' and not (j111 ? 'railMiddle' or j111 ? 'parking') and j111->>'arrival' is distinct from '3'
     and coalesce((t111->>'depart')::bigint,0)<=ms111 then
     j111:=j111||jsonb_build_object('railDuty',jsonb_build_object('id',p_id,'stage','inspect','leg',0,'score',0));
   elsif d111 is not null then
     if p_action='rail_quit' and k=d111->>'id' then d111:=null;
     elsif p_action='rail_inspect' and d111->>'stage'='inspect' and k='power:brake:radio' then
       d111:=d111||jsonb_build_object('stage','signal','ready',ms111+3000);
     elsif p_action='rail_signal' and d111->>'stage'='signal' and ms111>=(d111->>'ready')::bigint and k=d111->>'id' then
       d111:=d111||jsonb_build_object('stage','run','start',ms111);
     elsif p_action='rail_doors' and d111->>'stage'='run' and ms111>=(d111->>'start')::bigint+30000
       and abs(p_speed)<.01 and abs(p_x-(case when d111->>'leg'='0' then 280 else 643.5 end))<=1.5
       and k ~ '^R:(0|[1-9][0-9]?|100)$' then
       score111:=(d111->>'score')::int+substr(k,3)::int;
       if d111->>'leg'='0' then
         d111:=d111||jsonb_build_object('stage','signal','leg',1,'score',score111,'ready',ms111+4000);
       else
         delta:=4000+score111*20;
         j111:=j111||jsonb_build_object('railResult',jsonb_build_object('score',(score111+1)/2,'pay',delta,'id',d111->>'id'));
         d111:=null;
       end if;
     else raise exception 'Invalid rail journey'; end if;
     j111:=j111-'railDuty';
     if d111 is not null then j111:=j111||jsonb_build_object('railDuty',d111); end if;
   else raise exception 'Invalid rail journey'; end if;
   p.driver_life:=j111;
 end;
 $sql$||marker);
end $migration$;
select '202612230111_rail_journey' as file,position('Invalid rail journey' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as found;

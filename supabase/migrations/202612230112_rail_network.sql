-- Phase 73.7–10. Keep group claims and fare changes in the existing locked transaction.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid rail network' in src)>0 then return; end if;
 if position('Invalid rail journey' in src)=0 or position(marker in src)=0 or position(guard in src)=0 then
   raise exception 'Expected migrations through 0111';
 end if;
 src:=replace(src,'rec110 jsonb;', 'rec110 jsonb; count112 int;');
 src:=replace(src,$q$[0-9]{13}$' then raise exception 'Invalid rail ticket'$q$,$q$[0-9]{13}(:[2-4])?$' then raise exception 'Invalid rail ticket'$q$);
 src:=replace(src,'if f110=t110 or (c110=2 and s110>8)', $q$
   count112:=coalesce(nullif(split_part(k,':',6),''),'1')::int;
   if f110=t110 or s110+count112-1>(case when c110=2 then 8 else 12 end)$q$);
 src:=replace(src,'fare110:=abs','fare110:=count112*abs');
 src:=replace(src,'if p_action=''rail_hold'' then',$q$
   if count112>1 then rec110:=rec110||jsonb_build_object('count',count112); end if;
   if p_action='rail_change' and coalesce((old110->>'count')::int,1)<>count112 then raise exception 'Invalid rail ticket'; end if;
   if p_action='rail_hold' then$q$);
 src:=replace(src,$q$(rec110->>'seat')::int,$q$,$q$(rec110->>'seat')::int+g112,$q$);
 src:=replace(src,'greatest(f110,t110)-1) n;', $q$greatest(f110,t110)-1) n
    cross join generate_series(0,coalesce((rec110->>'count')::int,1)-1) g112;$q$);
 src:=replace(src,$q$j111:=(j111-'rail')||$q$,$q$j111:=(j111-'rail'-'metroStop')||$q$);
 src:=replace(src,$q$if stop111=1 then$q$,$q$if stop111=0 then j111:=j111||jsonb_build_object('metroStop',2,'railHome',ms111); end if;
 if stop111=1 then$q$);
 src:=replace(src,$q$(j111-'railMiddle')||'{"arrival":0}'$q$,$q$(j111-'railMiddle')||'{"arrival":0,"metroStop":2}'$q$);
 src:=replace(src,guard,$q$
 if (p.driver_life ? 'railStaff' and p_action not in ('read','report','rail_staff')) or
    (p.driver_life ? 'metroRide' and p_action not in ('read','report','rail_metro'))
 then raise exception 'Finish rail journey first'; end if;
 $q$||guard);
 execute replace(src,marker,$sql$
 elsif p_action in ('rail_staff','rail_metro','rail_missed') then
 declare
   j jsonb:=p.driver_life;
   s jsonb:=j->'railStaff';
   r jsonb:=j->'metroRide';
   ts bigint:=floor(extract(epoch from clock_timestamp())*1000);
   slot bigint; f int; t int; pose text; offms int; role112 text:=s->>'role';
   stage112 int:=(s->>'stage')::int;
   expected112 text;
 begin
   delta:=0;
   if k is null or p_id is null then raise exception 'Invalid rail network'; end if;
   if p_action='rail_missed' then
     if (j#>>'{rail,id}'=k and j#>>'{rail,paid}'='true' and (j#>>'{rail,depart}')::bigint<=ts) is not true then raise exception 'Invalid rail network'; end if;
     delete from public.vdo_rail_claims where owner=auth.uid();
     j:=j-'rail';
   elsif p.active is not null or j ?| array['airTrip','ticket','pilot','railMiddle'] or j->>'arrival'='3'
     or j#>'{work,shift}' is not null or j#>'{mallOps,shift}' is not null or j#>'{skiff,seat}' is not null then raise exception 'Invalid rail network';
   elsif p_action='rail_staff' then
     if s is null and k in ('chief','dispatch') then
       slot:=(j#>>'{railNotice,slot}')::bigint;
       if slot is null or slot<=ts+15000 then slot:=((ts+30000)/160000+1)*160000; end if;
       if (j->'railLog'->>k)::bigint>=slot then raise exception 'Invalid rail network'; end if;
       j:=j||jsonb_build_object('railStaff',jsonb_build_object('slot',slot,'role',k,'stage',0,'start',ts));
     elsif s is null then raise exception 'Invalid rail network';
     elsif k='quit' then j:=j-'railStaff';
     else
       slot:=(s->>'slot')::bigint;
       expected112:=case when role112='dispatch' then (array['platform','delay','publish'])[stage112+1]
         else (array['off'||(2+slot/160000%4),'on'||(6+slot/160000%7),'close'])[stage112+1] end;
       if ts>=slot or k is distinct from expected112 then raise exception 'Invalid rail network'; end if;
       if stage112<2 then j:=jsonb_set(j,'{railStaff,stage}',to_jsonb(stage112+1));
       else
         if ts<(s->>'start')::bigint+5000 then raise exception 'Invalid rail network'; end if;
         j:=(j-'railStaff')||jsonb_build_object('railLog',coalesce(j->'railLog','{}')||jsonb_build_object(role112,slot));
         if role112='dispatch' then j:=j||jsonb_build_object('railNotice',jsonb_build_object('slot',slot,'platform',2,'delay',10)); end if;
         delta:=1500;
       end if;
     end if;
   elsif r is not null then
     if k<>'exit' or ts<(r->>'arrival')::bigint then raise exception 'Invalid rail network'; end if;
     j:=(j-'metroRide')||jsonb_build_object('metroStop',r->'to','arrival',0);
   elsif k='buy' and coalesce((j->>'passes')::int,0)=0 and p.balance>=3000 then
     j:=j||'{"passes":3}'::jsonb;delta:=-3000;
   elsif k like 'go|%' then
     f:=split_part(k,'|',2)::int;t:=split_part(k,'|',3)::int;slot:=split_part(k,'|',4)::bigint;pose:=split_part(k,'|',5);
     offms:=7000*abs(f-case when f<t then 0 else 2 end);
     if ((j->>'passes')::int>0 and f between 0 and 2 and t between 0 and 2 and f<>t and slot>ts and slot<=ts+33000
       and (slot-offms)%30000=0 and (slot-offms+25200000)%86400000 between 18000000 and 84600000
       and abs(p_speed)<=0.05 and (p_x-(array[394,420.21,614])[f+1])^2+(p_z-(array[-113,-108.05,-13])[f+1])^2<324
       and (pose='none' or pose ~ '^-?[0-9]{1,6}[.][0-9]{4}:-?[0-9]{1,6}[.][0-9]{4}:-?[0-9]{1,6}[.][0-9]{4}$')) is not true then raise exception 'Invalid rail network'; end if;
     j:=j||jsonb_build_object('passes',(j->>'passes')::int-1,'parking',coalesce(j->'parking',jsonb_build_object('pose',pose,'vehicle',p.vehicle,'origin',0)),
       'metroRide',jsonb_build_object('from',f,'to',t,'depart',slot,'arrival',slot+7000*abs(f-t)));
   else raise exception 'Invalid rail network'; end if;
   p.driver_life:=j;
 end;
 $sql$||marker);
end $migration$;
select '202612230112_rail_network' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid rail network')>0 as found;

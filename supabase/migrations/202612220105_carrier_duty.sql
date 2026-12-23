-- Personal carrier timetable. A shift holds the slot until handover or cancellation.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''air_ops'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid carrier duty' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 or position('Airport weather hold' in src)=0
   then raise exception 'Expected 104'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life ? 'carrierDuty' and p_action not in ('carrier','read','report')
   then raise exception 'Finish carrier duty first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='carrier' then
   declare
     d105 jsonb:=p.driver_life->'carrierDuty';
     slot105 int:=coalesce((p.driver_life->>'carrierSlot')::int,0);
     i105 int:=(d105->>'step')::int;
     now105 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     steps105 text[];
     delay105 int[];
   begin
     delta:=0;
     if d105 is not null and k='abort' then d105:=null;
     elsif p.active is not null or k is null or p.driver_life->>'arrival' is distinct from '3'
        or p.driver_life->'visit' is null or slot105 not between 0 and 2
        or p.driver_life ?| array['ticket','pilot','airTrip','airOps','captain','bayTrip','seaFreight']
        or p.driver_life#>'{work,shift}' is not null or p.driver_life#>'{mallOps,shift}' is not null
        then raise exception 'Invalid carrier duty';
     elsif d105 is null and k='wait' then
       p.driver_life:=jsonb_set(p.driver_life,'{carrierSlot}',to_jsonb((slot105+1)%3));
     elsif d105 is null and k='start:'||slot105 then
       d105:=jsonb_build_object('slot',slot105,'step',0,'since',now105);
     else
       steps105:=case slot105 when 0 then array['hangar','flightdeck','lookout','ashore']
          when 1 then array['lower','park','raise'] else array['gate1','gate2','moor'] end;
       delay105:=case slot105 when 0 then array[20,3,3,20] when 1 then array[6,6,6] else array[10,10,10] end;
       if (d105->>'slot')::int is distinct from slot105 or k is distinct from steps105[i105+1]
          or now105-coalesce((d105->>'since')::bigint,now105)<1000*delay105[i105+1]
          then raise exception 'Invalid carrier duty'; end if;
       if i105+1=cardinality(steps105) then
         delta:=(array[85000,75000,145000])[slot105+1];
         p.driver_life:=p.driver_life||jsonb_build_object('carrierSlot',(slot105+1)%3,
           'carrierReceipt',jsonb_build_object('slot',slot105,'paid',delta,'at',now105));
         d105:=null;
       else
         d105:=jsonb_build_object('slot',slot105,'step',i105+1,'since',now105);
       end if;
     end if;
     p.driver_life:=p.driver_life-'carrierDuty';
     if d105 is not null then p.driver_life:=p.driver_life||jsonb_build_object('carrierDuty',d105); end if;
   end;
 $sql$||marker);
end $migration$;
select '202612220105_carrier_duty' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid carrier duty')>0 as found;

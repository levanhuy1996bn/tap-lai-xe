-- Captain contracts use the existing profile lock and transaction receipts.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''deck'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid captain voyage' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 096'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'captain' is not null and p_action not in ('captain','read','report') then raise exception 'Finish captain voyage first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='captain' then
   declare
     c97 jsonb:=p.driver_life->'captain';
     type97 text:=coalesce(c97->>'kind',k);
     stage97 text:=c97->>'stage';
     idx97 int:=(c97->>'index')::int;
     now97 bigint:=floor(extract(epoch from clock_timestamp())*1000);
     people97 int; budget97 int; base97 int; berth97 numeric; marks97 jsonb;
     hits97 int; rough97 int; sec97 int; safe97 int; smooth97 int; time97 int; score97 int;
   begin
     if p.active is not null or p.driver_life->>'arrival' is distinct from '3' or p.driver_life->'visit' is null
        or p.driver_life->'ticket' is not null or p.driver_life#>'{work,shift}' is not null
        or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid captain voyage'; end if;
     select people,budget,base,berth,marks into people97,budget97,base97,berth97,marks97 from
       (values ('passenger',24,210,36000,36.3,'[[9,70],[31,113],[59,83],[36,57]]'::jsonb),
               ('express',10,180,48000,37.2,'[[8,70],[85,110],[100,187],[113,117],[37,62]]'::jsonb),
               ('yacht',6,240,42000,36.7,'[[8,66],[-18,110],[42,126],[36,62]]'::jsonb))
       as v(kind,people,budget,base,berth,marks) where kind=type97;
     delta:=0;
     if c97 is null and people97 is not null then
       c97:=jsonb_build_object('kind',k,'stage','crew','index',0,'hits',0,'rough',0,'aboard',0);
     elsif c97 is not null and k='abort' then c97:=null;
     elsif stage97='crew' and k in ('crew:012','crew:021','crew:102','crew:120','crew:201','crew:210') then
       c97:=c97||jsonb_build_object('stage','boarding','roster',substr(k,6));
     elsif stage97='boarding' and k='board' then
       c97:=c97||jsonb_build_object('aboard',(c97->>'aboard')::int+people97/2,
          'stage',case when (c97->>'aboard')::int=0 then 'boarding' else 'ready' end);
     elsif stage97='ready' and k='cast' then
       c97:=c97||jsonb_build_object('stage','sailing','started',now97);
     elsif stage97='sailing' and k ~ '^(mark|finish):[0-9]{1,2}:[0-9]{1,2}$' then
       hits97:=split_part(k,':',2)::int;
       rough97:=split_part(k,':',3)::int;
       sec97:=(now97-(c97->>'started')::bigint)/1000;
       if hits97<(c97->>'hits')::int or rough97<(c97->>'rough')::int or sec97<2*(idx97+1)
          then raise exception 'Invalid captain log'; end if;
       if idx97<jsonb_array_length(marks97) and split_part(k,':',1)='mark' and
          (p_x-(marks97->idx97->>0)::numeric)^2+(p_z-(marks97->idx97->>1)::numeric)^2<=100 then
         c97:=c97||jsonb_build_object('index',idx97+1,'hits',hits97,'rough',rough97);
       elsif idx97=jsonb_array_length(marks97) and split_part(k,':',1)='finish'
          and abs(p_x-berth97)<=1.1 and abs(p_z-28)<=3 and abs(p_speed)<=.45 then
         safe97:=greatest(0,100-25*hits97);
         smooth97:=greatest(0,100-3*rough97);
         time97:=greatest(0,100-greatest(0,sec97-budget97));
         score97:=(safe97*5+smooth97*3+time97*2)/10;
         delta:=base97*(50+score97)/150;
         p.driver_life:=p.driver_life||jsonb_build_object('captainTrips',coalesce((p.driver_life->>'captainTrips')::int,0)+1,
           'captainResult',jsonb_build_object('kind',type97,'comfort',smooth97,'safety',safe97,'punctual',time97,
             'seconds',sec97,'score',score97,'pay',delta));
         c97:=null;
       else raise exception 'Wrong captain waypoint'; end if;
     else raise exception 'Invalid captain voyage'; end if;
     p.driver_life:=p.driver_life-'captain';
     if c97 is not null then p.driver_life:=p.driver_life||jsonb_build_object('captain',c97); end if;
   end;
 $sql$||marker);
end $migration$;
select '202612220097_captain' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid captain voyage')>0 as found;

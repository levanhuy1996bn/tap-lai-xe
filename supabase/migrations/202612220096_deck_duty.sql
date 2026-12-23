-- Hồ Sen ferry and cargo duties. The simulation clock determines the final sailing.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''river'' then';
 guard text:='if p_action is distinct from ''read'' then';
begin
 if position('Invalid deck duty' in src)>0 then return; end if;
 if position(marker in src)=0 or position(guard in src)=0 then raise exception 'Expected 095'; end if;
 src:=replace(src,guard,$sql$
 if p.driver_life->'deck' is not null and p_action not in ('deck','read','report') then raise exception 'Finish deck duty first'; end if;
 $sql$||guard);
 execute replace(src,marker,$sql$
 elsif p_action='deck' then
   declare
     d96 jsonb:=p.driver_life->'deck';
     mode96 text:=d96->>'kind';
     stats96 jsonb:=p.driver_life->'deckStats'->mode96;
     phase96 text:=d96->>'stage';
     side96 int:=(d96->>'side')::int;
     mask96 int:=(d96->>'mask')::int;
     kg96 int;
     stamp96 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   begin
     if p.active is not null or p.driver_life ?| array['river','skiff','skipper','ticket']
       or p.driver_life->>'arrival'='3' or p.driver_life#>'{work,shift}' is not null
       or p.driver_life#>'{mallOps,shift}' is not null then raise exception 'Invalid deck duty'; end if;
     delta:=0;
     if d96 is null then
       if (k in ('ferry','cargo') and abs(abs(p_x+325)-51)<=8 and abs(p_z-480)<=4) is not true then raise exception 'Wrong ferry terminal'; end if;
       d96:=jsonb_build_object('kind',k,'side',case when p_x< -325 then -1 else 1 end,
         'stage','moored','mask',0,'trips',0,'kg',0,'income',0,'last',false);
     elsif k='abort' or (k='finish' and phase96='moored') then
       delta:=(d96->>'income')::int;
       p.driver_life:=p.driver_life||jsonb_build_object('deckStats',coalesce(p.driver_life->'deckStats','{}')||
         jsonb_build_object(mode96,jsonb_build_object('income',coalesce((stats96->>'income')::bigint,0)+delta,
           'kg',coalesce((stats96->>'kg')::bigint,0)+(d96->>'kg')::int,
           'trips',coalesce((stats96->>'trips')::int,0)+(d96->>'trips')::int)));
       d96:=null;
     elsif phase96='sailing' then
       if (k='dock' and stamp96>=(d96->>'started')::bigint+10000 and abs(p_speed)<=.5
           and abs(p_x+325+side96*28)<=1.5 and abs(p_z-480)<=1.15) is not true then raise exception 'Unsafe dock'; end if;
       d96:=(d96-'started')||jsonb_build_object('stage','docked');
     elsif (abs(p_x+325-side96*(case when phase96 in ('docked','unloading') then -28 else 28 end))<=.1
       and abs(p_z-480)<=.1) is not true then raise exception 'Wrong loading berth';
     elsif k='lower' and phase96='moored' and not (d96->>'last')::boolean then
       d96:=d96||jsonb_build_object('stage','loading');
     elsif k='lower' and phase96='docked' then
       d96:=d96||jsonb_build_object('stage','unloading');
     elsif (phase96='loading' and k ~ '^load:[1-7]$') or (phase96='unloading' and k='unload') then
       if phase96='loading' then mask96:=right(k,1)::int; end if;
       kg96:=(mask96&1)*(case when mode96='ferry' then 1500 else 4000 end)
           +((mask96>>1)&1)*(case when mode96='ferry' then 3500 else 7000 end)
           +((mask96>>2)&1)*(case when mode96='ferry' then 8000 else 10000 end);
       if kg96>(case when mode96='ferry' then 10000 else 18000 end) then raise exception 'Overloaded'; end if;
       if phase96='loading' then
         d96:=d96||jsonb_build_object('stage','loaded','mask',mask96);
       else
         d96:=d96||jsonb_build_object('stage','moored','side',-side96,'mask',0,
           'trips',(d96->>'trips')::int+1,'kg',(d96->>'kg')::int+kg96,
           'income',(d96->>'income')::int+3000+kg96/2);
       end if;
     elsif k='raise' and phase96='loaded' then d96:=d96||jsonb_build_object('stage','ready');
     elsif (k='cast' or k ~ '^last:[0-9]{1,8}$') and phase96='ready' then
       if k<>'cast' then
         if (p.driver_life->>'lastDeckDay')::int=substr(k,6)::int then raise exception 'Final departure already used'; end if;
         p.driver_life:=p.driver_life||jsonb_build_object('lastDeckDay',substr(k,6)::int);
       end if;
       d96:=d96||jsonb_build_object('stage','sailing','started',stamp96,'last',k<>'cast');
     else raise exception 'Invalid deck duty'; end if;
     p.driver_life:=p.driver_life-'deck';
     if d96 is not null then p.driver_life:=p.driver_life||jsonb_build_object('deck',d96); end if;
   end;
 $sql$||marker);
end $migration$;

select '202612220096_deck_duty' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid deck duty')>0 as found;

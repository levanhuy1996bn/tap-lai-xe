-- Extend the existing freight branch without resetting active manifests.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='if op99 in (''dispatch'',''sign'') then';
 start99 text:='cargo99 is null and k=''start''';
 advance99 text:='else cargo99:=cargo99||jsonb_build_object(''step'',step99+1,''started'',stamp99); end if;';
 receipt text:='(cargo99-''step''-''started'')';
begin
 if position('Invalid marine order' in src)>0 then return; end if;
 if position(marker in src)=0 or position(start99 in src)=0 or position(receipt in src)=0
    or position('queue99-0);' in src)=0 or position(advance99 in src)=0 then raise exception 'Expected 099'; end if;
 src:=replace(src,start99,'cargo99 is null and k in (''start'',''start:tide'',''start:storm'',''start:hazard'')');
 src:=replace(src,receipt,$sql$jsonb_build_object('id',cargo99->>'id','truck',cargo99->'truck',
   'berth',case when cargo99 ? 'diverted' then 'VN02' else 'VN01' end,
   'hazard',coalesce(cargo99->>'mode'='hazard',false))$sql$);
 src:=replace(src,'queue99-0);',$sql$queue99-0);
   p.driver_life:=p.driver_life-'freightReturn';
   if k<>'start' then cargo99:=cargo99||jsonb_build_object('mode',substr(k,7)); end if;
 $sql$);
 src:=replace(src,marker,$sql$
   declare
     elapsed100 bigint:=stamp99-(cargo99->>'started')::bigint;
     sea100 boolean:=step99 between 10 and 12;
     storm100 boolean:=step99=10 and cargo99->>'mode'='storm' and elapsed100>=6000;
     shallow100 boolean:=step99=10 and cargo99 ? 'mode' and not cargo99 ? 'diverted'
       and abs(elapsed100%24000-12000)<3000;
   begin
   if cargo99 ? 'paused' then
     if k is distinct from 'resume' then raise exception 'Invalid marine order'; end if;
     cargo99:=(cargo99-'paused')||jsonb_build_object('started',stamp99+(cargo99->>'started')::bigint-(cargo99->>'paused')::bigint);
   elsif k='save' and sea100 then
     cargo99:=cargo99||jsonb_build_object('paused',stamp99);
   elsif k='return' and step99 between 9 and 12 then
     if (cargo99->>'truck')::boolean then queue99:=jsonb_build_array(cargo99->>'id')||queue99; end if;
     p.driver_life:=(p.driver_life-'seaFreight')||jsonb_build_object('freightQueue',queue99,'freightReturn',
       jsonb_build_object('id',cargo99->>'id','reason',case when storm100 then 'storm' when cargo99 ? 'grounded' then 'grounded' else 'rescue' end));
     cargo99:=null;
   elsif step99=1 and cargo99->>'mode'='hazard' and not cargo99 ? 'checked' then
     if k is distinct from 'inspect' then raise exception 'Invalid marine order'; end if;
     cargo99:=cargo99||'{"checked":true}'::jsonb;
   elsif step99=10 and cargo99 ? 'mode' and (elapsed100<10000 or storm100 or cargo99 ? 'grounded') then
     raise exception 'Invalid marine order';
   elsif shallow100 and k in ('divert','south-10') then
     cargo99:=cargo99||case when k='divert' then '{"diverted":true}'::jsonb else '{"grounded":true}'::jsonb end;
   else
 $sql$||marker);
 execute replace(src,advance99,advance99||' end if; end;');
end $migration$;
select '202612220100_marine' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid marine order')>0 as found;

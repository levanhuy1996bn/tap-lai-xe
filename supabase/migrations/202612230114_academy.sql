-- Phase 75. Use the existing per-owner revision, profile lock and transaction ledger.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''winter_ticket'' then';
begin
 if position('Invalid academy action' in src)>0 then return; end if;
 if position('Invalid hospital action' in src)=0 or position(marker in src)=0 then raise exception 'Expected 0113'; end if;
 execute replace(src,marker,$sql$
 elsif p_action='academy' then
 declare
   l75 jsonb:=p.driver_life;
   a75 jsonb:=coalesce(l75->'academy','{}');
   c75 jsonb:=a75->'course';
   w75 jsonb:=coalesce(l75->'work','{}');
   phase75 text:=c75->>'phase';
   i75 int:=(c75->>'i')::int;
   v75 int:=(array[21,10,23,12,5,4])[i75+1];
   n75 int:=(c75->>'credits')::int;
   s75 int:=(c75->>'step')::int;
   tries75 int:=coalesce((c75->>'tries')::int,0);
   errors75 int:=(c75->>'errors')::int;
   absent75 int:=coalesce((c75->>'absent')::int,0);
   solo75 boolean:=coalesce((c75->>'solo')::boolean,false);
   paused75 boolean:=coalesce((c75->>'paused')::boolean,false);
   at75 bigint:=(c75->>'at')::bigint;
   ms75 bigint:=floor(extract(epoch from clock_timestamp())*1000);
   busy75 boolean:=p.active is not null or l75#>'{work,shift}' is not null or l75#>'{mallOps,shift}' is not null
     or (l75#>'{hospital,shift}' is not null and l75#>>'{hospital,shift,paused}' is distinct from 'true');
   correct75 int; question75 int;
   cert75 jsonb;
 begin
   delta:=0;
   if p_id is null or k is null then raise exception 'Invalid academy action'; end if;
   if c75 is null then
     if k ~ '^join:[0-5]:[12]:[01]$' then
       i75:=split_part(k,':',2)::int;n75:=split_part(k,':',3)::int;
       if (n75=2 and i75 not in (1,2)) or (a75->'certs') ? (i75::text) then raise exception 'Invalid academy action'; end if;
       delta:=-n75*(case when i75=0 then 0 when p.balance<25000 then 1000 else 2000 end);
       if p.balance+delta<0 then raise exception 'Insufficient funds'; end if;
       a75:=a75||jsonb_build_object('student',coalesce(a75->>'student',p_id::text));
       c75:=jsonb_build_object('id',p_id,'i',i75,'credits',n75,'fee',-delta,'phase','wait','step',0,'at',ms75+right(k,1)::int*60000,'errors',0);
     elsif k ~ '^teach:[01]$' and not busy75 then
       c75:=jsonb_build_object('id',p_id,'i',right(k,1)::int,'phase','teach','step',0,'start',ms75,'errors',0);
     else raise exception 'Invalid academy action'; end if;
   elsif k='drop' and phase75='teach' then c75:=null;
   elsif k='pause' and not paused75 and phase75 not in ('teach','grade') then c75:=c75||'{"paused":true}';
   elsif k='resume' and paused75 then
     c75:=c75-'paused';
     if phase75='wait' then c75:=c75||jsonb_build_object('at',ms75); end if;
   elsif paused75 then raise exception 'Invalid academy action';
   elsif phase75='wait' and k in ('now','later') then
     if ms75>=at75+90000 then c75:=c75||jsonb_build_object('absent',absent75+1); end if;
     c75:=c75||jsonb_build_object('at',ms75+(case when k='later' then 60000 else 0 end));
   elsif busy75 then raise exception 'Invalid academy action';
   elsif phase75='wait' and k='attend' and ms75>=at75 and ms75<at75+90000 then
     c75:=c75||jsonb_build_object('phase','study','start',ms75);
   elsif k ~ '^pick:[012]$' and phase75 in ('study','teach','intern','exam') then
     if (phase75='intern' and ms75>=(c75->>'closes')::bigint) or ms75<(c75->>'retry')::bigint or ms75<(c75->>'busUntil')::bigint then raise exception 'Invalid academy action'; end if;
     correct75:=(i75+s75+tries75)%3;
     if (phase75='intern' and s75<3) or (phase75='exam' and s75>0) then
       question75:=case when phase75='intern' then s75 else s75+2 end;
       correct75:=(v75+(case when phase75='intern' then 2 else 0 end)+
         (case when v75>=8 then question75*(1+v75%2)+question75/3 else question75+question75/2 end))%3;
     elsif phase75='study' and i75>=3 then
       correct75:=(v75+solo75::int+s75+(case when v75>=8 then s75/3 else s75/2 end))%3;
     end if;
     if right(k,1)::int<>correct75 then
       c75:=c75||jsonb_build_object('errors',errors75+1);
       if phase75='exam' then c75:=c75||jsonb_build_object('tries',tries75+1,'retry',ms75+5000,'step',0); end if;
     elsif (phase75='intern' and s75<3) or (phase75='exam' and s75<2) then
       c75:=c75||jsonb_build_object('step',s75+1);
     elsif phase75='exam' then
       w75:=w75||jsonb_build_object('skills',coalesce(w75->'skills','{}')||jsonb_build_object(v75::text,greatest(2,(w75->'skills'->>(v75::text))::int)));
       l75:=l75||jsonb_build_object('work',w75);
       cert75:=jsonb_build_object('code','BM-'||(c75->>'id'),'at',ms75,'credits',n75,'tries',tries75+1,'errors',errors75,'absent',absent75,'site',c75->'site');
       a75:=a75||jsonb_build_object('certs',coalesce(a75->'certs','{}')||jsonb_build_object(i75::text,cert75));
       c75:=null;
     elsif phase75='intern' then
       if ms75<(c75->>'placed')::bigint+5000 then raise exception 'Invalid academy action'; end if;
       c75:=c75||jsonb_build_object('phase','exam','step',0,'score',greatest(60,100-errors75*5));delta:=1500;
     else
       if phase75='study' and i75=0 and s75=0 then c75:=c75||jsonb_build_object('busUntil',ms75+5000); end if;
       s75:=s75+1;c75:=c75||jsonb_build_object('step',s75);
       if s75=(case when phase75='teach' then 4 when i75=0 then 5 when i75<3 then 3+n75 else 6 end) then
         if phase75='teach' then c75:=c75||'{"phase":"grade"}';
         elsif i75>=3 and not solo75 then c75:=c75||'{"solo":true,"step":0}';
         else c75:=c75||'{"phase":"submit"}'; end if;
       end if;
     end if;
   elsif k='grade' and phase75='grade' and ms75>=(c75->>'start')::bigint+10000 then
     delta:=2500;a75:=a75||jsonb_build_object('review',jsonb_build_object('i',i75,'at',ms75,'score',greatest(60,100-errors75*10)));c75:=null;
   elsif k='submit' and phase75='submit' then c75:=c75||'{"phase":"placement","step":0}';
   elsif k ~ '^place:[01]$' and (phase75='placement' or phase75='intern' and ms75>=(c75->>'closes')::bigint) then
     c75:=c75||jsonb_build_object('phase','intern','site',right(k,1)::int,'placed',ms75,'closes',ms75+(case when k='place:0' then 30000 else 180000 end));
   else raise exception 'Invalid academy action'; end if;
   a75:=a75-'course';
   if c75 is not null then a75:=a75||jsonb_build_object('course',c75); end if;
   p.driver_life:=l75||jsonb_build_object('academy',a75);
 end;
 $sql$||marker);
end $migration$;
select '202612230114_academy' as file,
 strpos(pg_get_functiondef('public.vdo_career_before_business'::regproc),'Invalid academy action')>0 as found;

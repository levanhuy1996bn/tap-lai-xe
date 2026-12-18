begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('regulars 059' in src)>0 then return; end if;
 if position('agriculture 058' in src)=0 then raise exception 'Apply 058 first'; end if;
 for patch in select * from (values
 ($a$xp_before_040 integer;$a$,$b$xp_before_040 integer;
 npc_id integer;
 npc_memory jsonb;
 npc_progress integer;
 npc_deal boolean;$b$),
 ($a$k text:=case when p_action='accept' and p_key ~$a$,$b$k text:=case
   when p_action='accept' and p_key ~ '^npc:[0-7]:(chat|quiet)(:deal)?$' then 'taxi'
   when p_action='accept' and p_key ~$b$),
 ($a$-- passenger 046$a$,$b$-- regulars 059
     if k='taxi' and p_key like 'npc:%' then
       npc_id:=split_part(p_key,':',2)::int;
       npc_deal:=split_part(p_key,':',4)='deal';
       npc_memory:=p.driver_life->'regulars'->(npc_id::text);
       if coalesce((npc_memory->>'rides')::int,0)<1 or
         (npc_deal and coalesce((npc_memory->>'trust')::int,0)<3) then
         raise exception 'Invalid regular';
       end if;
       b:=case when a=npc_id then (npc_id+3)%8 else npc_id end;
       p.active:=p.active||jsonb_build_object('end',b,'npc',npc_id,'reply',split_part(p_key,':',3),'deal',npc_deal);
     end if;
     -- passenger 046$b$),
 ($a$if k='taxi' and rating=5 then$a$,$b$if k='taxi' then
           npc_id:=coalesce((p.active->>'npc')::int,b);
           npc_memory:=p.driver_life->'regulars'->(npc_id::text);
           npc_progress:=coalesce((npc_memory->>'progress')::int,0);
           if (p.active->>'deal')::boolean and rating>=4 then
             npc_progress:=npc_progress+1;
             if npc_progress=3 then
               npc_progress:=0;
               delta:=delta+120000;
               extras:=extras||'{"regular":120000}'::jsonb;
             end if;
           end if;
           npc_memory:=jsonb_build_object(
             'rides',coalesce((npc_memory->>'rides')::int,0)+1,
             'trust',least(5,coalesce((npc_memory->>'trust')::int,0)+greatest(0,rating-3)),
             'progress',npc_progress,'stars',rating,'revision',p.revision+1,
             'reply',coalesce(p.active->>'reply',npc_memory->>'reply'));
           p.driver_life:=p.driver_life||jsonb_build_object('regulars',
             coalesce(p.driver_life->'regulars','{}'::jsonb)||jsonb_build_object(npc_id::text,npc_memory));
         end if;
         if k='taxi' and rating=5 then$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing 059 clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

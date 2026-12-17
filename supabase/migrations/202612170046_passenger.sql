-- Run after 045. Preserve existing trip prices, stars and ledger entries.
begin;
alter table public.vdo_ledger add column if not exists trip_review jsonb;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 patch record;
begin
 if position('passenger 046' in src)>0 then return; end if;
 if position('bicycle 045' in src)=0 then raise exception 'Apply 045 first'; end if;
 for patch in select * from (values
 ($a$^taxi:[1-6]$$a$,$b$^taxi:([1-6]|[0-6]:(60|180))$$b$),
 ($a$right(p_key,1)::int$a$,$b$split_part(p_key,':',2)::int$b$),
 ($a$if k='taxi' and p_key ~$a$,$b$-- passenger 046
     if k='taxi' and p_key ~ '^taxi:[0-6]:(60|180)$' then
       p.active:=p.active||jsonb_build_object('pickupAt',floor(extract(epoch from clock_timestamp())*1000)::bigint+split_part(p_key,':',3)::int*1000);
     end if;
     if k='taxi' and p_key ~$b$),
 ($a$if pickup then
         p.active:=$a$,$b$if pickup then
         if (p.active->>'pickupAt')::bigint>extract(epoch from clock_timestamp())*1000 then
           raise exception 'Passenger not ready';
         end if;
         p.active:=$b$),
 ($a$amount,stars,bonuses)$a$,$b$amount,stars,bonuses,trip_review)$b$),
 ($a$delta,rating,extras);$a$,$b$delta,rating,extras,case when rating is not null then
        jsonb_build_object('precise',precise,'timely',timely,'safe',safe) end);$b$),
 ($a$'bonuses',h.bonuses)$a$,$b$'bonuses',h.bonuses,'review',h.trip_review)$b$)
 ) changes(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing 046 anchor %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
end $migration$;
commit;

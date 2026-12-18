-- Phase 44. Keep the existing owner lock, revision, balance, XP and payout checks.
begin;
create or replace function vdo_private.specialist(model text)
returns table(cost integer,xp_gate integer,contracts text[])
language sql immutable set search_path='' as $catalog$
 select price,xp,string_to_array(jobs,' ') from (values
  ('pro-ambulance',88000000,1800,'ambulance'),
  ('pro-fire',186000000,3100,'fire'),
  ('pro-ladder',238000000,3600,'fire lighting'),
  ('pro-tow',96000000,2000,'assist mechanic'),
  ('pro-flatbed',124000000,2500,'assist mechanic material'),
  ('pro-tractor',48000000,1300,'rice citrus farm'),
  ('pro-harvest',152000000,2800,'rice'),
  ('pro-farm',27000000,1000,'farm citrus sand gravel'),
  ('pro-digger',195000000,3200,'tipper'),
  ('pro-roller',119000000,2300,'tipper'),
  ('pro-mixer',178000000,3000,'mixer'),
  ('pro-refuse',144000000,2600,'refuse waste'),
  ('pro-sweeper',73000000,1700,'sweep'),
  ('pro-spray',111000000,2200,'sweep fire'),
  ('pro-reefer',134000000,2500,'food farm aircargo parcel'),
  ('pro-tanker',166000000,2900,'sweep'),
  ('pro-prime',212000000,3400,'container'),
  ('pro-citybus',148000000,2700,'bus shuttle transfer school airbus'),
  ('pro-limo',155000000,2800,'vip tour intercity charter airpickup transfer'),
  ('pro-taxi',42000000,1400,'taxi school tour airpickup'),
  ('pro-baggage',52000000,1500,'baggage'),
  ('pro-stairs',125000000,2400,'airbus'),
  ('pro-van',57000000,1600,'food tea parcel express farm aircargo'),
  ('pro-courier',8000000,800,'paper bread food tea parcel express')
 ) as fleet(id,price,xp,jobs) where id=model
$catalog$;
revoke all on function vdo_private.specialist(text) from public,anon,authenticated;

do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 outer_src text:=pg_get_functiondef('vdo_private.vdo_career'::regproc);
 patch record;
 first_pos int;
 last_pos int;
 eligibility text;
begin
 if position('specialist 063' in src)>0 then return; end if;
 if position('regulars 059' in src)=0 or position('carrier 060' in outer_src)=0 then
   raise exception 'Apply migrations through 060 before 063';
 end if;
 -- Use an equivalent vehicle class ONLY inside the job eligibility predicates.
 -- Never change the selected vehicle, its kit, ownership or ledger entries.
 for patch in select * from (values
   ($a$-- transport 043$a$,$a$elsif p_action='work_site' then$a$),
   ($a$elsif p.active is null and p_action='accept' and (
      (cycling$a$,$a$a:=coalesce(p.station,case when k='taxi'$a$)
 ) as sections(start_tag,end_tag) loop
   first_pos:=position(patch.start_tag in src);
   last_pos:=position(patch.end_tag in src);
   if first_pos=0 or last_pos<=first_pos then raise exception 'Invalid 063 eligibility boundary'; end if;
   eligibility:=substring(src from first_pos for last_pos-first_pos);
   src:=replace(src,eligibility,replace(eligibility,'p.vehicle','job_model'));
 end loop;
 for patch in select * from (values
 ($a$npc_deal boolean;$a$,$b$npc_deal boolean;
 job_model text;
 allowed text[];$b$),
 ($a$powered:=p.vehicle in ('dat-ebike','dat-underbone','dat-scooter');$a$,$b$-- specialist 063
 powered:=p.vehicle in ('dat-ebike','dat-underbone','dat-scooter','pro-courier');
 job_model:=p.vehicle;
 if p_action='accept' and p.vehicle like 'pro-%' then
   select contracts into allowed from vdo_private.specialist(p.vehicle);
   if (p.vehicle=any(p.owned) and string_to_array(k,',') <@ allowed) is not true
      then raise exception 'Incompatible assignment'; end if;
   job_model:=case
     when k in ('transfer','shuttle','airbus') then 'minibus'
     when k in ('intercity','charter') then 'coach'
     when k in ('sand','gravel') then 'tipper'
     when k in ('airpickup','ambulance','taxi','vip','school','tour') then 'xforce'
     else 'truck-c1' end;
 end if;$b$),
 ($a$if starter or k in ('dat-road-bike','dat-ebike','dat-underbone','dat-scooter') then -- bicycle 045$a$,
 $b$if k like 'pro-%' then
       select cost,xp_gate into price,required_xp from vdo_private.specialist(k);
     elsif starter or k in ('dat-road-bike','dat-ebike','dat-underbone','dat-scooter') then -- bicycle 045$b$),
 ($a$(cycling and k='bread,paper')$a$,$b$((cycling or p.vehicle='pro-courier') and k='bread,paper')$b$),
 ($a$and p.xp>=100 and not cycling and not powered$a$,$b$and p.xp>=100 and not cycling and (not powered or p.vehicle='pro-courier')$b$),
 ($a$and cycling and k in ('paper','bread')$a$,$b$and (cycling or p.vehicle='pro-courier') and k in ('paper','bread')$b$),
 ($a$(not powered or k in ('parcel','food','tea')$a$,$b$(not powered or (p.vehicle='pro-courier' and k='express') or k in ('parcel','food','tea')$b$),
 ($a$in ('vf3','dat-ebike')$a$,$b$in ('vf3','dat-ebike','pro-taxi')$b$),
 ($a$starter and k not like 'dat-%'$a$,$b$starter and k not like 'dat-%' and k<>'pro-courier'$b$)
 ) as edits(anchor,replacement) loop
   if position(patch.anchor in src)=0 then raise exception 'Missing 063 clause %',patch.anchor; end if;
   src:=replace(src,patch.anchor,patch.replacement);
 end loop;
 execute src;
 outer_src:=replace(outer_src,$a$vehicle_id like 'dat-%'$a$,$b$(vehicle_id like 'dat-%' or vehicle_id='pro-courier')$b$);
 outer_src:=replace(outer_src,$a$p.vehicle like 'dat-%'$a$,$b$(p.vehicle like 'dat-%' or p.vehicle='pro-courier')$b$);
 outer_src:=replace(outer_src,$a$vehicle_id in ('truck-c1','tipper','coach')$a$,
  $b$(vehicle_id in ('truck-c1','tipper','coach') or (vehicle_id like 'pro-%' and vehicle_id not in ('pro-taxi','pro-courier','pro-limo','pro-van','pro-ambulance')))$b$);
 execute outer_src;
end $migration$;
commit;

-- Apply after 028. Keep all writes behind vdo_career and its request/revision checks.
begin;
alter table public.vdo_profiles add column if not exists supplies jsonb not null default '{}'::jsonb;

-- Extend only the two branches of the existing private dispatcher from 026.
-- Preserve the journey checks, row lock, rate limit, transaction and ledger.
do $migration$
declare
  source text:=pg_get_functiondef('public.vdo_career_before_business(text,text,uuid,bigint,float8,float8,float8,float8,float8)'::regprocedure);
  marker text:='   elsif p_action=''attendance'' then';
  fuel text:='     if k=''energy'' then';
begin
  if position('city supplies 029' in source)>0 then return; end if;
  if position(marker in source)=0 or position(fuel in source)=0 or
     position('update public.vdo_profiles set estate=' in source)=0 or position('bay_yaw' in source)=0 then
    raise exception 'Unexpected career schema. Check migration 026 first.';
  end if;
  source:=replace(source,marker,$branch$   elsif p_action in ('supply','consume') then
     -- city supplies 029
     price:=case k when 'coffee' then 18000 when 'bread' then 12000 when 'water' then 8000 end;
     if price is null then raise exception 'Unknown supply'; end if;
     a:=coalesce((p.supplies->>k)::int,0);
     if p_action='supply' then
       if a>=9 then raise exception 'Bag full'; end if;
       delta:=-price;
       a:=a+1;
     else
       if a<=0 then raise exception 'Empty bag'; end if;
       a:=a-1;
     end if;
     p.supplies:=p.supplies||jsonb_build_object(k,a);
$branch$||marker);
  source:=replace(source,'update public.vdo_profiles set estate=', 'update public.vdo_profiles set supplies=p.supplies,estate=');
  source:=replace(source,fuel,fuel||$energy$
       if p_energy is not null then
         if (abs(p_speed)<=0.1 and p_energy between 0 and 100 and p_damage between 0 and 100) is not true then
           raise exception 'Invalid roadside energy';
         end if;
         energy:=least(energy,p_energy);
         kit:=kit||jsonb_build_object('damage',greatest(damage,p_damage));
       end if;
$energy$);
  execute source;
end $migration$;
revoke all on function public.vdo_career_before_business from public,anon,authenticated;
commit;
select '029' as version,position('city supplies 029' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as city_supplies;

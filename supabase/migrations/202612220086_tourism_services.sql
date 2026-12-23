-- Extend the locked shift transaction without changing existing assignments.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
begin
 if position('^start:([2-9]|1[0-5]):[012]$' in src)>0 then return; end if;
 if position('Invalid trade step' in src)=0 or position('^start:[2-7]:[012]$' in src)=0
    or position('seed+v+d+st/2+st' in src)=0 then raise exception 'Expected 085'; end if;
 src:=replace(src,'^start:[2-7]:[012]$','^start:([2-9]|1[0-5]):[012]$');
 src:=replace(src,'then substr(k,7,1)::int else (s->>''venue'')','then split_part(k,'':'',2)::int else (s->>''venue'')');
 src:=replace(src,'if v>=5 and d>0','if v between 5 and 7 and d>0');
 src:=replace(src,'if v>=5 then s:=s||jsonb_build_object(''deadline''','if v between 5 and 7 then s:=s||jsonb_build_object(''deadline''');
 src:=replace(src,'seed+v+d+st/2+st','seed+v+d+(case when v>=8 then st*(1+v%2)+st/3 else st/2+st end)');
 execute src;
end $migration$;

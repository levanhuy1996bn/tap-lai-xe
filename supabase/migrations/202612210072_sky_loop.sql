-- After 071. Keep the career revision lock, replay check and ledger.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 original text;
begin
 if position('pass-entrance' in src)>0 then return; end if;
 original:=substring(src from 'elsif p_action=''winter_ticket'' then.*?Invalid winter ticket''; end if;');
 if original is null or position('pass-' in original)=0 then raise exception 'Expected migration 071'; end if;
 execute replace(src,original,$sql$
   elsif p_action='winter_ticket' then
     delta:=case when k='cable' then -50000 when left(k,5)='pass-' then -300000 else -10000 end;
     if p.balance < -delta or not exists (
       select from (values
         ('train',-560.45,325),('coaster',-568,315.45),('tower',-575,339.55),
         ('swing',-590,337.55),('ski',-594,371.45),('wheel',-581,361.55),
         ('ship',-578,284.55),('planes',-569,328.55),('cups',-580,308.45),
         ('balloon',-562,278.45),('cable',-560.45,307),('pass-entrance',-546.55,311)
       ) as booth(id,x,z)
       where (k=booth.id or (booth.id not in ('cable','pass-entrance') and k='pass-'||booth.id))
         and (p_x-booth.x)^2+(p_z-booth.z)^2<0.0625 and abs(p_speed)<0.1
     ) then raise exception 'Invalid winter ticket'; end if;
 $sql$);
end $migration$;

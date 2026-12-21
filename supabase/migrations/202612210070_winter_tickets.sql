-- Apply after 069. Use the existing revision lock, idempotency key and ledger.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:='elsif p_action=''gift'' then';
begin
 if position('Invalid winter ticket' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Expected parish gifts 069'; end if;
 execute replace(src,marker,$sql$
   elsif p_action='winter_ticket' then
     if p.balance<5000 or not exists (
       select from (values
         ('train',-560.45,325),('coaster',-568,315.45),('tower',-575,339.55),
         ('swing',-590,337.55),('ski',-594,371.45)
       ) as booth(id,x,z)
       where k=booth.id and (p_x-booth.x)^2+(p_z-booth.z)^2<0.0625 and abs(p_speed)<0.1
     ) then raise exception 'Invalid winter ticket'; end if;
     delta:=-5000;
   $sql$||marker);
end $migration$;
commit;

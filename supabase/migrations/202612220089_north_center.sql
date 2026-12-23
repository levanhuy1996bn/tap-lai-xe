-- Add the new destination to the taxi receipt allowlist only.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 marker text:=$q$'Hồ Sen Plaza','Vịnh Sao','Dừng theo yêu cầu'$q$;
begin
 if position('Bắc Thành Center' in src)>0 then return; end if;
 if position(marker in src)=0 then raise exception 'Missing taxi receipt destinations'; end if;
 execute replace(src,marker,$q$'Hồ Sen Plaza','Vịnh Sao','Bắc Thành Center','Dừng theo yêu cầu'$q$);
end $migration$;

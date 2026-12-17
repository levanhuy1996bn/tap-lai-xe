-- Apply after 048. Keep the route inside the existing locked room snapshot.
begin;
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_convoy'::regproc);
 marker text:='   elsif p_op=''goal'' and r.trip is null and';
begin
 if position('shared route 049' in src)>0 then return; end if;
 if position(marker in src)=0 or position('decor 048' in pg_get_functiondef('public.vdo_career_before_business'::regproc))=0
   then raise exception 'Apply through 048 first'; end if;
 src:=replace(src,marker,$branch$
   -- shared route 049 (after Host only)
   elsif p_op='shareRoute' and r.trip is null and s.riding is null then
     if (jsonb_typeof(p_data->'stops')='array' and jsonb_array_length(p_data->'stops') between 1 and 5) is not true
       then raise exception 'Invalid shared route'; end if;
     declare
       stops jsonb:='[]';
       pt jsonb;
       last_x float8:=s.x;
       last_z float8:=s.z;
       gap float8;
     begin
       for pt in select value from jsonb_array_elements(p_data->'stops') loop
         if (jsonb_typeof(pt->'x')='number' and jsonb_typeof(pt->'z')='number' and jsonb_typeof(pt->'label')='string'
             and length(trim(pt->>'label')) between 1 and 48) is not true then raise exception 'Invalid shared route'; end if;
         gap:=((pt->>'x')::float8-last_x)^2+((pt->>'z')::float8-last_z)^2;
         if gap>25000000 or (stops<>'[]' and gap<100) then raise exception 'Invalid shared route'; end if;
         last_x:=(pt->>'x')::float8;
         last_z:=(pt->>'z')::float8;
         stops:=stops||jsonb_build_array(jsonb_build_object('x',last_x,'z',last_z,'label',pt->>'label'));
       end loop;
       r.goal:=(stops->0)||jsonb_build_object('route',stops,'stage',0,'token',gen_random_uuid());
     end;
   elsif p_op in ('nextStop','cancelRoute') and r.trip is null and r.goal ? 'route' then
     if (r.goal->>'token'=p_data->>'token' and r.goal->'stage'=p_data->'stage') is not true
       then raise exception 'Route changed'; end if;
     if p_op='nextStop' and exists(select from public.vdo_seats t where t.room=r.id and t.riding is null and
        (stamp-t.seen>interval '10 seconds' or abs(t.speed)>=.1 or
         (t.x-(r.goal->>'x')::float8)^2+(t.z-(r.goal->>'z')::float8)^2>=144))
       then raise exception 'Waiting for crew'; end if;
     idx:=(r.goal->>'stage')::int+1;
     if p_op='cancelRoute' or idx>=jsonb_array_length(r.goal->'route') then r.goal:=null;
     else r.goal:=r.goal||(r.goal->'route'->idx)||jsonb_build_object('stage',idx); end if;
$branch$||marker);
 execute src;
end $migration$;
commit;

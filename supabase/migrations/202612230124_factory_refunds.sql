-- The existing career RPC locks the profile, checks revision, balance and request id.
do $patch$
declare
 src text:=pg_get_functiondef('public.vdo_factory_step(jsonb,text,uuid,bigint)'::regprocedure);
 marker text:=$m$ if request_id is null or k is null or k!~$m$;
begin
 if position('refund_path79' in src)>0 then return;end if;
 if position(marker in src)=0 then raise exception 'Expected factory step from 0118';end if;
 execute replace(src,marker,$body$
 if request_id is not null and op='refund' then
  declare
   sale jsonb:=b;
   refund_path79 text[]:=array['batch'];
   amount int;
   kg int;
  begin
   if k is distinct from ('refund:'||(b->>'id')) then
    select item,array['history',(ord-1)::text] into sale,refund_path79
     from jsonb_array_elements(s->'history') with ordinality t(item,ord)
     where k='refund:'||(item->>'id');
   end if;
   if sale->>'step' is distinct from '6' or sale?'refund' then
    raise exception 'Invalid factory action';
   end if;
   amount:=5600*(sale->>'size')::int/6;
   kg:=5*(sale->>'size')::int/6;
   pay:=case when sale->>'staff'='2' then 0 else -amount end;
   if not coalesce((sale->>'quarantined')::boolean,false) then
    if sale->>'mode'<>'2' then
     if (s->>'shelf')::bigint<kg then raise exception 'Invalid factory action';end if;
     s:=jsonb_set(s,'{shelf}',to_jsonb((s->>'shelf')::bigint-kg));
    end if;
    s:=s||jsonb_build_object('held',coalesce((s->>'held')::bigint,0)+kg);
   end if;
   sale:=sale||jsonb_build_object('quarantined',true,'profit',(sale->>'profit')::int-amount,
    'refund',jsonb_build_object('id',request_id,'at',ms,'amount',amount));
   s:=jsonb_set(s,refund_path79,sale)||jsonb_build_object('profit',(s->>'profit')::bigint+pay,
    'refunds',coalesce((s->>'refunds')::bigint,0)+amount);
   return jsonb_build_object('life',life||jsonb_build_object('factory',s),'delta',pay);
  end;
 end if;
$body$||marker);
end $patch$;
select '202612230124_factory_refunds' as file,
 position('refund_path79' in pg_get_functiondef('public.vdo_factory_step'::regproc))>0 as found;

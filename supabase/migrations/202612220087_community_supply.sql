-- Preserve 086's locked revision, ledger and existing in-progress shifts.
do $migration$
declare
 src text:=pg_get_functiondef('public.vdo_career_before_business'::regproc);
 old text:='^start:([2-9]|1[0-5]):[012]$';
begin
 if position('Insufficient produce' in src)>0 then return; end if;
 if position(old in src)=0 or position('Invalid trade step' in src)=0 then
   raise exception 'Expected migration 086';
 end if;
 src:=replace(src,old,'^start:(([2-9]|1[0-8]|2[0-3]):[012]|19:[012]:[0-2]:[01])$');
 src:=replace(src,'idx int; stars int; gained int; parcel jsonb; items jsonb;', $q$
   idx int; stars int; gained int; parcel jsonb; items jsonb;
   bins jsonb:=coalesce(w->'stock','{}'::jsonb);
   product int:=(s->>'product')::int;
   buyer int:=(s->>'buyer')::int;
   slot int; available int;$q$);
 src:=replace(src,'m:=right(k,1)::int;', 'm:=split_part(k,'':'',3)::int;');
 src:=replace(src,'if v=7 and p.business ?', $q$
       if v=19 then
         product:=split_part(k,':',4)::int;
         buyer:=split_part(k,':',5)::int;
         if coalesce((bins->>(product::text))::int,0)<m+1 then raise exception 'Insufficient produce'; end if;
         s:=s||jsonb_build_object('product',product,'buyer',buyer);
       elsif v in (2,5) then
         slot:=case when v=5 then 3 else 6 end;
         for i in slot..(slot+2) loop
           if coalesce((bins->>(i::text))::int,0)>0 then
             s:=s||jsonb_build_object('lot',i);
             exit;
           end if;
         end loop;
       end if;
       if v=7 and p.business ?$q$);
 src:=replace(src,$q$w:=w||jsonb_build_object('skills',$q$,$q$
       if v between 16 and 18 then
         slot:=v-16;
         bins:=bins||jsonb_build_object(slot::text,coalesce((bins->>(slot::text))::int,0)+m+1);
         if v=16 then p.supply:=greatest(-3,p.supply-m-1); end if;
       elsif v=19 then
         available:=coalesce((bins->>(product::text))::int,0);
         if available<m+1 then raise exception 'Insufficient produce'; end if;
         slot:=3+3*buyer+product;
         bins:=bins||jsonb_build_object(product::text,available-m-1,slot::text,coalesce((bins->>(slot::text))::int,0)+m+1);
       elsif s ? 'lot' then
         slot:=(s->>'lot')::int;
         available:=coalesce((bins->>(slot::text))::int,0);
         if available<1 then raise exception 'Insufficient produce'; end if;
         bins:=bins||jsonb_build_object(slot::text,available-1);
         delta:=delta+5000;
       end if;
       if v between 16 and 19 or s ? 'lot' then w:=w||jsonb_build_object('stock',bins); end if;
       w:=w||jsonb_build_object('skills',$q$);
 if position('available-m-1' in src)=0 or position('bins jsonb' in src)=0
    or position('for i in slot' in src)=0 then raise exception 'Unexpected work shift'; end if;
 execute src;
end $migration$;

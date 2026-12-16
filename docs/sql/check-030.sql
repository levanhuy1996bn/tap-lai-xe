-- Read only. All flags should be true and both counts should be zero.
with registered as (
 select p.owner,v.key as vehicle,b.number
 from public.vdo_profiles p cross join lateral jsonb_each(p.plates) v
 cross join lateral jsonb_array_elements_text(v.value) b(number)
), paid as (
 select owner,kind as number,bonuses->>'vehicle' as vehicle from public.vdo_ledger where action='plate'
)
select '030' as version,
 exists(select from pg_index where indexrelid=to_regclass('public.vdo_plate_number')
   and indisvalid and indisunique) as unique_plates,
 position('personal plates 030' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as registration_ready,
 position('personal plates 030' in pg_get_functiondef('public.vdo_convoy'::regproc))>0 as convoy_verified,
 (select count(*) from registered full join paid using(owner,vehicle,number)
  where registered.number is null or paid.number is null) as ownership_mismatches,
 (select count(*) from (select number from registered group by number having count(*)>1) d) as duplicates;

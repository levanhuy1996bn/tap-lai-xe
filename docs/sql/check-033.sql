-- Read only. Expect two flags true and two counts zero.
select '033' as version,
 position('property garages 033' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as property_ready,
 not has_function_privilege('authenticated','public.vdo_career_before_business'::regproc,'EXECUTE') as protected_rpc,
 (select count(*) from public.vdo_profiles p cross join lateral jsonb_each_text(p.estate->'plots') s
  where s.key not in ('creek','grove') or s.value not in ('land','duplex','modern')
    or (s.value='land')=(s.key=any(p.homes))) as invalid_plots,
 (select count(*) from public.vdo_profiles p cross join lateral jsonb_each_text(p.estate->'yard') s
  where not (s.key=any(p.owned)) or not (split_part(s.value,':',1)=any(p.homes))
    or split_part(s.value,':',2)::int not between 1 and coalesce((p.estate->'capacity'->>split_part(s.value,':',1))::int,3)) as invalid_bays;

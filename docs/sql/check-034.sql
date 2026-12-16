-- Read-only, after 034. Expect true, true, true and zero.
select '034' as version,
 position('missions 034' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0 as missions_ready,
 position('market_read' in pg_get_functiondef('public.vdo_career'::regproc))>0 as market_ready,
 (select relrowsecurity from pg_class where oid='vdo_private.car_ads'::regclass)
 and not exists(select from (values ('anon'),('authenticated')) r(role_name) where
  has_function_privilege(role_name,'vdo_private.car_market'::regproc,'execute')
  or has_table_privilege(role_name,'vdo_private.car_ads','select,insert,update,delete')) as protected,
 (select count(*) from vdo_private.car_ads a join public.vdo_profiles p on p.owner=a.seller
   where not(a.model=any(p.owned)) or a.model=p.vehicle
    or exists(select from jsonb_each(p.business) where value->'shift'->>'vehicle'=a.model)) as invalid_ads;

-- Read only. Expect true for every flag after 063 and 064.
select
  position('specialist 063' in pg_get_functiondef('public.vdo_career_before_business'::regproc))>0
    and not has_function_privilege('anon','vdo_private.specialist(text)','execute')
    and not has_function_privilege('authenticated','vdo_private.specialist(text)','execute') as specialists,
  position('company 064' in pg_get_functiondef('public.vdo_convoy'::regproc))>0
    and (select count(*)=4 from information_schema.columns where table_schema='public'
      and table_name='vdo_seats' and column_name in ('company','offered','employer','equipment')) as companies,
  (select bool_and(c.relrowsecurity and not has_any_column_privilege(r.name,c.oid,'INSERT,UPDATE')
    and not has_table_privilege(r.name,c.oid,'DELETE,TRUNCATE'))
   from pg_class c cross join (values ('anon'::name),('authenticated'::name)) r(name)
   where c.oid in ('public.vdo_profiles'::regclass,'public.vdo_ledger'::regclass,
     'public.vdo_rooms'::regclass,'public.vdo_seats'::regclass,'public.vdo_freight'::regclass)) as protected_writes,
  not exists(select from public.vdo_seats s join public.vdo_seats captain
    on captain.id in (s.employer,s.offered) where s.room<>captain.room or s.id=captain.id) as valid_rosters,
  -- Account deletion cascades to the ledger, while the crew UUID array is historical.
  not exists(select from public.vdo_freight f cross join lateral unnest(f.members) m(owner)
    join auth.users u on u.id=m.owner
    where (select count(*) from public.vdo_ledger l where l.owner=m.owner
      and l.action='freight' and l.request_id=f.trip)<>1) as single_payments;

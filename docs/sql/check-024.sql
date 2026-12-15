-- Read only. Run as project administrator after migration 024 and after a restore.
-- The first four counters must be zero. Alerts require review, not automatic sanctions.
with tables as (
 select c.oid,c.relrowsecurity,c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind='r' and left(c.relname,4)='vdo_'
), clients as (select unnest(array['anon','authenticated']) role_name)
select
 (select count(*) from tables where not relrowsecurity) as missing_rls,
 (select count(*) from tables cross join clients where
    has_table_privilege(role_name,oid,'INSERT,UPDATE,DELETE,TRUNCATE')
    -- A column-specific grant does not show up in has_table_privilege.
    or has_any_column_privilege(role_name,oid,'INSERT,UPDATE')
    or (has_any_column_privilege(role_name,oid,'SELECT') and not
       (role_name='authenticated' and relname in ('vdo_profiles','vdo_ledger')))) as unexpected_table_access,
 (select count(*) from clients where has_schema_privilege(role_name,'vdo_private','USAGE')
    or exists(select from pg_proc f join pg_namespace n on n.oid=f.pronamespace
      where n.nspname='public' and has_function_privilege(role_name,f.oid,'EXECUTE')
      and (f.proname in ('vdo_career_before_business','vdo_freight_pay','vdo_share','vdo_excluded','vdo_submit_feedback')
        or (role_name='anon' and f.proname in ('vdo_checkpoint','vdo_career','vdo_sync','vdo_social','vdo_feedback'))))) as unexpected_rpc_access,
 (select count(*) from vdo_private.discrepancies) as ledger_mismatches,
 (select count(*) from vdo_private.alerts where hits>=3 and bucket>now()-interval '24 hours') as alerts_24h;

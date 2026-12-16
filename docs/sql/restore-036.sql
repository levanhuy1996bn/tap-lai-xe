-- Read only. Compare snapshots at the same write cutoff, PostgreSQL version and time zone.
-- Fingerprints detect accidental changes, not malicious tampering. Auth IDs only.
with inventory as (
select 'vdo_private.guilds' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.guilds r
union all
select 'vdo_private.drivers' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.drivers r
union all
select 'vdo_private.car_ads' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.car_ads r
union all
select 'vdo_private.feedback_control' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.feedback_control r
union all
select 'vdo_private.feedback' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.feedback r
union all
select 'public.truong_lai_c1_deliveries' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_c1_deliveries r
union all
select 'public.truong_lai_yard_attempts' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_yard_attempts r
union all
select 'public.truong_lai_dat_trips' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_dat_trips r
union all
select 'public.truong_lai_dat_routes' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_dat_routes r
union all
select 'public.truong_lai_manual_profiles' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_manual_profiles r
union all
select 'public.truong_lai_progress' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.truong_lai_progress r
union all
select 'auth.users' as relation, count(*) as records,
       bit_xor(hashtextextended(r.id::text,0))::text as fingerprint from auth.users r
union all
select 'public.vdo_profiles' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_profiles r
union all
select 'public.vdo_ledger' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_ledger r
union all
select 'public.vdo_cloud' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_cloud r
union all
select 'public.vdo_handles' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_handles r
union all
select 'public.vdo_links' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_links r
union all
select 'public.vdo_notes' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_notes r
union all
select 'public.vdo_freight' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_freight r
union all
select 'public.vdo_rooms' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_rooms r
union all
select 'public.vdo_seats' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_seats r
union all
select 'public.vdo_drivers' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_drivers r
union all
select 'public.vdo_mileage' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_mileage r
union all
select 'public.vdo_reports' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_reports r
union all
select 'public.vdo_avoid' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from public.vdo_avoid r
union all
select 'vdo_private.alerts' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.alerts r
union all
select 'vdo_private.track' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.track r
union all
select 'vdo_private.rank_clock' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.rank_clock r
union all
select 'vdo_private.opening' as relation, count(*) as records,
       bit_xor(hashtextextended(to_jsonb(r)::text,0))::text as fingerprint from vdo_private.opening r
)
select *,case when relation='public.vdo_profiles' then
  (select jsonb_build_object('balance',sum(balance)::text,'xp',sum(xp)::text,
      'revision',max(revision)::text,'active',count(active)) from public.vdo_profiles)
  when relation='public.vdo_ledger' then
  (select jsonb_build_object('amount',sum(amount)::text) from public.vdo_ledger)
  end as totals
from inventory order by relation;

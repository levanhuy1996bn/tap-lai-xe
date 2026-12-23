-- Chỉ đọc. Đối chiếu dấu hiệu trong hàm hiện tại, kể cả khi chạy SQL thủ công.
with versions(file, marker) as (values
  ('202612210069_parish_gifts', 'Invalid parish gift'),
  ('202612210070_winter_tickets', 'Invalid winter ticket'),
  ('202612210071_park_pass', 'pass-'),
  ('202612210072_sky_loop', 'pass-entrance'),
  ('202612210073_lotus_rides', '''unicorn'',-583,414.55'),
  ('202612210074_aqua_slides', '''lagoon'',-578,784.55'),
  ('202612210075_sen_resort', 'Invalid resort order'),
  ('202612210076_island_yachts', 'yacht0'),
  ('202612210077_viet_nam_life', 'Việt Nam Life'),
  ('202612210078_wildlife', '''safari'',-606,652.55'),
  ('202612220079_night_market', 'Duplicate night market gift'),
  ('202612220080_city_trips', 'Invalid city trip'),
  ('202612220081_hai_minh', '{visit,back}'),
  ('202612220082_passengers', 'Invalid taxi payment'),
  ('202612220083_coach_routes', 'Invalid coach duty'),
  ('202612220084_service_shifts', 'Invalid service shift'),
  ('202612220085_retail_kitchen', 'Invalid trade step'),
  ('202612220086_tourism_services', 'if v between 5 and 7 and d>0'),
  ('202612220087_community_supply', 'Insufficient produce'),
  ('202612220088_enterprise_paths', 'enterprise paths 088'),
  ('202612220089_north_center', 'Bắc Thành Center'),
  ('202612220090_ben_ngoc', 'Invalid Ben Ngoc order'),
  ('202612220091_mall_retail', 'Invalid mall order'),
  ('202612220092_mall_ops', 'Invalid mall operation'),
  ('202612220093_skiff', 'Invalid skiff ticket'),
  ('202612220094_skipper', 'Invalid skipper duty')
)
select file, exists (
  select 1 from pg_proc p
  where p.pronamespace in ('public'::regnamespace,to_regnamespace('vdo_private')) and strpos(p.prosrc,marker)>0
) as found
from versions order by file;

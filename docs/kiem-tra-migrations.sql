-- Chạy cả file trong Supabase SQL Editor. Chỉ đọc, không cần lịch sử CLI.
-- found = true khi có dấu hiệu trong phiên bản hiện tại, kể cả do bản sau thay thế.
-- false cần đối chiếu với file gốc, không tự động chạy lại migration.
-- Kiểm tra dấu hiệu không xác nhận toàn bộ nội dung hay thứ tự đã chạy.
with expected(file, routine, marker) as (values
  ('202612110001_game_progress.sql', 'public.truong_lai_save_progress', 'select owner, incoming.record_key, incoming.value, incoming.changed_at'),
  ('202612110002_password_signup.sql', 'public.truong_lai_validate_signup', 'login_email'),
  ('202612110003_yard_attempts.sql', 'public.truong_lai_start_yard_attempt', 'An authenticated user and attempt ID are required'),
  ('202612110004_prevent_google_password_signup.sql', 'public.truong_lai_validate_signup', 'auth.identities'),
  ('202612110005_dat_trips.sql', 'public.truong_lai_dat_save', 'Trip not found'),
  ('202612110006_manual_qualification.sql', 'public.truong_lai_manual_profile', 'vehicleId'),
  ('202612110007_dat_vehicle_choices.sql', 'public.truong_lai_dat_start', 'Invalid DAT vehicle'),
  ('202612120008_c1_delivery_results.sql', 'public.truong_lai_c1_delivery_finish', 'receipt public.truong_lai_c1_deliveries;'),
  ('202612150009_vdo_career.sql', 'public.vdo_career_before_business', 'Stale or repeated action'),
  ('202612150010_career_stops.sql', 'public.vdo_career_before_business', 'p.station'),
  ('202612150011_career_garage.sql', 'public.vdo_career_before_business', 'Invalid vehicle state'),
  ('202612150012_career_jobs.sql', 'public.vdo_career_before_business', 'weekly'),
  ('202612150013_career_branches.sql', 'public.vdo_career_before_business', 'Stop near home'),
  ('202612150014_career_start.sql', 'public.vdo_career_before_business', 'Car required'),
  ('202612150015_powered_bikes.sql', 'public.vdo_career_before_business', 'powered boolean;'),
  ('202612150016_career_phone.sql', 'public.vdo_career_before_business', 'Unknown destination'),
  ('202612150017_career_routes.sql', 'public.vdo_career_before_business', 'Invalid handoff'),
  ('202612150018_career_estate.sql', 'public.vdo_career_before_business', 'Invalid placement'),
  ('202612150019_career_business.sql', 'vdo_private.vdo_career', 'Vehicle on shift'),
  ('202612150020_career_social.sql', 'public.vdo_social', 'Friends only'),
  ('202612150021_convoy_realtime.sql', 'public.vdo_convoy', 'Invalid session'),
  ('202612150022_regional_business.sql', 'vdo_private.vdo_career', 'Unavailable staff'),
  ('202612150023_world_sync.sql', 'public.vdo_convoy', 'Invalid region'),
  ('202612150024_integrity.sql', 'public.vdo_checkpoint', 'p_seq'),
  ('202612150025_work_vehicles.sql', 'public.vdo_career_before_business', 'Incompatible assignment'),
  ('202612150026_delivery_economy.sql', 'public.vdo_career_before_business', 'Park on the right in the marked bay'),
  ('202612150027_beta_feedback.sql', 'public.vdo_feedback', 'Feedback limit'),
  ('202612150028_feedback_guard.sql', 'public.vdo_submit_feedback', 'hourly'),
  ('202612160029_city_supplies.sql', 'public.vdo_career_before_business', 'city supplies 029'),
  ('202612160030_personal_plates.sql', 'public.vdo_career_before_business', 'personal plates 030'),
  ('202612160031_road_care.sql', 'public.vdo_career_before_business', 'road care 031'),
  ('202612160032_fleet_wash.sql', 'vdo_private.vdo_career', 'fleet wash 032'),
  ('202612160033_property_garages.sql', 'public.vdo_career_before_business', 'property garages 033'),
  ('202612160034_missions_market.sql', 'public.vdo_career_before_business', 'missions 034'),
  ('202612160035_avatar_styles.sql', 'vdo_private.vdo_sync', '''skin'',''hair'',''pants'',''accessory'',''cut'',''face'',''top'''),
  ('202612160036_guilds.sql', 'public.vdo_guild', 'Already a member'),
  ('202612160037_vehicle_prices.sql', 'public.vdo_career_before_business', 'vehicle prices 037'),
  ('202612160038_traffic_tickets.sql', 'public.vdo_career_before_business', 'traffic tickets 038'),
  ('202612160039_service_jobs.sql', 'public.vdo_career_before_business', 'service jobs 039'),
  ('202612160040_driver_life.sql', 'public.vdo_career_before_business', 'driver life 040'),
  ('202612160041_convoy_events.sql', 'public.vdo_guild', 'guild garage 041'),
  ('202612170042_housing.sql', 'public.vdo_career_before_business', 'housing 042'),
  ('202612170043_transport.sql', 'public.vdo_career_before_business', 'transport 043'),
  ('202612170044_online.sql', 'public.vdo_convoy', 'online 044'),
  ('202612170045_bicycle.sql', 'public.vdo_career_before_business', 'bicycle 045'),
  ('202612170046_passenger.sql', 'public.vdo_career_before_business', 'passenger 046'),
  ('202612170047_maintenance.sql', 'public.vdo_maintenance', 'select coalesce(jsonb_agg(to_jsonb(t) order by revision desc),''[]''::jsonb)'),
  ('202612170048_decor.sql', 'public.vdo_career_before_business', 'decor 048'),
  ('202612170049_shared_route.sql', 'public.vdo_convoy', 'shared route 049'),
  ('202612170050_ferry.sql', 'public.vdo_career_before_business', 'ferry 050'),
  ('202612170051_expressway.sql', 'public.vdo_career_before_business', 'expressway 051'),
  ('202612170052_parking.sql', 'public.vdo_career_before_business', 'parking 052'),
  ('202612170053_municipal.sql', 'public.vdo_career_before_business', 'municipal 053'),
  ('202612170054_rentals.sql', 'vdo_private.vdo_career', 'rentals 054'),
  ('202612170055_arcade.sql', 'vdo_private.vdo_sync', '''strike'',''eight'',''honey'',''berry'',''mint'''),
  ('202612180056_airport.sql', 'public.vdo_career_before_business', 'airport 056'),
  ('202612180057_construction.sql', 'public.vdo_career_before_business', 'construction 057'),
  ('202612180058_agriculture.sql', 'public.vdo_career_before_business', 'agriculture 058'),
  ('202612180059_regulars.sql', 'public.vdo_career_before_business', 'regulars 059'),
  ('202612180060_carrier.sql', 'vdo_private.vdo_career', 'carrier 060'),
  ('202612180061_auctions.sql', 'public.vdo_career', 'auctions 061'),
  ('202612180062_facebook.sql', 'public.truong_lai_validate_signup', 'facebook'),
  ('202612180063_specialists.sql', 'public.vdo_career_before_business', 'specialist 063'),
  ('202612180064_convoy_company.sql', 'public.vdo_convoy', 'company 064'),
  ('202612180065_fuel.sql', 'public.vdo_career_before_business', 'fuel litres 065'),
  ('202612180066_sports.sql', 'public.vdo_career_before_business', 'sports 066'),
  ('202612190067_showroom.sql', 'public.vdo_career', 'Showroom stop required'),
  ('202612190068_market_delivery.sql', 'vdo_private.car_market', 'showroom delivery 068'),
  ('202612210069_parish_gifts.sql', 'public.vdo_career_before_business', 'Invalid parish gift'),
  ('202612210070_winter_tickets.sql', 'public.vdo_career_before_business', 'Invalid winter ticket'),
  ('202612210071_park_pass.sql', 'public.vdo_career_before_business', 'k=booth.id'),
  ('202612210072_sky_loop.sql', 'public.vdo_career_before_business', 'pass-entrance'),
  ('202612210073_lotus_rides.sql', 'public.vdo_career_before_business', 'unicorn'),
  ('202612210074_aqua_slides.sql', 'public.vdo_career_before_business', 'lagoon'),
  ('202612210075_sen_resort.sql', 'public.vdo_career_before_business', 'Invalid resort order'),
  ('202612210076_island_yachts.sql', 'public.vdo_career_before_business', 'yacht0'),
  ('202612210077_viet_nam_life.sql', 'public.truong_lai_validate_signup', 'Việt Nam Life'),
  ('202612210078_wildlife.sql', 'public.vdo_career_before_business', 'safari'),
  ('202612220079_night_market.sql', 'public.vdo_career_before_business', 'Invalid market order'),
  ('202612220080_city_trips.sql', 'public.vdo_career_before_business', 'Invalid city trip'),
  ('202612220081_hai_minh.sql', 'public.vdo_career_before_business', 'Wrong return'),
  ('202612220082_passengers.sql', 'public.vdo_career_before_business', 'Invalid taxi payment'),
  ('202612220083_coach_routes.sql', 'public.vdo_career_before_business', 'Invalid coach duty'),
  ('202612220084_service_shifts.sql', 'public.vdo_career_before_business', 'Finish service shift first'),
  ('202612220085_retail_kitchen.sql', 'public.vdo_career_before_business', 'Invalid trade step'),
  ('202612220086_tourism_services.sql', 'public.vdo_career_before_business', 'st*(1+v%2)+st/3'),
  ('202612220087_community_supply.sql', 'public.vdo_career_before_business', 'Insufficient produce'),
  ('202612220088_enterprise_paths.sql', 'vdo_private.vdo_career', 'enterprise paths 088'),
  ('202612220089_north_center.sql', 'public.vdo_career_before_business', 'Bắc Thành Center'),
  ('202612220090_ben_ngoc.sql', 'public.vdo_career_before_business', 'Invalid Ben Ngoc order'),
  ('202612220091_mall_retail.sql', 'public.vdo_career_before_business', 'Invalid mall order'),
  ('202612220092_mall_ops.sql', 'public.vdo_career_before_business', 'Invalid mall operation'),
  ('202612220093_skiff.sql', 'public.vdo_career_before_business', 'Invalid skiff ticket'),
  ('202612220094_skipper.sql', 'public.vdo_career_before_business', 'Finish skipper duty first'),
  ('202612220095_river_bus.sql', 'public.vdo_career_before_business', 'Finish river journey first'),
  ('202612220096_deck_duty.sql', 'public.vdo_career_before_business', 'Finish deck duty first'),
  ('202612220097_captain.sql', 'public.vdo_career_before_business', 'Finish captain voyage first'),
  ('202612220098_bay_trip.sql', 'public.vdo_career_before_business', 'Finish bay passage first'),
  ('202612220099_sea_freight.sql', 'public.vdo_career_before_business', 'Finish freight first'),
  ('202612220100_marine.sql', 'public.vdo_career_before_business', 'Invalid marine order'),
  ('202612220101_pilot.sql', 'public.vdo_career_before_business', 'Finish pilot duty first'),
  ('202612220102_air_passenger.sql', 'public.vdo_career_before_business', 'Finish flight first'),
  ('202612220103_air_ops.sql', 'public.vdo_career_before_business', 'Finish airport duty first'),
  ('202612220104_air_weather.sql', 'public.vdo_career_before_business', 'Airport weather hold'),
  ('202612220105_carrier_duty.sql', 'public.vdo_career_before_business', 'Finish carrier duty first'),
  ('202612220106_travel_party.sql', 'public.vdo_travel', 'Tour missing'),
  ('202612220107_trip_schedule.sql', 'public.vdo_career_before_business', 'Invalid coach departure'),
  ('202612220108_avatar_build.sql', 'vdo_private.vdo_sync', '''face'',''top'',''build'''),
  ('202612230109_convoy_seasons.sql', 'public.vdo_convoy', '''rain'',''snow'',''season'''),
  ('202612230110_rail_tickets.sql', 'public.vdo_career_before_business', 'Invalid rail ticket'),
  ('202612230111_rail_journey.sql', 'public.vdo_career_before_business', 'Finish rail journey first'),
  ('202612230112_rail_network.sql', 'public.vdo_career_before_business', 'Invalid rail network'),
  ('202612230113_hospital.sql', 'public.vdo_career_before_business', 'Invalid hospital action'),
  ('202612230114_academy.sql', 'public.vdo_career_before_business', 'Invalid academy action'),
  ('202612230115_household.sql', 'public.vdo_household_step', 'Invalid household action'),
  ('202612230116_property.sql', 'public.vdo_career_before_business', 'Property reserved'),
  ('202612230117_village.sql', 'public.vdo_village_step', 'Invalid village care'),
  ('202612230118_factory.sql', 'public.vdo_factory_step', 'Unavailable rice'),
  ('202612230119_bank.sql', 'public.vdo_career_before_business', 'Already covered'),
  ('202612230120_tour.sql', 'public.vdo_career_before_business', 'Invalid tour action'),
  ('202612230121_world.sql', 'public.vdo_world', 'w82_members'),
  ('202612230122_air_bag_validation.sql', 'public.vdo_career_before_business', '(case right(k,1) when ''1'' then 1 when ''2'' then 2 end)<=bags102'),
  ('202612230123_world_clock.sql', 'public.vdo_world', 'tick=minute82 where singleton is true returning'),
  ('202612230124_factory_refunds.sql', 'public.vdo_factory_step', 'refund_path79'),
  ('202612230125_nam_dinh.sql', 'public.vdo_career_before_business', '(''nam-dinh'',520,400)'),
  ('202612230126_world_position.sql', 'public.vdo_world_position', 'vdo_world_positions'),
  ('202612230127_rest_stations.sql', 'public.vdo_career_before_business', 'intercity pumps 127'),
  ('202612230128_online_driving.sql','public.vdo_convoy','offerWheel')
), routines as materialized (
  select n.nspname || '.' || p.proname as routine, p.prosrc as body
  from pg_catalog.pg_proc p
  join pg_catalog.pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('public', 'vdo_private') and p.prokind = 'f'
)
select e.file, exists (
  select 1 from routines r
  where r.routine = e.routine and strpos(r.body, e.marker) > 0
    and case left(e.file, 12)
      when '202612230123' then
        strpos(r.body, 'supply=supply-units82 where singleton is true returning') > 0
        and exists (select 1 from routines c where c.routine = 'public.w82_control'
          and strpos(c.body, 'set rate=num where singleton is true;') > 0)
      when '202612230128' then
        exists(select from pg_trigger where tgname='guard_checkpoint' and tgrelid=to_regclass('public.vdo_world_positions') and tgenabled='O')
        and exists(select from pg_trigger where tgname='reset_checkpoint_clock' and tgrelid=to_regclass('public.vdo_profiles') and tgenabled='O')
      when '202612230126' then
        to_regclass('public.vdo_world_positions') is not null
        and to_regprocedure('public.vdo_world_position(uuid,text,bigint,jsonb)') is not null
      else true
    end
) as found, e.routine, e.marker
from expected e
order by found, e.file;

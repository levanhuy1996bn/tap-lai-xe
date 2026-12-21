import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {careerRun,parkingHint} from '../src/game/career.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {driveGPS,gpsDriver} from '../src/game/gps-driver.js';
import {advanceDat} from '../src/dat.js';
import {snowStop} from '../src/game/winter.js';

function simulate(run,goal){
  const {car}=run;
  car.datStartedAt=Date.UTC(2026,11,24,2);
  car.trafficQuality='normal';
  const driver=gpsDriver(navigate(roadGraph(run.route),car,goal),goal);
  for(let i=0;i<5100&&!driver.done;i++){
    const input={weather:'snow',progressiveSteering:true};
    driveGPS(driver,run,input,1/30);
    advanceDat(run,input,1/30);
  }
  assert.ok(driver.done&&driver.arrived,car.notice);
  assert.ok(car.handbrake&&Math.abs(car.speed)<.1);
  assert.ok(Math.hypot(car.x-goal.x,car.z-goal.z)<4);
  assert.equal(car.damage,0);
}

test('GPS từ vị trí quay ngược đến sân tuyết có giao thông',()=>{
  simulate(careerRun(legacyProfile()),snowStop);
});
test('Tự lái đến điểm giao đơn bưu kiện, không tự nhận thưởng',()=>{
  const active={kind:'parcel',status:'picked_up',start:0,end:1};
  const run=careerRun({...legacyProfile(),active});
  simulate(run,run.drop);
  assert.equal(active.status,'picked_up');
});
test('Tự lái đón taxi đúng bên và đúng hướng ô đỗ',()=>{
  const run=careerRun({...legacyProfile(),active:{kind:'taxi',status:'accepted',start:0,end:1}});
  simulate(run,run.pickupBay);
  assert.equal(parkingHint(run.car,run.pickupBay),'');
});
test('Nhấn ga, phanh hoặc đánh lái trả điều khiển ngay',()=>{
  for(const key of ['throttle','brake','left','right']){
    const driver={},input={[key]:true};
    driveGPS(driver,{car:{vehicle:{}}},input,1/120);
    assert.equal(driver.done,true);
    assert.deepEqual(input,{[key]:true});
  }
});

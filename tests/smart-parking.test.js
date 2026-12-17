import test from 'node:test';
import assert from 'node:assert/strict';
import {floors,occupied,parkingBay,parkingAction,parkingFee} from '../src/game/smart-parking.js';

test('Hồ Sen · đỗ tiến và lùi cả hai tầng, đi ngang chỉ đổi đèn',()=>{
  for(const floor of floors)for(const bay of floor.bays)for(const sign of [1,-1]){
    const car={x:bay.x,z:bay.z+sign*1.295,yaw:sign===1?0:Math.PI,speed:0};
    assert.equal(parkingBay(car),bay);
    assert.deepEqual(occupied(floor,car),[bay]);
    car.speed=1;
    assert.equal(parkingBay(car),undefined);
    car.speed=0;car.yaw=Math.PI/2;
    assert.equal(parkingBay(car),undefined);
    assert.ok(occupied(floor,car).length);
  }
});
test('Hồ Sen · một vé, tính phút thực, giới hạn phí và bảo toàn dữ liệu đường bộ',()=>{
  const car={x:-298.25,z:340.3,yaw:0,speed:0};
  const start=p=>parkingAction(p,'parking_start','P1-01',car,100);
  const p=start({balance:6000,road:{due:['a']}});
  assert.throws(()=>start(p));
  assert.equal(parkingFee(p.road.parking,60100),1000);
  assert.equal(parkingFee(p.road.parking,60101),1500);
  assert.equal(parkingFee(p.road.parking,9999999),5000);
  const pay=p=>parkingAction(p,'parking_pay','P1-01',car,60101);
  assert.throws(()=>pay({...p,balance:1000}));
  const result=pay(p);
  assert.deepEqual(result,{balance:4500,road:{due:['a']}});
  assert.throws(()=>pay(result));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {closestDealer,atDealer} from '../src/game/dealer.js';
test('Showroom vdo3 trùng điểm dừng trong migration 067, xe đạp và người đi bộ dùng đúng vị trí',()=>{
  const run=careerRun(initialProfile());
  const {car,route}=run;
  const dealer=closestDealer(route,car);
  assert.equal(dealer.id,'vdo3:0:1');
  assert.ok(Math.abs(dealer.stop.x-381.70904856980053)<1e-6);
  assert.ok(Math.abs(dealer.stop.z+6.796112743388835)<1e-6);
  assert.equal(dealer.width+6,14.6);
  assert.ok(!atDealer(run));
  Object.assign(car.onFoot,dealer.stop);
  car.onFoot.bike.speed=1;
  assert.ok(!atDealer(run));
  car.onFoot.bike.speed=0;
  assert.ok(atDealer(run));
  car.onFoot=null;
  assert.ok(!atDealer(run));
  Object.assign(car,dealer.stop,{speed:0});
  assert.ok(atDealer(run));
  car.onFoot={x:0,z:0};
  assert.ok(!atDealer(run));
});

import {toggleOnFoot} from '../src/game/on-foot.js';
import {changeBikeMode} from '../src/game/bicycle.js';
for(const vehicle of ['vf3','coach','dat-road-bike']){
  test('Bàn giao tại đại lý và lên xe '+vehicle,()=>{
    const p=initialProfile();
    p.vehicle=vehicle;
    p.owned.push(vehicle);
    const run=careerRun(p,null,'showroom');
    const {car,route}=run;
    assert.ok(atDealer(run));
    assert.equal(run.homeDestination,route.places.find(s=>s.home==='tile').stop);
    assert.equal(car.speed,0);
    assert.ok(car.onFoot);
    if(car.careerCycle){
      assert.ok(car.onFoot.bike.side);
      assert.ok(changeBikeMode(route,car));
      assert.equal(car.onFoot.bike.side,0);
    }else{
      assert.equal(car.vehicle.id,vehicle);
      assert.ok(toggleOnFoot(run,0));
      assert.equal(car.onFoot,null);
    }
  });
}

import {atCounter,dealerPoint,parkCycle,mountCycle} from '../src/game/dealer.js';
import {clearForPlayer} from '../src/game/on-foot.js';
test('Dựng xe, đi qua cửa showroom và trở lại đúng xe',()=>{
  const run=careerRun(initialProfile());
  const {car,route}=run;
  const point=(x,z)=>dealerPoint(route.showroom,x,z);
  Object.assign(car.onFoot,point(-2.1,4));
  assert.equal(atCounter(run),false);
  car.onFoot.yaw=-route.showroom.angle;
  assert.equal(parkCycle(car,point=>clearForPlayer(route,car,point)),true);
  assert.ok(Math.hypot(car.onFoot.x-car.parkedCycle.x,car.onFoot.z-car.parkedCycle.z)>.5);
  assert.ok(!clearForPlayer(route,car,car.parkedCycle));
  assert.equal(atCounter(run),false);
  for(let i=39;i>=-15;i--){
    const next=point(i>24?-2.9:-2.1,i/10);
    assert.ok(clearForPlayer(route,car,next));
    Object.assign(car.onFoot,next);
  }
  assert.ok(atCounter(run));
  assert.equal(clearForPlayer(route,car,point(-2.45,-2.98)),false);
  assert.equal(clearForPlayer(route,car,point(1,.39)),false);
  assert.equal(mountCycle(car),false);
  Object.assign(car.onFoot,point(-2.1,3.5));
  assert.ok(mountCycle(car));
  assert.ok(car.onFoot.bike);
});

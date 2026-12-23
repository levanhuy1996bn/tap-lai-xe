import {saveTaxi,restoreTaxi} from '../src/game/taxi-resume.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {initialProfile,careerRun} from '../src/game/career.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {parkCycle} from '../src/game/dealer.js';
import {requestTaxi,stepTaxi,cancelTaxi,taxiPlaces} from '../src/game/taxi-pickup.js';

const run=careerRun(initialProfile()),{car,route}=run;
test('Vẫy xe cần xuống xe, tài xế đến và có thể hủy',()=>{
  assert.ok(requestTaxi(run,-1,1,true));
  parkCycle(car);
  assert.equal(requestTaxi(run,-1,1,true),null);
  const t=car.taxiPickup;
  assert.ok(car.onFoot.waveUntil>0);
  assert.ok(t.plan.gap<=14);
  assert.match(t.plate,/^43A-/);
  assert.ok(t.fare>0);
  assert.ok(requestTaxi(run));
  for(let i=0;i<120;i++)stepTaxi(run,.1);
  assert.equal(t.status,'arrived');
  assert.equal(clearForPlayer(route,car,t.pose),false);
  assert.equal(clearForPlayer(route,car,t.plan.curb),true);
  cancelTaxi(car);
  assert.equal(car.taxiPickup,undefined);
});
test('Đặt đón qua điện thoại và hủy trước khi đến',()=>{
  for(let i=0;i<taxiPlaces.length;i++){
    assert.ok(requestTaxi(run,i,i));
    assert.equal(requestTaxi(run,i,i===1?0:1),null);
    assert.ok(car.taxiPickup.plan.gap<(i===4?180:75));
    assert.ok(clearForPlayer(route,car,car.taxiPickup.plan.curb));
    stepTaxi(run,.1);
    cancelTaxi(car);
    stepTaxi(run,.1);
    assert.equal(car.taxiPickup,undefined);
  }
});
test('Taxi không đi xuyên vật cản mới và không đón ngoài đường',()=>{
  const p=car.onFoot;
  car.onFoot={x:-2200,z:1000};
  assert.ok(requestTaxi(run,-1,1,true));
  car.onFoot=p;
  assert.equal(requestTaxi(run),null);
  const t=car.taxiPickup;
  for(let i=0;i<45;i++)stepTaxi(run,.1);
  const pose=t.pose;
  car.datTraffic.push(pose);
  try{
    stepTaxi(run,.1);
    assert.equal(t.status,'blocked');
    assert.equal(t.pose,pose);
    for(let i=0;i<160;i++)stepTaxi(run,.1);
    assert.equal(t.status,'failed');
    assert.equal(t.pose,undefined);
  }finally{car.datTraffic.pop();cancelTaxi(car)}
});

test('Khôi phục xe đang đón đúng tài khoản, phiên bản hồ sơ và đường đi',()=>{
  const records=new Map();
  const storage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)};
  const profile=initialProfile();
  const first=careerRun(profile,null,false,run);
  assert.ok(parkCycle(first.car));
  assert.equal(requestTaxi(first,-1,1,true),null);
  stepTaxi(first,1);
  saveTaxi(storage,'a',first,profile);
  const next=careerRun(profile,null,false,run);
  assert.equal(restoreTaxi(storage,'b',next,profile),false);
  assert.ok(restoreTaxi(storage,'a',next,profile));
  assert.equal(next.car.taxiPickup.code,first.car.taxiPickup.code);
  assert.ok(next.car.parkedCycle.bike);
  for(let i=0;i<140;i++)stepTaxi(next,.1);
  assert.equal(next.car.taxiPickup.status,'arrived');
  assert.equal(restoreTaxi(storage,'a',next,profile),false);
  saveTaxi(storage,'a',first,profile);
  assert.equal(restoreTaxi(storage,'a',next,{...profile,revision:profile.revision+1}),false);
  saveTaxi(storage,'a',first,profile);
  cancelTaxi(first.car);
  saveTaxi(storage,'a',first,profile);
  assert.equal(records.size,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,guestAction} from '../src/game/career.js';
import {cityAction} from '../src/game/city-actions.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {requestTaxi} from '../src/game/taxi-pickup.js';
import {nearStop} from '../src/game/city-trips.js';
import {quays,quayAt,riverAction,syncRiver,advanceRiver,station} from '../src/game/river-bus.js';
import {riverSample} from '../src/game/river-piers.js';

const {route,car:base}=careerRun(initialProfile());
const at=q=>({...base,onFoot:{x:q.x,z:q.z,yaw:0}});
for(const q of quays)test(q.name+' · đi bộ, taxi, ngắm cảnh và nối buýt',()=>{
  const car=at(q);
  assert.ok(clearForPlayer(route,car,car.onFoot));
  assert.equal(cityAction(route,car).site,q);
  assert.equal(requestTaxi({route,car}),null);
  assert.equal(Math.sign(car.taxiPickup.plan.curb.x+325),q.side);
  delete car.taxiPickup;
  let p=initialProfile(),now=1000;
  function act(k){
    p=riverAction(p,k,car,now);
    syncRiver(car,p.driver_life.river);
  }
  act('tour');
  assert.throws(()=>act('land'));
  assert.throws(()=>guestAction(p,'skipper','hire','1',car));
  for(let i=0;i<4;i++){
    for(let j=0;j<160;j++){
      advanceRiver(car,.1);
      assert.ok(riverSample(car.skiff.x,car.skiff.z));
    }
    advanceRiver(car,.01);
    now+=16000;
    if(i===3)assert.throws(()=>act('next'));
    act(i===3?'land':'next');
  }
  assert.equal(quayAt(car.onFoot),q);
  assert.equal(p.balance,12000);
  act('bus');
  advanceRiver(car,24);
  now+=24000;
  act('land');
  assert.equal(nearStop(car.onFoot),1);
  assert.equal(p.balance,10000);
});
for(const i of [0,3])test('S01 · vé nhiều chặng, khôi phục và xuống sớm từ '+i,()=>{
  let car=at(quays[i]);
  const p=initialProfile(),key='to:'+(3-i);
  assert.throws(()=>riverAction(p,'to:'+i,car));
  assert.throws(()=>riverAction({...p,balance:5999},key,car));
  const bought=riverAction(p,key,car,0);
  syncRiver(car,bought.driver_life.river);
  assert.throws(()=>riverAction(bought,'next',car,11000));
  advanceRiver(car,10);
  const next=riverAction(bought,'next',car,10000);
  car=careerRun(JSON.parse(JSON.stringify(next))).car;
  assert.equal(car.skiff.river.index,1);
  advanceRiver(car,10);
  assert.throws(()=>riverAction(next,'land',car,19999));
  const done=riverAction(next,'land',car,20000);
  syncRiver(car,done.driver_life.river);
  assert.equal(quayAt(car.onFoot),station(next.driver_life.river,1));
  assert.equal(done.balance,14000);
  assert.throws(()=>riverAction(done,'land',car));
  assert.equal(riverAction(done,key,car).balance,12000);
});
test('S01 · mọi cặp bến thường, thu một lần và giữ nguyên vị trí khi đi tiếp',()=>{
  for(const a of quays)for(const dest of quays){
    if(a===dest)continue;
    const car=at(a),legs=Math.abs(dest.i-a.i);
    let p=guestAction(initialProfile(),'river','to:'+dest.i,'test',car);
    assert.equal(p.transactions[0].amount,-2000*legs);
    syncRiver(car,p.driver_life.river);
    for(let i=1;i<=legs;i++){
      advanceRiver(car,10);
      const {x,z,yaw}=car.skiff;
      p=riverAction(p,i===legs?'land':'next',car,p.driver_life.river.started+10000);
      syncRiver(car,p.driver_life.river);
      if(i<legs){
        assert.equal(car.skiff.x,x);
        assert.equal(car.skiff.z,z);
        assert.ok(Math.abs(Math.sin(car.skiff.yaw-yaw))<1e-6);
      }
    }
    assert.equal(quayAt(car.onFoot),dest);
    assert.equal(p.balance,20000-legs*2000);
  }
});

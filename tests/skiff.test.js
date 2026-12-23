import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {skiffAction,advanceSkiff,boardSkiff,leaveSkiff,nextSailing} from '../src/game/skiff.js';
import {landings,pierZ,shipLimits} from '../src/game/river-piers.js';
import {riverX,ticketPort} from '../src/game/ferry.js';

const boat=(side=-1,h=11.8)=>({onFoot:{x:riverX+side*32,z:pierZ},datStartedAt:(h-7)*3600000,datClock:0});
const action=(p,k,car,t=4000)=>skiffAction(p,k,'ticket',car,t);
test('Đò ngang · vé một lượt, hoàn đúng bờ, không nhận xe hoặc vé khác',()=>{
  const p=initialProfile(),car=boat();
  assert.equal(ticketPort(car.onFoot),undefined);
  for(const other of [boat(-1,5),boat(-1,21),{...car,onFoot:{x:-376,z:480}},{...car,onFoot:{...car.onFoot,bike:{}}}])
    assert.throws(()=>action(p,'buy',other));
  assert.throws(()=>action({...p,balance:1999},'buy',car));
  assert.throws(()=>action({...p,driver_life:{ticket:{}}},'buy',car));
  const paid=action(p,'buy',car);
  assert.equal(paid.balance,18000);
  assert.throws(()=>action(paid,'buy',car));
  assert.throws(()=>action(paid,'refund',boat(1)));
  const refund=action(paid,'refund',car);
  assert.equal(refund.balance,20000);
  assert.throws(()=>action(refund,'refund',car));
});
for(const site of landings)test(site.label+' · xếp hàng, mặc áo, chọn ghế, đi đúng giờ, lên bờ',()=>{
  const car=boat(site.side);
  const paid=action(initialProfile(),'buy',car,0);
  assert.throws(()=>action(paid,'vest',car,2399));
  assert.throws(()=>action(paid,'board:3',car));
  const vest=action(paid,'vest',car,2400);
  for(const n of ['0','1','2','7','03'])assert.throws(()=>action(vest,'board:'+n,car));
  assert.throws(()=>action(vest,'board:3',{...car,onFoot:{x:site.x,z:site.z}}));
  const sailing=action(vest,'board:6',car);
  boardSkiff(car,sailing.driver_life.skiff);
  assert.equal(car.skiff.wait,nextSailing(site,car).wait);
  assert.equal(car.skiff.phase,'waiting');
  assert.throws(()=>action(sailing,'refund',car));
  assert.throws(()=>action(sailing,'land',car));
  const min=shipLimits(1).min;
  for(let i=0;i<700&&car.skiff.phase!=='arrived';i++){
    advanceSkiff(car,.05);
    assert.ok(car.skiff.z+1.6<min&&car.skiff.z-1.6>486.2);
    leaveSkiff(car);
    if(!car.skiff)break;
  }
  assert.ok(!car.skiff);
  assert.equal(car.onFoot.x,riverX-site.side*32);
  assert.equal(car.onFoot.z,pierZ);
});
test('Tải lại giữa chuyến · giữ ghế và chỉ ghi nhận cập bến một lần',()=>{
  const car=boat();
  const p=action(action(action(initialProfile(),'buy',car,0),'vest',car),'board:5',car);
  const run=careerRun(JSON.parse(JSON.stringify(p)));
  assert.equal(run.car.skiff.seat,5);
  assert.ok(run.car.parkedCycle);
  advanceSkiff(run.car,10);
  const landed=action(p,'land',run.car);
  assert.equal(landed.balance,18000);
  assert.equal(landed.driver_life.skiffTrips,1);
  assert.throws(()=>action(landed,'land',run.car));
  leaveSkiff(run.car);
  assert.equal(run.car.onFoot.x,-293);
});

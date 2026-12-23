import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierAction,periods,helmTarget,course} from '../src/game/carrier-duty.js';
import {guestAction} from '../src/game/career.js';
import {deckLab,stepDeck} from '../src/game/deck-lab.js';

const base={balance:10000,revision:0,driver_life:{arrival:3,visit:{back:1}}};
test('lịch tàu khóa ca chồng nhau và hủy không thưởng',()=>{
  let p=base;
  for(const i of [0,1,2]){
    assert.throws(()=>carrierAction(p,'start:'+((i+1)%3)));
    const duty=guestAction(p,'carrier','start:'+i);
    for(const [action,key] of [['carrier','wait'],['carrier','start:'+i],['pilot','TX246'],['air_ops','start:0'],['bay_trip','book']]){
      assert.throws(()=>guestAction(duty,action,key));
    }
    assert.equal(guestAction(duty,'carrier','abort').balance,base.balance);
    p=carrierAction(p,'wait');
  }
  assert.equal(p.driver_life.carrierSlot,0);
  assert.throws(()=>carrierAction({...base,driver_life:{...base.driver_life,airOps:{}}},'start:0'));
});
test('lưu từng chặng, chặn bước sớm, trả đúng một lần và mở lại giờ khách',()=>{
  let p=base,now=0;
  for(const [i,role] of periods.entries()){
    p=carrierAction(p,'start:'+i,now);
    for(const [j,key] of role.steps.entries()){
      now+=role.seconds[j]*1000;
      assert.throws(()=>carrierAction(p,key,now-1));
      assert.throws(()=>carrierAction(p,'wrong',now));
      p=carrierAction(JSON.parse(JSON.stringify(p)),key,now);
      assert.throws(()=>carrierAction(p,key,now+60000));
    }
    assert.equal(p.driver_life.carrierReceipt.paid,role.pay);
    assert.equal(p.driver_life.carrierDuty,undefined);
  }
  assert.equal(p.balance,315000);
  assert.equal(p.driver_life.carrierSlot,0);
});
test('lái bằng ga và bánh lái qua từng vòng, phải dừng để neo',()=>{
  for(const [i,[x,z]] of course.slice(0,3).entries()){
    const s={...deckLab(),helm:true,x,z,speed:0,throttle:8,turn:0,rudder:0};
    let entered=false;
    for(let n=0;n<600;n++){
      const h=helmTarget(s,i);
      if(i===2&&h.distance<30)s.throttle=0;
      if(i===2&&h.distance<24&&s.speed>=.5)assert.equal(h.ready,false);
      if(h.ready){entered=true;break}
      s.rudder=Math.abs(h.angle)<1?0:Math.sign(h.angle);
      stepDeck(s,0,0,.1);
    }
    assert.ok(entered,'chặng '+i);
  }
});

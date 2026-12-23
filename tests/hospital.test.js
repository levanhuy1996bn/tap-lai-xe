import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {guestAction} from '../src/game/career.js';
import {health,hospitalAction} from '../src/game/hospital.js';

function session(initial=legacyProfile()){
  let p=initial;
  return {
    get profile(){return p},
    act(key,time=0){p=hospitalAction(structuredClone(p),key,'ticket-'+p.revision,time);return p.driver_life.hospital}
  };
}
test('74.2 · Nghỉ trong nhiệm vụ, tiếp tục cùng mã chuyến',()=>{
  const active={kind:'taxi',since:1000,id:'x'};
  const s=session({...legacyProfile(),active});
  assert.equal(health(s.profile,601000).fatigue,100);
  s.act('rest',601000);
  assert.equal(health(s.profile,603000).rest,6);
  assert.equal(health(s.profile,609000).fatigue,0);
  assert.deepEqual(s.profile.active,active);
});
test('74.4 · Giữ mã khi dời giờ, rời hàng và hết lượt',()=>{
  const s=session(),v=s.act('book').visit;
  assert.equal(s.act('move').visit.id,v.id);
  assert.throws(()=>s.act('queue',39999));
  assert.equal(s.act('queue',40000).visit.number,1);
  assert.throws(()=>s.act('exam',106000));
  assert.equal(s.act('queue',106000).visit.number,2);
  assert.ok(!s.act('leave').visit);assert.throws(()=>s.act('exam',114000));
});
test('74.5 · Hợp đồng cứu thương Phase 47 bàn giao nguyên mã cho Hòa An',()=>{
  let p={...legacyProfile(),xp:500};
  const goal={x:5,z:5},car={...goal,speed:0,damage:0,energy:100};
  for(const action of ['accept','pickup','deliver'])p=guestAction(p,action,'ambulance','ha-trip',car,goal);
  assert.equal(p.driver_life.hospital.incoming,'ha-trip');
  const s=session(p);assert.equal(s.act('desk').shift.id,'ha-trip');
  s.act('verify');assert.throws(()=>s.act('route0'));s.act('route1');
  assert.equal(s.act('handover',9000).last.pay,2500);
});
test('74.6 · Chờ hết giường, đổi ca giải phóng giường và không trả lương lặp',()=>{
  const s=session();s.act('nurse');s.act('receive');assert.throws(()=>s.act('bed1',17999));
  s.act('bed1',18000);s.act('pause',19000);assert.throws(()=>s.act('release',30000));
  assert.equal(s.act('resume',31000).shift.bed,1);
  const h=s.act('handover',32000);
  assert.equal(h.last.pay,0);assert.ok(!h.shift);assert.throws(()=>s.act('handover',33000));
});
test('74.7–8 · Đúng kịch bản, thời gian chăm sóc và phiếu nhận',()=>{
  const s=session();s.act('doctor');s.act('read');assert.throws(()=>s.act('care1'));
  s.act('care0');assert.throws(()=>s.act('finish',5999));s.act('finish',6000);
  assert.equal(s.act('handover',8000).last.pay,2500);
  const w=s.act('pharm',9000).shift;
  assert.throws(()=>s.act('prepare',9000));s.act('stock',9000);s.act('prepare',9000);
  assert.throws(()=>s.act('match-wrong',9000));s.act('match-'+w.id.slice(0,8).toUpperCase(),9000);
  assert.equal(s.act('return',9000).shift.stock,0);
  assert.equal(s.act('handover',18000).last.pay,2500);
});
test('74.9–10 · Khôi phục sau mất kết nối, trả giường và thanh toán đúng một lần',()=>{
  let s=session();const v=s.act('call').visit;
  assert.throws(()=>s.act('locate',2000));s.act('locate',3000);s.act('admit',8000);
  assert.throws(()=>s.act('bed2',20000));s.act('bed1',20000);
  s=session(JSON.parse(JSON.stringify(s.profile)));
  assert.ok(!s.act('release',26000).visit.bed);s.act('pack',27000);
  assert.throws(()=>session({...s.profile,balance:10}).act('pay',28000));
  const bill=s.act('pay',28000).history[0];
  assert.equal(bill.code,'HA-'+v.id);assert.equal(bill.total,3000);assert.throws(()=>s.act('pay',29000));
  assert.equal(s.act('follow',30000).visit.follow,true);
});

import {careerRun} from '../src/game/career.js';
import {parkPoint} from '../src/game/parks.js';
import {cityAction} from '../src/game/city-actions.js';
test('74.3 · Lối A, lối B và quầy cũ tách riêng tại Hòa An',()=>{
  const {route,car}=careerRun(legacyProfile());
  const lot=route.cityLots.find(l=>l.type==='hospital');
  for(const [x,zone] of [[-3.3,'guest'],[3.3,'emergency'],[0,undefined]]){
    car.onFoot=parkPoint(lot,x,4);
    const action=cityAction(route,car);
    assert.equal(action.kind,'hospital');assert.equal(action.zone,zone);
  }
});

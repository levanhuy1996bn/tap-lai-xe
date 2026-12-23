import test from 'node:test';
import assert from 'node:assert/strict';
import {marketStalls,marketOpen,hasKeepsake} from '../src/game/night-market.js';
import {resortTarget,visitResort,payResort,orderAt,stepResort} from '../src/game/resort.js';
import {parkHours,rideParked} from '../src/game/park-hours.js';
import {counters} from '../src/game/winter-guests.js';
import {worldStation,ticketAction,ticketLabel,stepAdmission} from '../src/game/winter-tickets.js';

const at=h=>({datStartedAt:Date.UTC(2026,5,21,h-7),datClock:0});
test('Chợ mở qua nửa đêm, không bán hàng sau 5h dù đã mở menu',async()=>{
  for(const h of [18,23,0,4])assert.ok(marketOpen(at(h)));
  for(const h of [5,12,17])assert.ok(!marketOpen(at(h)));
  const car={...at(23),onFoot:{x:-502,z:619.5}};
  visitResort(car);
  Object.assign(car,at(5));
  await orderAt(car,{act:()=>assert.fail()},'corn');
  assert.match(car.onFoot.order.error,/đóng/);
  assert.ok(!resortTarget(car).site);
});
for(const site of marketStalls)test(site.name+' · mua đúng quầy, giữ hồ sơ, không trừ hai lần',async()=>{
  const car={...at(21),onFoot:{x:site.x,z:site.z}};
  const phone={profile:{balance:250000,revision:0,driver_life:{meal:3}},act(action,id){
    assert.equal(action,'resort');
    return phone.profile=payResort(phone.profile,id,car);
  }};
  for(const [id,,price] of site.items){
    const balance=phone.profile.balance;
    visitResort(car);
    await Promise.all([orderAt(car,phone,id),orderAt(car,phone,id)]);
    assert.equal(phone.profile.balance,balance-price);
    assert.equal(phone.profile.driver_life.meal,3);
    car.datClock+=4;
    stepResort(car,{});
    assert.ok(!car.onFoot.order);
    if(site.gift){
      assert.ok(hasKeepsake(phone.profile,id));
      visitResort(car);
      await orderAt(car,phone,id);
      assert.match(car.onFoot.order.error,/đã có/);
      assert.equal(phone.profile.balance,balance-price);
      visitResort(car);
    }else assert.equal(car.sprintReserve,100);
  }
});
test('24 trò có một ca bảo trì mỗi ngày, không chặn vé cổng, cáp treo và vườn thú',()=>{
  const counts=[0,0,0,0];
  for(const r of counters){
    const hours=Array.from({length:24},(_,h)=>parkHours(r.id,at(h)));
    const skip=['entrance','safari','cable'].includes(r.id);
    assert.equal(hours.filter(a=>a.reason).length,skip?0:1);
    if(!skip)counts[hours.findIndex(a=>a.reason)]++;
  }
  assert.deepEqual(counts,[6,6,6,6]);
});
for(const [weather,id] of [['snow','lagoon'],['rain','coaster'],['fog','balloon']]){
  test(weather+' · dừng trước thanh toán, bảo toàn lượt đã trả',()=>{
    const r=counters.find(r=>r.id===id);
    const car={...at(12),onFoot:worldStation(r,-5,-8.5),drivingWeather:weather};
    const phone={profile:{balance:100000},act:()=>assert.fail()};
    assert.match(ticketLabel(car.onFoot,true,car),/Tạm dừng/);
    ticketAction(car,phone);
    assert.ok(!car.onFoot.admission);
    car.drivingWeather='clear';
    ticketAction(car,phone);
    assert.equal(car.onFoot.admission.stage,'line');
    car.drivingWeather=weather;
    stepAdmission(car,.1);
    assert.ok(!car.onFoot.admission);
    assert.ok(rideParked(id,car));
    car.onFoot.admission={id,stage:'counter'};
    ticketAction(car,phone);
    assert.ok(!car.onFoot.admission);
    car.onFoot.admission={id,stage:'exchange',at:0};
    stepAdmission(car,.1);
    assert.equal(car.onFoot.admission.stage,'exchange');
    assert.ok(!rideParked(id,car));
  });
}

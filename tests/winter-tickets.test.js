import test from 'node:test';
import assert from 'node:assert/strict';
import {stations,entrance} from '../src/game/winter-guests.js';
import {ticketAction,worldStation,stepAdmission,buyTicket,fare,cableFare} from '../src/game/winter-tickets.js';
import {toggleRide} from '../src/game/winter.js';

function start(r,balance=r.id==='cable'?cableFare:fare){
  const p=r===entrance?worldStation(r,-5,-8.5):worldStation(r,0,0),car={onFoot:p,datClock:7};
  const phone={profile:{balance,revision:0},act(action,key){
    assert.equal(action,'winter_ticket');
    return phone.profile=buyTicket(phone.profile,key,p);
  }};
  function advance(stage){
    for(let i=0;i<2400&&p.admission&&p.admission.stage!==stage;i++){
      car.datClock+=1/30;
      stepAdmission(car,1/30);
    }
    assert.equal(p.admission?.stage,stage);
  }
  ticketAction(car,phone);
  return {p,car,phone,advance};
}
for(const r of stations)test(r.name+' · xếp hàng, trả tiền một lần, soát vé, lên một lượt',async()=>{
  const {p,car,phone,advance}=start(r);
  assert.equal(toggleRide(car),false);
  assert.throws(()=>buyTicket(phone.profile,r.id,p));
  advance('counter');
  assert.equal(phone.profile.balance,r.id==='cable'?cableFare:fare);
  ticketAction(car,phone);
  ticketAction(car,phone);
  await Promise.resolve();
  assert.equal(phone.profile.revision,1);
  assert.equal(phone.profile.balance,0);
  advance('exchange');
  advance('scan');
  assert.equal(toggleRide(car),false);
  advance('enter');
  advance(undefined);
  assert.equal(p.ride.id,r.id);
  assert.equal(toggleRide(car),true);
  assert.equal(toggleRide(car),false);
});
test('Hủy xếp hàng hoặc thiếu tiền không tạo vé',()=>{
  for(const leave of [true,false]){
    const {car,p,phone,advance}=start(stations[0],fare-1);
    if(!leave)advance('counter');
    ticketAction(car,phone);
    assert.ok(!p.admission&&!p.ride);
    assert.equal(phone.profile.revision,0);
  }
});

test('Vé trọn gói chỉ thanh toán một lần, vẫn soát vé từng trò và hết hạn khi ra ngoài',async()=>{
  const {checkParkVisit,passFare}=await import('../src/game/winter-tickets.js');
  const {car,p,phone,advance}=start(stations[0],passFare);
  advance('counter');
  ticketAction(car,phone,true);
  await Promise.resolve();
  assert.ok(car.parkPass);
  assert.equal(phone.profile.balance,0);
  for(const r of stations.filter(r=>r.id!=='cable')){
    if(r!==stations[0]){
      Object.assign(p,worldStation(r,0,0));
      checkParkVisit(car);
      ticketAction(car,phone);
    }
    advance('scan');
    advance(undefined);
    assert.equal(p.ride.id,r.id);
    toggleRide(car);
  }
  assert.equal(phone.profile.revision,1);
  p.x+=200;
  checkParkVisit(car);
  assert.ok(!car.parkPass);
});
test('Mua trọn gói tại cổng rồi thanh toán riêng cáp treo',async()=>{
  const {car,p,phone,advance}=start(entrance,300000+cableFare);
  advance('counter');
  ticketAction(car,phone);
  await Promise.resolve();
  advance(undefined);
  assert.ok(car.parkPass&&!p.ride);
  assert.equal(phone.profile.balance,cableFare);
  const r=stations.find(r=>r.id==='cable');
  Object.assign(p,worldStation(r,0,0));
  ticketAction(car,phone);
  advance('counter');
  ticketAction(car,phone,true);
  await Promise.resolve();
  advance(undefined);
  assert.equal(phone.profile.balance,0);
  assert.equal(p.ride.id,'cable');
  assert.ok(car.parkPass);
});

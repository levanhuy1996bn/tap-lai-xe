import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,guestAction} from '../src/game/career.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {parkCycle} from '../src/game/dealer.js';
import {cancelTaxi,requestTaxi,stepTaxi,boardTaxi,alightTaxi,directTaxi,taxiPlaces,requestStop} from '../src/game/taxi-pickup.js';
import {billKey} from '../src/game/taxi-bill.js';
import {coachStage,nextCoach,coachSeat} from '../src/game/coach.js';
import {tripAction,parkingKey,stops} from '../src/game/city-trips.js';

for(const kind of ['taxi','bike'])test('Đón và trả khách, hóa đơn và đánh giá · '+kind,()=>{
  const p=initialProfile(),run=careerRun(p),{route,car}=run;
  parkCycle(car,q=>clearForPlayer(route,car,q));
  const advance=n=>{for(let i=0;i<n;i++)stepTaxi(run,.05)};
  assert.equal(requestTaxi(run,-1,1,false,kind),null);
  advance(240);
  assert.ok(boardTaxi(run,0));
  assert.equal(boardTaxi(run,p.balance),'');
  const t=car.taxiPickup;
  advance(16);
  assert.equal(t.door,kind==='bike'?0:1);
  advance(37);
  assert.equal(car.onFoot.ride.inside,true);
  if(kind==='taxi'){
    assert.equal(directTaxi(run,taxiPlaces[2],p.balance),'');
    requestStop(run);
    assert.ok(t.early);
  }
  advance(1700);
  assert.equal(t.status,'stopped');
  assert.throws(()=>guestAction(p,'taxi_pay',billKey(t),'x',car));
  alightTaxi(run);advance(18);
  assert.equal(t.status,'payment');
  assert.equal(car.onFoot.ride,undefined);
  assert.ok((car.onFoot.z-t.pose.z)*Math.sin(t.pose.yaw)-(car.onFoot.x-t.pose.x)*Math.cos(t.pose.yaw)>1.4);
  const paid=guestAction(p,'taxi_pay',billKey(t),'one',car);
  assert.equal(paid.balance,p.balance-t.fare);
  assert.throws(()=>guestAction(paid,'taxi_pay',billKey(t),'two',car));
  const rated=guestAction(paid,'taxi_rate','one:5','three',car);
  assert.equal(rated.driver_life.taxi.stars,5);
  assert.throws(()=>guestAction(rated,'taxi_rate','one:1','four',car));
});

test('Bến xe · lịch chạy, giường, hành lý và nghỉ giữa chặng',()=>{
  const car={onFoot:stops[0],careerCycle:true};
  assert.throws(()=>tripAction(initialProfile(),'trip_book','0:1:6:0','bad',car));
  const booked=tripAction(initialProfile(),'trip_book','0:3:6:2','one',car);
  const {ticket}=tripAction(booked,'trip_board',parkingKey(car),'two',car,16500).driver_life;
  assert.equal(ticket.departs,nextCoach(16500));
  assert.equal(ticket.bags,2);
  assert.match(coachSeat(ticket.seat),/tầng trên/);
  assert.deepEqual([17,21,29,35,44].map(t=>coachStage(ticket,t*1000)),['platform','sleeper','rest','sleeper','arrival']);
});

test('Khứ hồi khu nhà trọ ↔ Hồ Sen Plaza, giữ xe đạp và trừ đúng hai cuốc',()=>{
  let p={...initialProfile(),balance:100000};
  const run=careerRun(p),{route,car}=run;
  parkCycle(car,q=>clearForPlayer(route,car,q));
  const bike=car.parkedCycle;
  let total=0;
  for(const dest of [3,0]){
    assert.equal(requestTaxi(run,-1,dest),null);
    for(let i=0;i<120;i++)stepTaxi(run,.1);
    assert.equal(boardTaxi(run,p.balance),'');
    for(let i=0;i<3200;i++)stepTaxi(run,.1);
    const t=car.taxiPickup;
    assert.equal(t.status,'stopped');
    alightTaxi(run);
    for(let i=0;i<10;i++)stepTaxi(run,.1);
    assert.equal(t.status,'payment');
    assert.ok(Math.hypot(car.onFoot.x-t.to.x,car.onFoot.z-t.to.z)<8);
    total+=t.fare;
    p=guestAction(p,'taxi_pay',billKey(t),'ride'+dest,car);
    cancelTaxi(car);
  }
  assert.equal(car.parkedCycle,bike);
  assert.equal(p.balance,100000-total);
});

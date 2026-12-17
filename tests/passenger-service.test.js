import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction,initialProfile,taxiRequest,handoffBay,careerRun,readGuest} from '../src/game/career.js';
import {boardingHint,passengerReview} from '../src/game/passenger-service.js';
import {rectangleFootprint,worldPoint} from '../src/driving.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';

const driver={...initialProfile(),owned:['xforce'],vehicle:'xforce',xp:900,station:1};
const stop={x:0,z:0,angle:0,side:1,width:6,speed:0,damage:0,energy:98};

test('scheduled pickup persists, keeps the selected route and rejects early pickup without charging',()=>{
  for(const delay of [60,180])for(let index=0;index<7;index++){
    const now=Date.now();
    const order=guestAction(driver,'accept','taxi:'+index+':'+delay,'ride');
    const saved=readGuest({getItem:()=>JSON.stringify(order)});
    assert.equal(saved.active.end,taxiRequest(driver,index).end);
    assert.ok(saved.active.pickupAt>=now+1000*delay);
    assert.throws(()=>guestAction(saved,'pickup',null,'ride',stop,stop),/Passenger not ready/);
    assert.equal(saved.balance,driver.balance);
    assert.equal(guestAction(saved,'cancel',null,'ride').active,null);
  }
  for(const bad of ['taxi:0:1','taxi:7:180','taxi:0:-60'])assert.throws(()=>guestAction(driver,'accept',bad,'ride'));
});

test('right-side boarding requires a stopped car, clear door and arrival time',()=>{
  const bay=handoffBay(stop);
  const car={...bay,vehicle:DEFAULT_VEHICLE};
  assert.match(boardingHint(car,bay,5001,1000),/5 giây/);
  assert.equal(boardingHint(car,bay,5001,5001),'');
  assert.match(boardingHint({...car,yaw:bay.yaw+Math.PI},bay),/Ngược chiều/);
  assert.match(boardingHint({...car,speed:.3},bay),/Dừng/);
  const pos=worldPoint(car,2,-.6);
  car.blockCars=[{footprint:rectangleFootprint(pos.x,pos.z,0,1,1)}];
  assert.match(boardingHint(car,bay),/Chờ xe/);
});

test('taxi starts by the right curb without shifting the station used for payment',()=>{
  const order=guestAction(driver,'accept','taxi','ride');
  const {car,pickup,pickupBay}=careerRun(order);
  assert.equal(pickupBay.stop,pickup);
  assert.equal(boardingHint(car,pickupBay),'');
  assert.ok(Math.hypot(car.x-pickup.x,car.z-pickup.z)<10);
});

test('passenger receipt explains existing scores and five-star tip',()=>{
  const order=guestAction(driver,'accept','taxi:0:60','ride');
  order.active.pickupAt=Date.now()-1;
  const loaded=guestAction(order,'pickup',null,'ride',stop,stop);
  const good=guestAction(loaded,'deliver',null,'ride',stop,stop).history[0];
  assert.equal(good.stars,5);
  assert.equal(good.bonuses.tip,15000);
  assert.deepEqual(good.review,{safe:true,timely:true,precise:true});
  loaded.active.since=0;
  const bad=guestAction(loaded,'deliver',null,'ride',{...stop,x:6,damage:10},stop).history[0];
  assert.equal(bad.stars,1);
  assert.match(passengerReview(bad.review),/Lệch.*Trễ.*hỏng thêm/);
  assert.equal(bad.bonuses.tip,undefined);
});

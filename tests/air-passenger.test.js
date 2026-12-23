import test from 'node:test';
import assert from 'node:assert/strict';
import {passengerAction,passCode,airTags,durations} from '../src/game/air-passenger.js';
import {parkingKey,restorePassenger,tripAction} from '../src/game/city-trips.js';
import {guestAction} from '../src/game/career.js';

const base={revision:0,balance:20000,vehicle:'vf3'};
const car={x:392,z:-112,yaw:0,speed:0,onFoot:{x:394,z:-113}};
const taxi='taxi:'+parkingKey(car);
test('Flight cancellation refunds once and preserves previous parking',()=>{
  for(const parking of [undefined,{pose:'none',origin:2,vehicle:'vf3'}]){
    const p=guestAction({...base,driver_life:{parking}},'air_trip',taxi,'abcdef',car);
    assert.equal(p.balance,4000);
    assert.throws(()=>guestAction(p,'trip_book','0:3:1:0','coach',car));
    const next=guestAction(p,'air_trip','cancel','cancel',car);
    assert.equal(next.balance,base.balance);
    assert.deepEqual(next.driver_life.parking,parking);
    assert.throws(()=>guestAction(next,'air_trip','cancel','again',car));
  }
});
test('Invalid pickup, inadequate balance, overlapping trip and unclaimed locker',()=>{
  for(const p of [{balance:15999},{active:{}},{driver_life:{ticket:{}}},{driver_life:{work:{shift:{}}}}])
    assert.throws(()=>passengerAction({...base,...p},taxi,'id',car));
  for(const onFoot of [{x:0,z:0},{...car.onFoot,bike:{}}])assert.throws(()=>passengerAction(base,taxi,'id',{...car,onFoot}));
  assert.throws(()=>passengerAction({...base,driver_life:{arrival:3,parking:{},visit:{locker:true}}},taxi,'id',{...car,onFoot:{x:0,z:0}}));
});
test('Round trip, timed segments, hotel drop, baggage identity, return and collection',()=>{
  let p=base,now=1000;
  const vehicle=structuredClone(car);
  const send=key=>p=passengerAction(structuredClone(p),key,'abcdef-'+now,vehicle,now);
  const exit=()=>{
    assert.throws(()=>send('exit'));
    now+=durations[p.driver_life.airTrip.stage];
    send('exit');
  };
  for(const back of [false,true]){
    if(back)vehicle.onFoot={x:0,z:0};
    send(taxi);
    exit();
    assert.throws(()=>send('5X'));
    send('2D');
    assert.throws(()=>send('bags:3'));
    send(back?'bags:0':'bags:2');
    const t=p.driver_life.airTrip;
    assert.throws(()=>send('wrong'));
    send(passCode(t));
    assert.throws(()=>send(back?'A1':'H1'));
    send(back?'H1':'A1');
    send('bus');
    assert.throws(()=>send('cancel'));
    exit();
    send('fly');
    if(back)send('skip');else exit();
    exit();
    for(const tag of airTags(t).reverse()){
      assert.throws(()=>send('ride'));
      send(tag);
      assert.throws(()=>send(tag));
    }
    send('ride');
    exit();
    assert.equal(p.driver_life.airReceipt.id,t.id);
    assert.equal(p.driver_life.arrival,back?0:3);
    assert.equal(p.driver_life.parking.pose,parkingKey(car));
    if(!back){
      restorePassenger({car:vehicle},p,false);
      assert.equal(vehicle.onFoot.x,-16);
      p=tripAction(p,'trip_coast','room','hotel',vehicle);
    }
  }
  vehicle.onFoot={x:392,z:-112};
  p=tripAction(p,'trip_collect','return','collect',vehicle);
  assert.equal(p.driver_life.parking,undefined);
  assert.equal(p.balance,0);
});

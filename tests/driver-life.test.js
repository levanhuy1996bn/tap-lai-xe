import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {guestAction,mealXP,rushFare,offer,taxiRequest} from '../src/game/career.js';
import {effectSeconds} from '../src/game/supplies.js';
import {fleetCareCost} from '../src/game/business.js';

const goal={x:0,z:0,speed:0,damage:0};
function deliver(p){
  const id='trip'+p.revision;
  p=guestAction(p,'accept','parcel',id);
  p=guestAction(p,'pickup',null,id,goal,goal);
  return guestAction(p,'deliver',null,id,goal,goal);
}
test('optional meal adds only rounded base XP, never changes normal trip rewards',()=>{
  const base={...legacyProfile(),supplies:{pho:1}};
  const meal=guestAction(base,'consume','pho','meal');
  const plain=deliver(base),boost=deliver(meal);
  assert.equal(plain.xp,65);
  assert.equal(boost.xp,68);
  assert.equal(plain.balance,boost.balance);
  assert.deepEqual(plain.challenges,boost.challenges);
  assert.equal(mealXP(meal,50,meal.driver_life.meal),0);
  assert.equal(effectSeconds({coffeeUntil:301000},'coffee',1000),300);
});
test('only completed trips advance the five-trip contract and pay once',()=>{
  let p=guestAction(legacyProfile(),'contract','five','sign');
  assert.throws(()=>guestAction(p,'contract','five','again'));
  const ride=guestAction(p,'accept','parcel','cancel');
  p=guestAction(ride,'cancel',null,'cancel');
  for(let n=1;n<=6;n++){
    p=deliver(p);
    assert.equal(p.driver_life.contract,n<5?n:undefined);
    assert.equal(p.history[0].bonuses.contract,n===5?100000:undefined);
  }
});
test('taxi peak fares use Vietnam time and coach serves a closed eight-stop circuit',()=>{
  for(const h of [5,6,8,9,15,16,18,19])assert.equal(rushFare((h-7)*3600000),[6,8,16,18].includes(h)?20000:0);
  for(let start=0;start<8;start++){
    const p={...legacyProfile(),xp:123,station:start};
    assert.equal(taxiRequest(p).end,offer(p,'taxi').end);
    const drops=Array.from({length:7},(_,i)=>taxiRequest(p,i).end);
    assert.ok(!drops.includes(start));
    assert.equal(new Set(drops).size,7);
  }
  const seen=new Set();
  let station=0;
  for(let i=0;i<8;i++){
    seen.add(station);
    station=offer({...legacyProfile(),station,xp:i*100},'intercity').end;
  }
  assert.equal(station,0);
  assert.equal(seen.size,8);
});
test('only idle spare vehicles can be serviced and their upgrades are retained',()=>{
  const p={...legacyProfile(),owned:['xforce','vf3'],business:{transport:{}},garage:{vf3:{energy:50,damage:10,engine:2}}};
  const next=guestAction(p,'fleetcare','vf3','care');
  assert.equal(next.balance,p.balance-11000);
  assert.deepEqual(next.garage.vf3,{energy:100,damage:0,engine:2});
  assert.equal(fleetCareCost(next,'vf3'),0);
  p.business.transport.shift={vehicle:'vf3'};
  assert.throws(()=>guestAction(p,'fleetcare','vf3','again'));
});

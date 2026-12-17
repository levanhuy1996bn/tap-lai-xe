import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction,taxiDemand,offer,pairedOffers} from '../src/game/career.js';
import {businessAction} from '../src/game/business.js';
const profile={...initialProfile(),vehicle:'xforce',owned:['xforce','truck-c1','coach','vf3'],xp:4000,balance:20000000};
const stop={x:0,z:0,damage:0,speed:0};
const act=(p,action,key)=>guestAction(p,action,key,p.active?.id??'first',stop,stop);

test('Vietnam local taxi demand and locked fares',()=>{
  for(const hour of [0,5,6,17,18,23]){
    const day=hour>=6&&hour<18;
    assert.equal(taxiDemand(3,(hour-7)*3600000),day?35000:0);
    assert.equal(taxiDemand(7,(hour-7)*3600000),day?0:45000);
  }
  const p=act(profile,'accept','taxi');
  assert.equal(offer(p,'taxi').surcharge,p.active.demand+p.active.rush);
  const old={...p,active:{kind:'taxi',start:1,end:2}};
  assert.equal(offer(old,'taxi').surcharge,0);
});

test('three linked deliveries preserve the next leg and cannot replay old stops',()=>{
  const key='food,parcel,express';
  const legs=pairedOffers(profile,key);
  assert.equal(legs.length,3);
  assert.equal(new Set(legs.map(l=>l.end)).size,3);
  let p=act(act(profile,'accept',key),'pickup');
  for(const [i,leg] of legs.entries()){
    const {id,start,end}=p.active;
    assert.deepEqual([p.active.leg,start,end],[i+1,leg.start,leg.end]);
    p=act(p,'deliver');
    assert.throws(()=>guestAction(p,'deliver',null,id,stop,stop));
  }
  assert.equal(p.active,null);
  assert.equal(p.history.length,3);
});

test('bus seats and quality bonus are independent of damage-free base fare',()=>{
  const p={...profile,vehicle:'truck-c1'};
  const trip=offer(p,'bus');
  assert.equal(trip.tickets.groups.reduce((a,b)=>a+b)*trip.tickets.fare+trip.distancePay,trip.reward);
  const loaded=act(act(p,'accept','container'),'pickup');
  const paid=guestAction(loaded,'deliver',null,loaded.active.id,{...stop,damage:1},stop);
  assert.equal(paid.history[0].bonuses.quality,undefined);
  assert.equal(offer(paid,'container').end,2);
});

test('airport and port shifts reserve distinct vehicles, settle once and exclude coaches from port',()=>{
  let p={...profile,business:{transport:{}}};
  const run=(action,key,t=0)=>p=businessAction(p,action,key,t);
  run('recruit','lan');run('recruit','son');
  assert.throws(()=>run('haul','son:coach:port'));
  run('haul','son:truck-c1:port');
  run('haul','lan:vf3:airport');
  const shift=p.business.fleet_lan.shift,key='lan:'+shift.id;
  assert.equal(shift.net,265000);
  assert.throws(()=>run('payout',key,shift.due-1));
  run('payout',key,shift.due);
  assert.throws(()=>run('payout',key,shift.due));
});

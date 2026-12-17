import test from 'node:test';
import assert from 'node:assert/strict';
import {newResident,stepResident,callLift,atLift} from '../src/game/indoor-walk.js';
import {lakeSites} from '../src/game/lake-life.js';
import {cityAction} from '../src/game/city-actions.js';
import {setWorldHour} from '../src/dat-clock.js';

const furniture=Object.freeze({bed:11,desk:10,sofa:9,plant:8,rug:3});
function walk(p,x,z,ticks,multi=true){
  for(let i=0;i<ticks;i++){
    const y=p.y;
    stepResident(p,x,z,.05,furniture,multi);
    assert.ok(Math.abs(y-p.y)<.12);
  }
}
test('walk both directions on stairs with a furnished front row and no lateral escape',()=>{
  const p=newResident();
  walk(p,1,0,46);
  walk(p,0,-1,33);
  assert.ok(p.stairs&&p.y>1&&p.y<2);
  walk(p,-1,0,20);
  assert.ok(p.x>=4);
  walk(p,0,-1,35);
  assert.equal(p.floor,1);
  walk(p,-1,0,14);
  assert.ok(p.x<3.5);
  walk(p,1,0,14);
  walk(p,0,1,65);
  assert.equal(p.floor,0);
  assert.equal(p.y,0);
  walk(p,-1,0,46);
  assert.ok(p.x<1);
});
test('lift requires the platform and keeps the passenger inside during transit',()=>{
  const p=newResident();
  assert.equal(callLift(p),false);
  walk(p,1,0,80,false);
  assert.equal(atLift(p),false);
  walk(p,1,0,40);
  for(const dest of [1,0]){
    assert.ok(callLift(p));
    assert.equal(callLift(p),false);
    walk(p,-1,0,40);
    assert.ok(atLift(p));
    assert.equal(p.floor,dest);
    assert.equal(p.y,dest*3);
  }
});
test('Hồ Sen entrances match opening hours and require walking without a parcel',()=>{
  const route={district:true},car={datClock:0,datStartedAt:Date.now(),x:0,z:0,speed:0};
  for(const site of lakeSites.filter(s=>s.label)){
    car.onFoot={x:site.x,z:260};
    setWorldHour(car,21);
    assert.equal(cityAction(route,car).site,site);
    assert.equal(cityAction(route,car).open,true);
    setWorldHour(car,3);
    assert.equal(cityAction(route,car).open,false);
    car.onFoot.carrying=true;
    assert.equal(cityAction(route,car),undefined);
  }
});

import {roomsFor,stepHeight,fixedRooms} from '../src/game/indoor-walk.js';
test('outdoor areas follow the house design, pool edge blocks walking and each step has a tread',()=>{
  assert.deepEqual(roomsFor('room'),['living']);
  assert.ok(roomsFor('creek','apartment').includes('balcony'));
  assert.ok(roomsFor('grove','modern').includes('garden'));
  assert.ok(roomsFor('garden').includes('pool'));
  const p=newResident();
  for(let i=0;i<50;i++)stepResident(p,0,-1,.05,fixedRooms.pool,false);
  assert.ok(p.z>=2.35&&p.z<2.5);
  for(let i=0;i<15;i++){
    const z=2.25-.3*i;
    assert.ok(Math.abs(stepHeight(z-.15)-stepHeight(z-.23))<1e-6);
    assert.ok(Math.abs(stepHeight(z-.15)-(i+1)*.2)<1e-6);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {engineFrame} from '../src/game/engine-sound.js';
import {poweredBikes,bicycles} from '../src/game/bicycle.js';
import {WORK_VEHICLES,DAT_EXPLORATION_VEHICLES} from '../src/vehicles.js';

const car={vehicle:{id:'xforce'},gear:'D',driveGear:1,speed:5,engineOn:true};
const gas={throttle:true};
test('driving school and world engines respond to load, shift, reverse and shutdown',()=>{
  const low=engineFrame(car,{}),high=engineFrame(car,gas);
  assert.ok(high.hz>low.hz&&high.level>low.level&&high.cutoff>low.cutoff);
  assert.ok(engineFrame({...car,driveGear:2},gas).hz<high.hz);
  assert.ok(engineFrame({...car,gear:'R',speed:-4},gas).hz>26);
  assert.equal(engineFrame({...car,engineOn:false},gas),null);
  assert.equal(engineFrame({...car,onFoot:{}},gas),null);
  const manual={...car,vehicle:{id:'manual',transmission:'manual'},gear:'1'};
  assert.equal(engineFrame(manual,gas,1800).hz,60);
});
test('work vehicles and bus have separate voices, electric motors are silent when stopped',()=>{
  const voices=new Set();
  for(const vehicle of [...DAT_EXPLORATION_VEHICLES,...WORK_VEHICLES,{serviceBus:true}]){
    const frame=engineFrame({...car,vehicle},gas);
    assert.ok(Number.isFinite(frame.hz)&&frame.level>0&&frame.level<.1);
    if(vehicle.motor==='electric')assert.equal(engineFrame({...car,vehicle,speed:0},gas),null);
    if(vehicle.transitId||vehicle.serviceBus)voices.add(frame.voice);
  }
  assert.equal(voices.size,4);
});
test('two wheelers use their own drive, pushing or pedalling is silent',()=>{
  const ride=(vehicle,side=0,gear=1)=>engineFrame({...car,engineOn:false,onFoot:{bike:{vehicle,side,gear,speed:5,energy:90}}},gas);
  assert.equal(ride(bicycles[0]),null);
  for(const vehicle of poweredBikes){
    assert.ok(ride(vehicle).hz>0);
    assert.equal(ride(vehicle,1),null);
    if(vehicle.ratios)assert.ok(ride(vehicle,0,2).hz<ride(vehicle).hz);
  }
});

import {cabinEvents,roadSound,engineRpm} from '../src/game/engine-sound.js';
import {dashboard,drawNavigation} from '../src/game/instruments.js';

test('tachometer follows sound across a shift and stops at shutdown',()=>{
  for(const driveGear of [1,2,3]){
    const v={...car,driveGear};
    assert.equal(engineRpm(v,gas)/30,engineFrame(v,gas).hz);
  }
  assert.equal(engineRpm({...car,engineOn:false},gas),0);
});
test('cabin sounds follow real changes once and do not replay after mute or exit',()=>{
  const update=cabinEvents();
  const v={...car,handbrake:true};
  assert.deepEqual(update(v,false),[]);
  v.gear='R';
  v.handbrake=false;
  assert.deepEqual(update(v,true),['reverse','release','buckle']);
  assert.deepEqual(update(v,true),[]);
  update(null);
  v.gear='D';
  assert.deepEqual(update(v,true),[]);
  v.onFoot={};
  assert.deepEqual(update(v,false),[]);
});
test('wind follows speed, tyre tone follows drying and both stop on foot',()=>{
  const fast={...car,speed:28};
  assert.ok(roadSound(fast).wind>roadSound(car).wind);
  assert.ok(roadSound({...fast,roadWet:.5}).tone>roadSound(fast).tone);
  assert.ok(roadSound(fast,true).rolling>roadSound(fast).rolling);
  const walk=roadSound({...fast,onFoot:{}});
  assert.equal(walk.rolling+walk.wind,0);
});
test('instruments prioritise warnings, use the world clock and show the next turn',()=>{
  const v={...car,yaw:0,roadLimit:50,energy:67,datStartedAt:0,datClock:0};
  assert.match(dashboard(v).status,/07:00.*67%.*50 km/);
  assert.equal(dashboard({...v,speed:18}).warning,'QUÁ TỐC ĐỘ');
  assert.equal(dashboard({...v,energy:10,vehicle:{motor:'electric'}}).warning,'PIN 10%');
  assert.equal(dashboard(v,{metres:500},{side:'trái',metres:34}).route,'Rẽ trái · 34 m');
  assert.equal(dashboard(v).route,'');
});
test('navigation keeps the road ahead pointing up for every vehicle heading',()=>{
  for(const yaw of [0,Math.PI/2,Math.PI,-.6]){
    const points=[];
    const noop=()=>{};
    const ctx={save:noop,restore:noop,beginPath:noop,rect:noop,clip:noop,translate:noop,moveTo:noop,
      lineTo:(x,y)=>points.push([x,y]),stroke:noop,closePath:noop,fill:noop};
    drawNavigation(ctx,{yaw,x:0,z:0},{points:[{x:-40*Math.sin(yaw),z:-40*Math.cos(yaw)}]},
      {x:0,y:0,w:105,h:105},'#fff');
    assert.ok(Math.abs(points[0][0])<1e-7&&Math.abs(points[0][1]+40)<1e-7);
  }
});

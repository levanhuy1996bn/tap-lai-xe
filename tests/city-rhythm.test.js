import test from 'node:test';
import assert from 'node:assert/strict';
import {activities} from '../src/game/neighbors.js';
import {venueMusic,streetAudio} from '../src/game/street-audio.js';
import {trafficDensity} from '../src/dat-traffic.js';
import {cityAction} from '../src/game/city-actions.js';

test('commutes, lunch tables and the evening street follow local hours',()=>{
  const density=h=>trafficDensity('city',h,'normal');
  for(const h of [6,8.9,16,18.9])assert.ok(density(h)>density(12));
  assert.ok(density(21)>density(1));
  const roles=(type,h)=>activities({type},h,'clear').map(j=>j.role);
  assert.ok(roles('flats',7).includes('commuter'));
  assert.equal(roles('cafe',12).filter(j=>j==='chat').length,2);
  assert.ok(roles('walk',21).includes('chat'));
  assert.equal(activities({kind:'station',direction:1},7,'clear').length,2);
  assert.equal(activities({kind:'station'},1,'clear').length,0);
  assert.deepEqual([7,13,18,22].map(h=>venueMusic('cafe',h)),['acoustic','lofi','jazz',undefined]);
  assert.deepEqual([19,20,23].map(h=>venueMusic('walk',h)),[undefined,'dance',undefined]);
});
test('vehicle counters require both the parked car and the driver nearby',()=>{
  for(const kind of ['garage','showroom','energy']){
    const route={places:[{kind,x:0,z:3,stop:{x:0,z:0},width:3}]};
    const car={onFoot:{x:1,z:2},x:1,z:1,energy:100,speed:0,datClock:0,datStartedAt:0};
    assert.equal(cityAction(route,car).kind,kind);
    car.x=100;
    assert.equal(cityAction(route,car),undefined);
  }
});

test('Rời phố nhiều lần vẫn tắt được âm thanh sau khi bỏ giọng đọc',()=>{
  const muted=[];
  const node=()=>({connect:next=>next,pan:{value:1},gain:{setTargetAtTime:v=>muted.push(v)}});
  const audio=streetAudio({currentTime:1,createStereoPanner:node,createBiquadFilter:node,createGain:node},node(),node());
  audio.quiet();
  audio.quiet();
  assert.deepEqual(muted,[0,0,0,0]);
});

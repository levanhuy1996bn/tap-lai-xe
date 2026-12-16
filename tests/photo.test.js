import test from 'node:test';
import assert from 'node:assert/strict';
import {photoDefaults,photoPose,photoSession} from '../src/game/photo.js';
import {datHour} from '../src/dat-clock.js';

const car={x:12,z:40,yaw:0,datClock:123,datStartedAt:Date.UTC(2026,11,16,5),
  roadWet:.4,drivingWeather:'rain',vehicle:{body:{front:-3,rear:1}}};
const photo=photoDefaults(car,'rain');

test('local photo lighting and wetness leave the shared clock and road untouched',()=>{
  const live=Object.freeze({...car});
  const session=photoSession(live,{...photo,hour:18,weather:'clear'});
  assert.ok(Math.abs(datHour(session.current)-18)<.0001);
  assert.equal(session.current.roadWet,0);
  assert.equal(live.roadWet,.4);
  assert.equal(live.drivingWeather,'rain');
  assert.equal(live.datStartedAt,car.datStartedAt);
  assert.equal(live.datClock,123);
});
test('orbit centres on the vehicle and clamps near focus and camera terrain',()=>{
  const pose=photoPose(car,{...photo,pan:2,orbit:0,distance:5,focus:-8},()=>0);
  assert.deepEqual(pose.target,[14,.85,39]);
  assert.equal(pose.eye[2],44);
  assert.equal(pose.focus,.3);
  assert.equal(photoPose(car,photo,x=>x===12?0:9).eye[1],9.18);
});
test('career cyclists are framed at their own position',()=>{
  const bike={...car,careerCycle:true,onFoot:{x:3,z:4,yaw:Math.PI}};
  assert.deepEqual(photoPose(bike,photoDefaults(bike,'fog'),()=>0).target,[3,.85,4]);
});

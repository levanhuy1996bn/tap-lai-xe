import test from 'node:test';
import assert from 'node:assert/strict';
import {cornerForce,roadDrag,datGrip,suspensionImpulse,updateDatBody,automaticSoundRpm} from '../src/dat-physics.js';
const dry=datGrip('paved','clear',{});
test('lateral inertia is time based, limited by grip and absent at parking speed',()=>{
  const step=(prev,dt)=>cornerForce(prev,6,9,16,dry,dt);
  const a=step(0,.05);
  assert.ok(a>0&&a<6);
  assert.ok(Math.abs(step(a,.05)-step(0,.1))<1e-9);
  assert.equal(cornerForce(8,2,3,1,dry,.01),2);
  assert.ok(cornerForce(8,-8,2,18,dry,.01)<=2);
  assert.ok(cornerForce(0,6,9,16,datGrip('paved','rain',{}),.05)<a);
});
test('rolling drag increases off pavement and air drag grows with speed in either direction',()=>{
  assert.ok(roadDrag(12,dry)<roadDrag(12,datGrip('grass','clear',{})));
  assert.ok(roadDrag(-18,dry)>roadDrag(10,dry));
  assert.equal(roadDrag(0,dry),0);
});
test('side impact compresses suspension then settles',()=>{
  const car={vehicle:{wheelbase:2.7},yaw:0,speed:0,travel:0};
  const step=()=>updateDatBody(car,dry,0,1/120);
  step();
  suspensionImpulse(car,.9,{x:1,z:0});
  step();
  assert.ok(car.datBody.roll>0&&car.datBody.heave>0);
  for(let i=0;i<200;i++)step();
  assert.ok(Math.abs(car.datBody.roll)+Math.abs(car.datBody.heave)<1e-7);
});
test('automatic sound drops during upshift and EV pitch follows wheel speed',()=>{
  assert.ok(automaticSoundRpm(5.9,'D',1,false)>automaticSoundRpm(6,'D',1,false));
  assert.equal(automaticSoundRpm(0,'D',1,true),0);
  assert.equal(automaticSoundRpm(-2,'R',0,true),500);
});
test('weather blends over time without delaying a surface change',()=>{
  const car={};
  datGrip('paved','clear',{},car,.01);
  const damp=datGrip('paved','rain',{},car,.1);
  assert.ok(damp.friction<dry.friction&&damp.friction>.66);
  assert.ok(datGrip('grass','rain',{},car,.01).friction<.6);
  assert.ok(Math.abs(datGrip('grass','rain',{},car,20).friction-.41)<.001);
});

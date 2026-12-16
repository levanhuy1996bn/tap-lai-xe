import test from 'node:test';
import assert from 'node:assert/strict';
import {maintain,startCare,condition,saveCondition} from '../src/game/maintenance.js';
import {datGrip,wheelTravel} from '../src/dat-physics.js';

test('mud, hard braking and tyre wear depend on distance and surface',()=>{
  const car=()=>({condition:{dirt:0,tyres:0,pads:0},speed:10});
  const a=car(),b=car();
  maintain(a,'paved','clear',100,false);
  for(let i=0;i<100;i++)maintain(b,'trail','rain',1,true);
  for(const key in a.condition)assert.ok(b.condition[key]>a.condition[key]);
  maintain(b,'grass','rain',100000,true);
  assert.deepEqual(b.condition,{dirt:100,tyres:100,pads:100});
  assert.ok(datGrip('paved','rain',{},b).friction<datGrip('paved','rain',{},a).friction);
  b.speed=0;
  maintain(b,'paved','clear',1,true);
  assert.equal(b.condition.pads,100);
});
test('care is isolated by vehicle, validated on read and excludes bicycles',t=>{
  const map=new Map();
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}});
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage});
  saveCondition('one',{dirt:-10,tyres:200,pads:31});
  assert.deepEqual(condition('one'),{dirt:0,tyres:100,pads:31});
  assert.equal(condition('two').pads,0);
  assert.equal(startCare({car:{careerCycle:true}},'one').car.condition,undefined);
});
test('independent wheel travel cancels roll, limits stroke and caches stationary samples',()=>{
  const car={yaw:0,x:0,z:0,datBody:{heave:0,pitch:0,roll:.05}};
  let calls=0;
  const height=x=>{calls++;return x<0?1:0};
  const left={},right={};
  const read=(state,x)=>wheelTravel(state,{x,z:0},car,height,0,0,1/60);
  assert.equal(read(left,-1),.13);
  assert.ok(read(right,1)<0);
  car.datBody.roll=0;
  assert.ok(read(right,1)<0);
  assert.equal(calls,2);
  car.x=1;
  read(right,1);
  assert.equal(calls,3);
});

test('a roadside wash removes surface dirt and leaves wear and fuel untouched',async()=>{
 const {cleanVehicle,dirtLevel}=await import('../src/game/maintenance.js');
 const car={speed:20,energy:70,damage:30};
 maintain(car,'trail','rain',50,false);
 assert.ok(dirtLevel(car)>30);
 cleanVehicle(car);
 assert.equal(dirtLevel(car),0);
 car.condition={dirt:80,tyres:13,pads:7};
 cleanVehicle(car);
 assert.deepEqual(car.condition,{dirt:0,tyres:13,pads:7});
 assert.equal(car.energy,70);
 assert.equal(car.damage,30);
});

test('wash bay excludes the median, opposite shoulder and distant cars',async()=>{
 const {washBay,inWashBay}=await import('../src/game/maintenance.js');
 for(const direction of [1,-1]){
   const site={stop:{x:20,z:15},angle:1.3,direction,width:4.3};
   const bay=washBay(site);
   assert.ok(inWashBay(bay,site));
   assert.ok(!inWashBay(site.stop,site));
   assert.ok(!inWashBay(washBay({...site,direction:-direction}),site));
   assert.ok(!inWashBay({...bay,x:bay.x+12},site));
 }
});

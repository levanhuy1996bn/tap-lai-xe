import test from 'node:test';
import assert from 'node:assert/strict';
import {streetGrid} from '../src/game/street-lights.js';
import {soundPlace} from '../src/game/street-audio.js';
import {monitorRoad,trafficWarning,roadAction} from '../src/game/road-care.js';
import {loadDrivingSettings} from '../src/driving-settings.js';
const main={length:180,points:[{x:0,z:0,at:0},{x:180,z:0,at:180}]};
const route={main,objects:[],junctions:[{at:50,width:4,stopAt:42,reverseStopAt:58,phaseOffset:0}],
 sideRoads:[{length:120,width:3,points:[{at:0,x:50,z:0},{at:120,x:50,z:120}]}]};
test('branch and trunk receive lamps without bases in either lane',()=>{
 const grid=streetGrid(route,()=>4);
 const points=grid({x:50,z:40},150);
 assert.ok(points.some(p=>p.warm)&&points.some(p=>!p.warm));
 for(const {base} of points){
   assert.ok(Math.abs(base.z)>4);
   assert.ok(base.z<0||Math.abs(base.x-50)>3);
 }
});
test('local audio respects hours and distance, legacy engine mute is independent of explicit street volume',t=>{
 const r={cityLots:[{type:'night',x:0,z:0}]};
 assert.equal(soundPlace(r,{x:2,z:3},15),null);
 assert.ok(soundPlace(r,{x:2,z:3},19).level>.7);
 assert.equal(soundPlace(r,{x:50,z:3},19),null);
 const backup=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>{if(backup)Object.defineProperty(globalThis,'localStorage',backup);else delete globalThis.localStorage});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}});
 assert.equal(loadDrivingSettings().trafficVolume,70);
 localStorage.getItem=()=>'{"engineSound":false,"radioStation":"invalid"}';
 assert.equal(loadDrivingSettings().engineSound,false);
 assert.equal(loadDrivingSettings().trafficVolume,70);
 assert.equal(loadDrivingSettings().ambientVolume,55);
 localStorage.getItem=()=>'{"engineSound":true,"trafficVolume":0,"ambientVolume":0}';
 assert.equal(loadDrivingSettings().trafficVolume,0);
 assert.equal(loadDrivingSettings().ambientVolume,0);
 assert.equal(loadDrivingSettings().radioStation,'off');
});
test('side approach detects front of car, not green, reverse or a teleport',()=>{
 for(const [time,speed,start,expected] of [[16,4,9,1],[24,4,9,0],[16,-2,9,0],[16,4,22,0]]){
   const c={speed,x:50,z:start,yaw:0,vehicle:{body:{front:-3}},datClock:time,reports:[]};
   monitorRoad(c,route,50,false,.05);
   c.z=7.8;
   monitorRoad(c,route,50,false,.05);
   assert.equal(c.reports.length,expected);
 }
});
test('checkpoint signals a right-side stop outside junction without duplicate tickets',()=>{
 const c={speed:7,x:41,z:1.6,yaw:-Math.PI/2,datClock:16,reports:[]};
 monitorRoad(c,route,41,true,.1);
 c.x=42;
 monitorRoad(c,route,42,true,.1);
 assert.match(trafficWarning(c),/CSGT/);
 c.speed=0;
 monitorRoad(c,route,50,true,3);
 assert.ok(c.police.active);
 monitorRoad(c,route,68,true,2,8.6);
 assert.ok(c.police.active);
 c.z=7;
 monitorRoad(c,route,68,true,2,8.6);
 assert.equal(c.police.active,false);
 assert.deepEqual(c.reports,['red']);
});
test('ticket history is bounded and pays the oldest matching offence first',()=>{
 let p={balance:190000,vehicle:'vf3'};
 for(let i=0;i<2;i++)p=roadAction(p,'report','red');
 p=roadAction(p,'fine','red');
 assert.deepEqual(p.road.tickets.map(t=>t.paid),[false,true]);
 assert.equal(p.balance,150000);
});

test('cafe music zone fades out at 38 metres and closes at 22h',()=>{
 const route={cityLots:[{type:'cafe',x:0,z:0}]};
 const near=(x,hour)=>soundPlace(route,{x,z:0},hour);
 assert.equal(near(0,5),null);
 assert.equal(near(0,6).level,1);
 assert.ok(near(10,12).level>near(25,12).level);
 assert.equal(near(38,12),null);
 assert.equal(near(1,22),null);
});

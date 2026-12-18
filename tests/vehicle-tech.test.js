import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraMode,proximity,tripRecorder} from '../src/game/vehicle-tech.js';
import {toggleOnFoot} from '../src/game/on-foot.js';
import {datGrip} from '../src/dat-physics.js';
const car={x:0,z:0,yaw:0,speed:0,gear:'R',vehicle:{body:{halfWidth:1,front:-3,rear:1}}};
const box=(x,z)=>({footprint:{x,z,halfLength:1,halfWidth:1,cos:1,sin:0}});
test('parking clearance and blind spots rotate with the car',()=>{
 const scene={objects:[box(0,3),box(0,-4.1)]};
 assert.equal(proximity(car,scene).distance,1);
 assert.equal(proximity({...car,yaw:Math.PI/2},{objects:[box(4,0)]}).distance,2);
 assert.ok(proximity({...car,gear:'D'},scene).distance<.11);
 const alert=proximity({...car,speed:20,datTraffic:[box(-3,1),box(3,12)]},scene);
 assert.deepEqual(alert,{distance:Infinity,left:true,right:false});
});
test('reverse camera yields to overhead and walking, restores the selected view',()=>{
 for(const view of ['driver','chase','side','cabin','surround']){
   assert.equal(cameraMode(view,car,{autoReverse:true}),view);
   assert.equal(cameraMode(view,car,{}),view);
 }
 const prefs={reverseOptIn:true};
 assert.equal(cameraMode('driver',car,prefs),'rear');
 assert.equal(cameraMode('surround',car,prefs),'surround');
 assert.equal(cameraMode('driver',{...car,gear:'D'},prefs),'driver');
 assert.equal(cameraMode('driver',{...car,onFoot:{}},prefs),'walk');
 const locked={...car,locked:true,onFoot:{}};
 assert.equal(toggleOnFoot({car:locked}),false);
 assert.match(locked.notice,/khóa/);
});
test('rolling recorder caps memory and holds footage until explicitly cleared',()=>{
 let count=0;
 const r=tripRecorder(()=>({id:++count,getContext:()=>({drawImage(){},setTransform(){}})}));
 const canvas={width:320,height:640};
 for(let n=0;n<65;n++)r.sample(canvas,n*250);
 assert.equal(count,60);assert.equal(r.read()[0].id,6);
 const hit={kind:'collision'};
 r.sample(canvas,20000,hit);assert.ok(r.held);
 r.clear();r.sample(canvas,21000,hit);assert.equal(r.read().length,1);
});
test('standing water reduces high speed grip without changing parking grip',()=>{
 const grip=speed=>datGrip('paved','rain',car.vehicle,{speed,roadWet:1},1).friction;
 assert.ok(grip(30)<grip(10));assert.equal(grip(1),grip(10));
});

test('reverse instrument guides follow steering without a GPS route',async()=>{
 const {dashboard,drawNavigation}=await import('../src/game/instruments.js');
 const marks=[];
 const pen={save(){},restore(){},beginPath(){},rect(){},clip(){},translate(){},stroke(){},moveTo(){},
   lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));marks.push(x)}};
 const draw=steer=>{
   marks.length=0;
   drawNavigation(pen,{...car,steer},null,{x:0,y:0,w:240,h:140});
   return marks.reduce((a,b)=>a+b,0);
 };
 assert.match(dashboard(car).route,/LÙI/);
 assert.ok(draw(-.3)<0&&draw(.3)>0);
});

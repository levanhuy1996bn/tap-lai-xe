import test from 'node:test';
import assert from 'node:assert/strict';
import {loadDrivingSettings,saveDrivingSettings} from '../src/driving-settings.js';
import {soundPlace} from '../src/game/street-audio.js';
import {cameraClearance,footCamera} from '../src/game/on-foot.js';
import {rectangleFootprint} from '../src/driving.js';
import {bindCameraDrag,cameraDrag} from '../src/game/camera-drag.js';

test('Bật mặc định, giữ lựa chọn Giáng sinh và âm lượng sau khi tải lại',t=>{
  const old=globalThis.localStorage;
  t.after(()=>{if(old)globalThis.localStorage=old;else delete globalThis.localStorage});
  let saved='{"roadVolume":0}';
  globalThis.localStorage={getItem:()=>saved,setItem:(_,value)=>{saved=value}};
  const settings=loadDrivingSettings();
  assert.equal(settings.christmas,true);
  saveDrivingSettings({...settings,christmas:false});
  const next=loadDrivingSettings();
  assert.equal(next.christmas,false);
  assert.equal(next.roadVolume,0);
  assert.notEqual(soundPlace({district:[]},{x:-415,z:250},21,false)?.type,'plaza');
});

test('Camera phát hiện cả tường mỏng, tường xiên và bỏ qua tường phía sau',()=>{
  const eye={x:0,z:0};
  const wall=rectangleFootprint(0,2,Math.PI/4,7,.01);
  const distance=cameraClearance(eye,0,1,wall,4.56);
  assert.ok(distance>1.6&&distance<1.8);
  assert.equal(cameraClearance(eye,0,-1,wall,4.56),4.56);
  assert.equal(cameraClearance(eye,0,1,rectangleFootprint(2,2,0,.05,8),4.56),4.56);
});

test('Camera thu vào ngay khi xoay sát tường rồi lùi ra từ từ',()=>{
  const route={objects:[{footprint:rectangleFootprint(1,0,0,.1,6)}],branchRails:[]};
  const car={x:12,z:12,yaw:0,onFoot:{x:0,z:0,yaw:0}},rig={};
  assert.equal(footCamera(route,car,rig,.016).z,4.56);
  const near=footCamera(route,car,rig,.016,Math.PI/2).z;
  assert.ok(near>0&&near<1);
  const eased=footCamera(route,car,rig,.016).z;
  assert.ok(eased>near&&eased<2);
  assert.equal(footCamera(route,car,rig,0).z,4.56);
});

test('Vuốt một ngón để xoay, không nhận nhầm ngón thứ hai',t=>{
  const old=globalThis.window;
  t.after(()=>{if(old)globalThis.window=old;else delete globalThis.window});
  globalThis.window=new EventTarget();
  const canvas=Object.assign(new EventTarget(),{style:{touchAction:'auto'},clientWidth:400,clientHeight:300,
    setPointerCapture(){},hasPointerCapture(){return false}});
  const drag=cameraDrag(),dispose=bindCameraDrag(canvas,drag);
  const fire=(type,pointerId,clientX)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    pointerType:'touch',button:0,pointerId,clientX,clientY:10}));
  fire('pointerdown',1,100);
  fire('pointerdown',2,20);
  fire('pointermove',2,200);
  assert.equal(drag.yaw,0);
  fire('pointermove',1,200);
  assert.equal(drag.yaw,-Math.PI/2);
  fire('pointercancel',1,200);
  fire('pointermove',1,300);
  assert.equal(drag.yaw,-Math.PI/2);
  dispose();
  assert.equal(canvas.style.touchAction,'auto');
});

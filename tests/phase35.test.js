import test from 'node:test';
import assert from 'node:assert/strict';
import {deliveryScene,deliveryPose} from '../src/game/delivery-scene.js';
import {reverseAssist} from '../src/game/reverse-assist.js';
import {worldPoint,rectangleFootprint} from '../src/driving.js';

test('courier collects from basket, customer reaches, takes parcel and nods',()=>{
  const person={x:2,z:1,yaw:.6,bike:{vehicle:{id:'dat-ebike',wheelbase:1}}};
  const e=deliveryScene(person,{x:4,z:0});
  const start=deliveryPose(0,e.collect),p=worldPoint(e,start.x,start.z);
  const basket=worldPoint(person,0,-.6);
  assert.ok(Math.hypot(p.x-basket.x,p.z-basket.z)<.001);
  assert.ok(deliveryPose(.59,true).receive>.99);
  assert.ok(deliveryPose(.88,true).nod>.3);
  assert.ok(deliveryPose(1,true).z<-.7);
  assert.equal(deliveryPose(0,false).turn,0);
});
for(const front of [-3,-6])for(const side of [-1,1])test('front swing '+front+' side '+side,()=>{
  const car={x:12,z:20,yaw:1.3,steer:-side*.5,vehicle:{body:{front,rear:1,halfWidth:1},wheelbase:-front*.75}};
  const p=worldPoint(car,side*1.56,front+1.1);
  const route={objects:[{footprint:rectangleFootprint(p.x,p.z,.4,.2,.2)}]};
  const result=reverseAssist(car,route);
  assert.deepEqual(result.corners.map(c=>c.danger),[side<0,side>0]);
  car.steer=0;
  assert.ok(reverseAssist(car,route).corners.every(c=>!c.danger));
});

test('on-foot handoff is framed along the kerb, between the parking bay and counter',()=>{
  const bay={x:0,z:0,yaw:0};
  const customer={x:2.65,z:0};
  const scene=deliveryScene({x:2.65,z:1.16},customer,bay);
  assert.deepEqual(worldPoint(scene,0,-.58),{x:1.325,z:0});
  assert.equal(scene.cameraSide,-1);
});

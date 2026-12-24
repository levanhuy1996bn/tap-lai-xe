import {test} from 'node:test';
import assert from 'node:assert/strict';
import {airAt,bendAt,crown,senTrees,shelterAt,swell} from '../src/game/landscape.js';
import {entryGeometry,driverPose,taxiMotion} from '../src/game/vehicle-pose.js';
import {actorDetail,rainDetour} from '../src/game/avatar-expression.js';
import {EXPLORATION_MODELS} from '../src/vehicles.js';
import {stepHelm,practiceBoat} from '../src/game/harbor-helm.js';
import {facades} from '../src/lake-district.js';
import {passengerSeats,offset} from '../src/game/passenger-route.js';

test('roots stay fixed, wind is sheltered and trees remain outside facades',()=>{
  for(const tree of senTrees){
    const {x,z,kind}=tree;
    for(let t=0;t<30;t+=.5){
      const wind=airAt(t,x,z,.6);
      assert.equal(bendAt(t,x,z,0,wind,kind),0);
      assert.ok(bendAt(t,x,z,1,wind,kind)>0);
    }
    assert.ok(!facades.some(([a,b,width])=>Math.abs(x-a)<width/2&&Math.abs(z-b)<6.5));
  }
  const w=airAt(1,0,0,0,0,{speed:6,angle:0});
  assert.equal(shelterAt(0,0,w,[[0,0,8,3]]),1);
  assert.ok(shelterAt(8,0,w,[[0,0,8,3]])>shelterAt(-8,0,w,[[0,0,8,3]]));
  assert.equal(airAt(2,0,0,0,0,{speed:0,angle:0}).speed,0);
});
test('seasonal canopy is deterministic on return and evergreen remains full',()=>{
  assert.deepEqual(crown(10,13),crown(10,13));
  assert.ok(crown(10,13).tint!==crown(10,12).tint);
  assert.ok(crown(12.8,10).density<.12);
  assert.equal(crown(12.8,10,true).density,1);
  assert.ok(crown(4,1).buds>.5&&crown(11,1).fall>.5);
});
test('sea has crests and troughs, harbour sheltered, helm follows waves',()=>{
  const boat=practiceBoat('motor');
  let high=-1,low=1;
  for(let i=0;i<900;i++){
    const t=i/60,w=airAt(t);
    const y=swell(22,201,t,w);
    high=Math.max(y,high);low=Math.min(y,low);
    assert.ok(Math.abs(swell(3,16,t,w))<.1);
    stepHelm(boat,1/60);
    assert.ok(Math.abs(boat.heave-swell(boat.x,boat.z,boat.time,airAt(boat.time)))<.001);
  }
  assert.ok(high>.16&&low<-.16);
});
test('driver hand anchors stay on the rim, cabin and hinge fit car and truck dimensions',()=>{
  for(const v of EXPLORATION_MODELS){
    const a=entryGeometry(v);
    assert.ok(a.hinge>=v.body.front&&a.hinge+a.length<=v.body.rear);
    for(const input of [-1,0,1]){
      const p=driverPose(v,input*v.steerLimit,1);
      for(const [x,y,z] of p.hands){
        assert.ok(Math.abs(Math.hypot(x,y+.24,z+.47)-p.rim)<1e-6);
        assert.ok(Math.abs((y+.24)*Math.sin(.28)+(z+.47)*Math.cos(.28))<1e-6);
      }
      assert.ok(p.foot[2]<driverPose(v,0,0).foot[2]);
    }
  }
  for(const seat of Object.values(passengerSeats)){
    const p=offset({x:0,z:0,yaw:0},-seat.back,seat.right);
    assert.ok(Math.abs(p.x)<.88&&Math.abs(p.z)<1);
  }
});
test('taxi follows driven distance, ignores teleports and damps braking',()=>{
  const state={},pose={x:0,z:0,yaw:3.13};
  for(const z of [0,.1,.2,.3,.4,.4,80]){
    pose.z=z;taxiMotion(state,{pose},1/60);
  }
  assert.equal(state.travel,.4);assert.equal(state.brake,true);
  assert.ok(state.pitch>0);
});
test('face distance hysteresis and smooth dry/wet pedestrian path',()=>{
  assert.equal(actorDetail(18,0),0);assert.equal(actorDetail(18,1),1);
  assert.equal(actorDetail(41,1),1);assert.equal(actorDetail(41,2),2);
  assert.equal(rainDetour(1.8,false),0);
  assert.ok(rainDetour(1.8,true)>.6);
  assert.ok(rainDetour(0,true)<.001);
});

import {avoidBystanders} from '../src/game/neighbors.js';
test('walkers can pass a stationary neighbor and return to their lane',()=>{
  const n={job:{role:'commuter'},site:{angle:0}};
  let last=0;
  for(let i=-200;i<=200;i++){
    const pose={x:i/100,z:0};
    avoidBystanders(n,pose,[{pose:{x:0,z:0}}]);
    assert.ok(Math.hypot(pose.x,pose.z)>=.58);
    assert.ok(Math.abs(last-pose.z)<.011);
    last=pose.z;
  }
  assert.equal(last,0);
});

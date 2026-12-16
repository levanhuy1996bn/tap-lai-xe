import {legacyProfile} from './legacy-profile.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rectangleFootprint,carFootprint,overlapsFootprint} from '../src/driving.js';
import {advanceDat,DAT_ROUTES,newDatRun} from '../src/dat.js';
import {toggleOnFoot,walk,footCamera} from '../src/game/on-foot.js';
import {careerRun,canStop,fleet} from '../src/game/career.js';

function scene(vehicle=fleet[0]) {
  const route={...DAT_ROUTES[0],bounds:{left:-40,right:40,top:-40,bottom:40},
    objects:[],branchRails:[],ridges:[],places:[],junctions:[],villageWalking:[],trafficPlan:[]};
  const run=newDatRun(route,vehicle);
  Object.assign(run.car,{x:0,z:0,yaw:0,speed:0});
  return run;
}
function move({car,route},input,frames=120) {
  for(let i=0;i<frames;i++)walk(route,car,input,1/120);
}

test('all career vehicles require a stop and allow boarding from a clear door',()=>{
  for(const v of fleet){
    const run=scene(v), {car}=run;
    car.speed=-1;
    assert.equal(toggleOnFoot(run,2),false);
    car.speed=0;
    assert.ok(toggleOnFoot(run,2));
    assert.ok(car.handbrake);
    assert.ok(car.onFoot.x<0);
    assert.equal(car.onFoot.outfit,2);
    assert.ok(!overlapsFootprint(carFootprint(car),car.onFoot.footprint));
    assert.ok(toggleOnFoot(run,2));
    assert.equal(car.onFoot,null);
  }
});

test('a thin wall blocks the door swing, and a passing car blocks the other side',()=>{
  const run=scene(), {car,route}=run;
  const x=car.vehicle.body.halfWidth+.4;
  route.objects.push({footprint:rectangleFootprint(-x,0,0,.08,10)});
  car.datTraffic.push({footprint:rectangleFootprint(x,0,0,1,10)});
  assert.equal(toggleOnFoot(run,1),false);
  car.datTraffic=[];
  assert.ok(toggleOnFoot(run,1));
  assert.ok(car.onFoot.x>0);
  car.blockCars=[{footprint:rectangleFootprint(x,0,0,.1,10)}];
  assert.equal(toggleOnFoot(run,1),false);
  car.blockCars=[];
  assert.ok(toggleOnFoot(run,1));
});

test('walking, diagonals, running, rotation, solid walls and camera clearance',()=>{
  const run=scene(), {car,route}=run;
  route.objects.push({footprint:rectangleFootprint(0,1,0,20,.1)});
  toggleOnFoot(run,1);
  const p=car.onFoot;
  assert.ok(footCamera(route,car).z<1);
  move(run,{left:true,throttle:true});
  assert.ok(Math.abs(p.distance-1.65)<.001);
  move(run,{left:true,sprint:true});
  assert.ok(Math.abs(p.distance-6.3)<.001);
  assert.equal(toggleOnFoot(run,1),false);
  move(run,{brake:true,sprint:true},240);
  assert.ok(p.z<.7 && p.z>.5);
  move(run,{lookLeft:true});
  assert.ok(Math.abs(p.yaw-2.4)<.001);
});

test('walking beside the parked car cannot cross the body or mutate a live delivery',()=>{
  const profile=legacyProfile();
  profile.active={kind:'parcel',status:'picked_up',since:1};
  const run=careerRun(profile),{car}=run;
  const parked=()=>[car.x,car.z,car.yaw,car.energy,car.damage,run.distanceDriven,run.pickup,run.drop];
  const before=parked();
  assert.ok(toggleOnFoot(run,0));
  assert.equal(canStop(car,run.pickup),false);
  const into=car.onFoot.x*Math.cos(car.yaw)-car.onFoot.z*Math.sin(car.yaw)
    <car.x*Math.cos(car.yaw)-car.z*Math.sin(car.yaw)?'right':'left';
  for(let i=0;i<120;i++)advanceDat(run,{[into]:true,sprint:true},1/120);
  assert.ok(!overlapsFootprint(carFootprint(car),car.onFoot.footprint));
  assert.deepEqual(parked(),before);
  assert.ok(toggleOnFoot(run,0));
  assert.deepEqual(parked(),before);
});

test('convoy walking is local to the parked vehicle and allows return',()=>{
  const run=scene();
  run.online=true;
  run.car.convoy={};
  assert.ok(toggleOnFoot(run,1));
  move(run,{left:true,sprint:true},1200);
  const p=run.car.onFoot;
  assert.ok(Math.hypot(p.x,p.z)<=40&&p.x< -38);
  const before=p.x;
  move(run,{right:true},60);
  assert.ok(p.x>before);
  assert.equal(run.car.travel,0);
});

import {doorPose} from '../src/game/on-foot.js';
test('door step reverses without moving the person used for delivery checks',()=>{
  const run=scene(),car=run.car;
  assert.ok(toggleOnFoot(run,0,'tea'));
  const p=car.onFoot,exit=car.doorStep,x=p.x;
  const start=doorPose(exit,p,exit.at),end=doorPose(exit,p,exit.at+521);
  assert.equal(start.x,exit.edge.x);
  assert.equal(end.x,x);
  assert.ok(toggleOnFoot(run,0,'tea'));
  const enter=car.doorStep;
  assert.equal(doorPose(enter,p,enter.at).x,x);
  assert.equal(doorPose(enter,p,enter.at+521).x,start.x);
  assert.equal(p.x,x);
  assert.equal(p.carrying,'tea');
});

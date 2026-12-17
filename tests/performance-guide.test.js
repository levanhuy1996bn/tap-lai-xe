import test from 'node:test';
import assert from 'node:assert/strict';
import {frameBudget,frameDue} from '../src/game/frame-budget.js';
import {firstStep} from '../src/game/first-drive.js';

function seconds(tick,fps,count){
  let result;
  for(let n=0;n<count;n++){
    do result=tick(1/fps);while(!result);
  }
  return result;
}
test('resolution uses sustained slow windows, recovers gradually and respects limits',()=>{
  const tick=frameBudget(1.5,true);
  assert.equal(seconds(tick,20,1).dpr,1.5);
  tick(4);
  assert.equal(seconds(tick,20,1).dpr,1.5);
  assert.equal(seconds(tick,20,1).dpr,1.25);
  assert.equal(seconds(tick,20,12).dpr,.75);
  assert.equal(seconds(tick,60,4).dpr,.75);
  assert.equal(seconds(tick,60,1).dpr,.875);
  assert.equal(seconds(tick,60,60).dpr,1.5);
  assert.equal(seconds(frameBudget(2,false),10,30).dpr,2);
});
test('first drive requires a real start, forward motion and braking to rest',()=>{
  const car={speed:0,gear:'P',handbrake:true};
  const at=(moved=false,brake=false)=>firstStep(car,true,moved,brake);
  assert.equal(firstStep(car,false),0);
  assert.equal(at(),1);
  car.engineOn=true;
  assert.equal(at(),2);
  car.gear='D';
  assert.equal(at(),3);
  car.handbrake=false;
  assert.equal(at(false,true),4);
  car.speed=2;
  assert.equal(at(true,true),5);
  car.speed=0;
  assert.equal(at(true,false),5);
  assert.equal(at(true,true),6);
});

import {advance,newSession} from '../src/driving.js';
import {datGrip} from '../src/dat-physics.js';
import {DEFAULT_VEHICLE,SELECTABLE_VEHICLES} from '../src/vehicles.js';
import {steeringWheelRange} from '../src/driving-settings.js';

test('yard and road share steering for B and C1 without changing parking lock',()=>{
  for(const vehicle of [DEFAULT_VEHICLE,SELECTABLE_VEHICLES.find(v=>v.licence==='C1')]){
    assert.equal(steeringWheelRange(vehicle,{}),vehicle===DEFAULT_VEHICLE?1404:1440);
    const grip=datGrip('paved','clear',vehicle);
    for(const touchSteering of [true,false]){
      const yard=newSession(undefined,undefined,vehicle),road=newSession(undefined,undefined,vehicle);
      for(let i=0;i<450;i++){
        const input={progressiveSteering:true,touchSteering,right:i<30||i>=110,left:i>=30&&i<60};
        yard.speed=road.speed=i<100?17:0;
        advance(yard,{...input,yardGrip:grip},1/120);
        advance(road,{...input,datGrip:grip},1/120);
        assert.equal(yard.steer,road.steer);
      }
      assert.equal(yard.steer,vehicle.steerLimit);
    }
  }
});

test('battery saver targets 30 fps across refresh rates and skips missed frames',()=>{
  for(const hz of [60,90,120,144]){
    let next=0,count=0;
    for(let i=0;i<hz*10;i++){
      const target=frameDue(next,1000*i/hz);
      if(target!==next)count++;
      next=target;
    }
    assert.equal(count,300);
    assert.ok(frameDue(next,20000)>20000);
  }
  const tick=frameBudget(1,true,true);
  assert.equal(seconds(tick,30,10).dpr,1);
  assert.equal(seconds(tick,18,2).dpr,.75);
  assert.equal(seconds(tick,30,10).dpr,1);
});

test('24 FPS saver keeps cadence on common mobile refresh rates',()=>{
  for(const hz of [60,90,120]){
    let next=0,count=0;
    for(let i=0;i<10*hz;i++){
      const due=frameDue(next,1000*i/hz,24);
      if(next!==due)count++;
      next=due;
    }
    assert.equal(count,240);
  }
  const tick=frameBudget(.85,true,true,24);
  assert.equal(seconds(tick,24,5).dpr,.85);
  assert.equal(seconds(tick,17,3).dpr,.75);
  assert.equal(seconds(tick,24,6).dpr,.85);
});

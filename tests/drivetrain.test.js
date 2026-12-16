import test from 'node:test';
import assert from 'node:assert/strict';
import {advance, newSession} from '../src/driving.js';
import {datGrip,roadSteering} from '../src/dat-physics.js';
import {roadGear,roadRpm} from '../src/game/drivetrain.js';
import {DEFAULT_VEHICLE,DAT_EXPLORATION_VEHICLES,WORK_VEHICLES} from '../src/vehicles.js';

function rig(speed,weather='clear',vehicle=DEFAULT_VEHICLE){
  const car=newSession({id:'flat',lines:[],heightAt:()=>0,start:{x:0,z:0,yaw:0}},
    {left:-5000,right:5000,top:-5000,bottom:5000},vehicle);
  Object.assign(car,{speed,gear:'D',handbrake:false,engineOn:true,clutch:0});
  const grip=datGrip('paved',weather,vehicle);
  function step(throttle,brake,right=0,dt=1/120){
    advance(car,{openRoad:true,driveSpeed:120/3.6,datGrip:grip,progressiveSteering:true,
      ...roadSteering(car,grip,{right}),right,brake,throttle,pedalPressure:{throttle,brake}},dt);
  }
  return {car,step};
}
function stop(weather,turn=0,dt=1/120){
  const {car,step}=rig(80/3.6,weather);
  let abs=false;
  for(let i=0;i<1500&&car.speed>0;i++){
    step(0,1,turn,dt);
    abs||=car.absActive;
  }
  assert.equal(car.speed,0);
  assert.equal(car.absActive,false);
  return {abs,distance:car.travel,yaw:car.yaw};
}
test('ABS modulates on wet roads while retaining steering and releases near rest',()=>{
  const dry=stop('clear'),wet=stop('rain'),turn=stop('rain',1);
  assert.equal(dry.abs,false);
  assert.equal(wet.abs,true);
  assert.ok(wet.distance>dry.distance&&wet.distance<45);
  assert.ok(turn.abs&&turn.yaw<-.05&&turn.yaw>-Math.PI/2&&turn.distance>wet.distance&&turn.distance<wet.distance*1.2);
  assert.ok(Math.abs(stop('rain',0,1/60).distance-wet.distance)<.25);
});
test('continuous full throttle holds cruise speed through six ratios',()=>{
  const {car,step}=rig(0);
  const gears=new Set();
  for(let i=0;i<3600;i++){
    const previous=car.speed;
    step(1,0);
    assert.ok(car.speed>=previous-1e-8);
    gears.add(car.driveGear);
  }
  assert.deepEqual([...gears],[1,2,3,4,5,6]);
  assert.ok(Math.abs(car.speed*3.6-120)<.01);
});
test('automatic transmission avoids hunting and bypasses electric motors',()=>{
  const {car}=rig(5.9);
  roadGear(car,0,.1);
  const rpm=roadRpm(car,0);
  car.speed=6.1;
  roadGear(car,0,.1);
  assert.ok(roadRpm(car,0)<rpm);
  car.speed=5.9;
  for(let i=0;i<10;i++)roadGear(car,0,.1);
  assert.equal(car.driveGear,2);
  car.vehicle={...car.vehicle,motor:'electric'};
  assert.equal(roadGear(car,1,.1),1);
  assert.equal(car.driveGear,0);
});
test('manual fifth clears the practice speed ceiling, clutch disengages torque',()=>{
  const {car,step}=rig(15,'clear',{...DEFAULT_VEHICLE,transmission:'manual'});
  car.gear='5';
  for(let i=0;i<720;i++)step(1,0);
  assert.ok(car.speed>20);
  car.clutch=1;
  const previous=car.speed;
  step(1,0);
  assert.ok(car.speed<previous);
});

test('opposite high speed corrections settle without steering oscillation',()=>{
  const {car,step}=rig(100/3.6);
  for(let i=0;i<200;i++)step(0,0,i<18?1:i<36?-1:0);
  assert.equal(car.steer,0);
  assert.ok(Math.abs(car.lateralAcceleration)<.001);
  assert.ok(Math.abs(car.yaw)<.015);
});

test('light accelerator pressure keeps automatic creep in D and R',()=>{
  for(const gear of ['D','R']){
    const sign=gear==='D'?1:-1;
    const {step,car}=rig(sign*2.5);
    car.gear=gear;
    for(let i=1;i<=480;i++){
      step(Math.min(i/85,1),0);
      assert.ok(sign*car.speed>=2.499,gear);
    }
    assert.ok(sign*car.speed>4.5);
  }
});

test('fleet brakes to rest after a steering correction on dry and wet roads',()=>{
  for(const model of [...DAT_EXPLORATION_VEHICLES,...WORK_VEHICLES]){
    for(const weather of ['clear','rain']){
      const {step,car}=rig(60/3.6,weather,model);
      for(let i=0;i<20;i++)step(0,0,1);
      for(let i=0;i<900&&car.speed>0;i++)step(0,1);
      assert.ok(Number.isFinite(car.yaw)&&Math.abs(car.yaw)<Math.PI/2,model.id);
      assert.equal(car.speed,0,model.id);
    }
  }
});

test('reverse throttle is progressive and full pressure still reaches cruising speed',()=>{
  const run=throttle=>{
    const {car,step}=rig(-1.5);
    car.gear='R';
    for(let i=0;i<120;i++)step(throttle,0);
    return {car,step};
  };
  const light=run(.5),full=run(1);
  assert.ok(light.car.speed < -1.5 && light.car.speed > full.car.speed);
  for(let i=0;i<600;i++)full.step(1,0);
  assert.ok(full.car.speed < -3);
  for(let i=0;i<240;i++)full.step(0,1);
  assert.equal(full.car.speed,0);
});

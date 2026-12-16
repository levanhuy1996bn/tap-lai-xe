import test from 'node:test';
import assert from 'node:assert/strict';
import {detailBudget} from '../src/game/frame-budget.js';
import {axleAngle,rollingDistance,emission,rideProfile,roadFeature,roadOffset} from '../src/game/ride.js';
import {datGrip,roadSteering,updateDatBody} from '../src/dat-physics.js';
import {advance,newSession} from '../src/driving.js';
import {DEFAULT_VEHICLE} from '../src/vehicles.js';

test('secondary detail drops after three slow windows and recovers after eight fast ones',()=>{
  for(const saver of [true,false]){
    const sample=detailBudget(saver);
    assert.equal(sample(18),false);
    assert.equal(sample(18),false);
    assert.equal(sample(18),true);
    for(let i=0;i<7;i++)assert.equal(sample(saver?30:60),true);
    assert.equal(sample(saver?30:60),false);
  }
});
test('ride profiles preserve parking lock and differentiate cruising response',()=>{
  const cars=[{id:'manual'},{id:'xforce'},{motor:'electric'},{commercial:true},{serviceBus:true}];
  assert.equal(new Set(cars.map(rideProfile)).size,5);
  const response=(v,speed)=>roadSteering({vehicle:{...DEFAULT_VEHICLE,...v},speed,steer:0},
    datGrip('paved','clear',v),{right:true});
  for(const v of cars)assert.deepEqual(response(v,2),response(cars[0],2));
  assert.ok(response(cars[4],18).steeringResponse<response(cars[0],18).steeringResponse);
});
test('school hump and roadworks depression follow the road at any angle',()=>{
  for(const angle of [0,Math.PI/2,-1.8]){
    for(const kind of ['school','works']){
      const f=roadFeature({kind,stop:{x:20,z:2,angle}});
      assert.equal(roadOffset(f,f.x,f.z),f.height);
      assert.ok(Math.abs(roadOffset(f,f.x+2*f.c,f.z+2*f.s))===0);
      assert.equal(Math.sign(f.height),kind==='school'?1:-1);
    }
  }
});
test('front and rear axles compress in sequence over a hump',()=>{
  const vehicle=DEFAULT_VEHICLE;
  const feature=roadFeature({kind:'school',stop:{x:0,z:0,angle:Math.PI/2}});
  function sample(z){
    const car={x:0,z,yaw:0,speed:0,travel:0,vehicle,streetEvents:[{feature}]};
    for(let i=0;i<120;i++)updateDatBody(car,datGrip('paved','clear',vehicle),0,1/120);
    return car.datBody;
  }
  assert.ok(sample(vehicle.wheelbase).pitch>0);
  assert.ok(sample(0).pitch<0);
  assert.equal(sample(-4).heave,0);
});
test('yard braking and steering animate the body without changing the scored path',()=>{
  const a=newSession(),b=newSession();
  const yardGrip=datGrip('paved','clear',a.vehicle);
  for(const car of [a,b])Object.assign(car,{speed:3,gear:'D',steer:.14,engineOn:true});
  for(let i=0;i<12;i++){
    const input={brake:true,steeringReturn:false};
    advance(a,{...input,yardGrip},1/120);
    advance(b,input,1/120);
  }
  for(const key of ['x','z','yaw','speed'])assert.equal(a[key],b[key]);
  assert.ok(a.datBody.pitch<0&&a.datBody.roll>0);
});

test('residual water reduces grip as the road dries on each surface',()=>{
  for(const surface of ['paved','trail','grass']){
    const grip=roadWet=>datGrip(surface,'clear',DEFAULT_VEHICLE,{roadWet}).friction;
    assert.ok(grip(0)>grip(.5)&&grip(.5)>grip(1));
    assert.ok(Math.abs(grip(1)-datGrip(surface,'rain',DEFAULT_VEHICLE).friction)<1e-8);
  }
});

test('school braking respects available grip without changing low speed steering lock',()=>{
  for(const weather of ['clear','rain','snow']){
    const car=newSession({id:'flat',lines:[],heightAt:()=>0,start:{x:0,z:0,yaw:0}},
      {left:-500,right:500,top:-500,bottom:500},DEFAULT_VEHICLE);
    Object.assign(car,{gear:'D',speed:10,handbrake:false});
    const yardGrip=datGrip('paved',weather,car.vehicle);
    advance(car,{yardGrip,brake:true,progressiveSteering:true},1/120);
    assert.equal(car.absActive,weather!=='clear');
    assert.ok((10-car.speed)*120<=yardGrip.friction*9.81+.0001);
    assert.equal(car.brakingSlip>0,weather!=='clear');
    advance(car,{yardGrip,handbrake:true},1/120);
    assert.equal(car.absActive,false);
  }
});

test('inside wheel steers further and rolls less, in either direction',()=>{
  const v=DEFAULT_VEHICLE;
  for(const sign of [-1,1]){
    const steer=sign*.45,k=Math.tan(steer)/v.wheelbase;
    const inside={front:true,x:sign*v.tireOffset,z:-v.wheelbase};
    const outside={...inside,x:-inside.x};
    assert.ok(Math.abs(axleAngle(steer,v.wheelbase,inside.x))>Math.abs(steer));
    assert.ok(Math.abs(axleAngle(steer,v.wheelbase,outside.x))<Math.abs(steer));
    assert.ok(rollingDistance(1,k,inside,0,false)<rollingDistance(1,k,outside,0,false));
    assert.equal(rollingDistance(-1,0,inside,.1,false),-.9);
    assert.equal(rollingDistance(1,k,{...inside,front:false},0,true),0);
  }
});
test('weight moves forward under braking and towards outside tyres in a right turn',()=>{
  const car={vehicle:DEFAULT_VEHICLE,travel:2,speed:8,lateralAcceleration:4};
  updateDatBody(car,datGrip('paved','clear',car.vehicle),8.05,1/120);
  assert.ok(car.datBody.frontLoad>.54&&car.datBody.leftLoad>.5);
  assert.ok(car.datBody.pitch<0&&car.datBody.roll>0);
});
test('low speed exhaust excludes electric motors, dust switches to spray in rain',()=>{
  const car={vehicle:DEFAULT_VEHICLE,speed:0,engineOn:true};
  assert.equal(emission(car,'clear'),'exhaust');
  car.vehicle={motor:'electric'};
  assert.equal(emission(car,'clear'),null);
  Object.assign(car,{speed:-8,roadSurface:'trail'});
  assert.equal(emission(car,'clear'),'dust');
  assert.equal(emission(car,'rain'),'spray');
  car.onFoot={};
  assert.equal(emission(car,'rain'),null);
});

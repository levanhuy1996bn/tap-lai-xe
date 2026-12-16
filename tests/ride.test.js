import test from 'node:test';
import assert from 'node:assert/strict';
import {detailBudget} from '../src/game/frame-budget.js';
import {rideProfile,roadFeature,roadOffset} from '../src/game/ride.js';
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

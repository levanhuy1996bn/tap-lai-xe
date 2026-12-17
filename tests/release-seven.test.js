import test from 'node:test';
import assert from 'node:assert/strict';
import {operatingMass,inertiaFactor} from '../src/game/ride.js';
import {suspensionImpulse,updateDatBody} from '../src/dat-physics.js';
import {engineFrame} from '../src/game/engine-sound.js';

test('inertia changes gradually across road vehicle classes',()=>{
  const vehicles=['vf3','xforce','mercedes-glc','coach'].map(id=>({id}));
  for(const [i,v] of vehicles.slice(1).entries()){
    assert.ok(operatingMass(v)>operatingMass(vehicles[i]));
    assert.ok(inertiaFactor(v)<inertiaFactor(vehicles[i]));
  }
});
test('stationary chassis pitches away from the impact and settles after braking',()=>{
  const car={speed:0,yaw:0,travel:0,vehicle:{id:'xforce',wheelbase:2.65},datBody:{pitch:0,roll:0,heave:0}};
  for(const z of [-1,1]){
    suspensionImpulse(car,.5,{x:0,z});
    assert.equal(Math.sign(car.datBody.pitchVelocity),z);
  }
  const tick=prev=>updateDatBody(car,{roughness:0},prev,1/60);
  for(let i=0;i<60;i++)tick(.1);
  assert.ok(car.datBody.heave<0);
  for(let i=0;i<120;i++)tick(0);
  assert.ok(Math.abs(car.datBody.heave)<.0001);
});
test('electric braking and engine overrun have distinct harmonics',()=>{
  const car={vehicle:{id:'vf3',motor:'electric'},gear:'D',speed:15,engineOn:true};
  assert.ok(engineFrame(car,{brake:true}).accentHz>engineFrame(car,{}).accentHz);
  car.vehicle={id:'coach'};
  const truck=engineFrame(car,{});
  car.vehicle={id:'xforce'};
  assert.ok(truck.blend>engineFrame(car,{}).blend);
});

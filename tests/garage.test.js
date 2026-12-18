import {legacyProfile} from './legacy-profile.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guestAction as act,careerRun,fleet,readGuest} from '../src/game/career.js';
import {equipment,tuned,serviceCost} from '../src/game/garage.js';
import {datGrip,updateDatBody} from '../src/dat-physics.js';

test('garage checks balance, level, max tier, ownership and strips sold equipment',()=>{
  const p={...legacyProfile(),balance:1000000};
  assert.throws(()=>act(p,'buy','bmw-330i'));
  const basic=act(p,'upgrade','engine');
  assert.throws(()=>act(basic,'upgrade','engine'));
  assert.throws(()=>act({...p,balance:1},'upgrade','engine'));
  let v=act({...basic,xp:400,balance:251000000},'buy','bmw-330i');
  for(let i=0;i<3;i++)v=act(v,'upgrade','tyres');
  assert.throws(()=>act(v,'upgrade','tyres'));
  v=act(act(v,'rim','bronze'),'stripe','ice');
  assert.throws(()=>act(v,'stripe','custom'));
  const sale=act(v,'sell','bmw-330i');
  assert.equal(sale.balance,v.balance+150000000);
  assert.equal(sale.vehicle,'xforce');
  assert.equal(equipment(sale).engine,1);
  assert.equal(sale.garage['bmw-330i'],undefined);
  assert.throws(()=>act(sale,'sell','xforce'));
});

test('career uses per-car performance, guest wear persists and recovery stays available',()=>{
  let p={...legacyProfile(),balance:1000000};
  for(const key of ['engine','tyres','brakes','springs'])p=act(p,'upgrade',key);
  const model=fleet[0],car=tuned(model,p);
  assert.ok(car.acceleration>model.acceleration && car.brakeFactor>1);
  assert.ok(datGrip('paved','rain',car).friction>datGrip('paved','rain',model).friction);
  function roll(vehicle){
    const v={vehicle,travel:0,speed:10,lateralAcceleration:4};
    updateDatBody(v,datGrip('paved','clear',vehicle),10,.05);
    return v.datBody.roll;
  }
  assert.ok(roll(car)<roll(model));
  p=act(p,'accept','parcel','a');
  assert.throws(()=>act(p,'upgrade','engine'));
  assert.throws(()=>act(p,'park','invalid','r',{energy:100,damage:0}));
  p=act(p,'park','a','r',{energy:75,damage:20});
  p=readGuest({getItem:()=>JSON.stringify(p)});
  const run=careerRun(p);
  assert.equal(run.car.energy,75);
  assert.equal(run.car.damage,20);
  assert.equal(run.car.vehicle.acceleration,car.acceleration);
  assert.equal(serviceCost(p,'energy'),189000);
  const fixed=act(act(p,'service','repair'),'service','energy');
  assert.equal(fixed.balance,p.balance-199000);
  assert.throws(()=>act(fixed,'service','energy'));
  const broken=act({...p,balance:0},'park','a','r2',{energy:0,damage:100});
  assert.throws(()=>act(broken,'service','repair'));
  const rescued=act(broken,'rescue');
  assert.equal(equipment(rescued).energy,10);
  assert.equal(equipment(rescued).damage,85);
});

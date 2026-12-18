import assert from 'node:assert/strict';
import test from 'node:test';
import {SPECIAL_VEHICLES,EXPLORATION_MODELS,DAT_TRAINING_VEHICLES,DEFAULT_VEHICLE} from '../src/vehicles.js';
import {specialGeometry} from '../src/special-body.js';
import {startBike,courierBike,cycle} from '../src/game/bicycle.js';
import {newDatRun,advanceDat,generateDatExploration} from '../src/dat.js';
import {readWorld,saveWorld} from '../src/game/world-save.js';

const route=generateDatExploration('deo-may',['plains']);
function roundTrip(run){
  let saved;
  const storage={setItem:(_,value)=>{saved=value},getItem:()=>saved};
  assert.ok(saveWorld(run,'clear',storage));
  return readWorld(storage);
}

test('24 distinct loan models leave training and existing vehicle ids intact',()=>{
  const all=[...SPECIAL_VEHICLES,courierBike];
  assert.equal(new Set(all.map(v=>v.special)).size,24);
  assert.equal(new Set([...EXPLORATION_MODELS,courierBike].map(v=>v.id)).size,EXPLORATION_MODELS.length+1);
  assert.ok(!DAT_TRAINING_VEHICLES.some(v=>v.special));
});

test('special vehicle assemblies have finite normals and one draw per rigid group',()=>{
  for(const v of SPECIAL_VEHICLES.filter(v=>!v.design&&!v.transitId)){
    const parts=specialGeometry(v);
    assert.equal(parts[0].motion,'fixed');
    assert.ok(parts.length>=2&&parts.length<=3,v.id);
    let triangles=0;
    for(const {geometry,pivot} of parts){
      assert.ok(pivot.every(Number.isFinite));
      const {finishId,position}=geometry.attributes;
      assert.equal(finishId.count,position.count);
      assert.ok(finishId.array.every(id=>id<=3));
      for(const field of ['normal','position','color'])assert.ok(geometry.attributes[field].array.every(Number.isFinite),v.id);
      triangles+=geometry.attributes.position.count/3;
      geometry.dispose();
    }
    assert.ok(triangles<7000,v.id+' '+triangles);
  }
});

test('all 23 four-wheel and heavy models accelerate, fold stationary tools and survive saves',()=>{
  for(const vehicle of SPECIAL_VEHICLES){
    const run=newDatRun(route,vehicle);
    Object.assign(run.car,{gear:'D',toolActive:true});
    for(let i=0;i<50;i++)advanceDat(run,{weather:'clear',throttle:true},1/60);
    assert.ok(run.car.speed>0&&Number.isFinite(run.car.travel),vehicle.id);
    assert.equal(!!run.car.toolActive,!!vehicle.mobileTool,vehicle.id);
    assert.equal(roundTrip(run).vehicle,vehicle.id);
    if(vehicle.topSpeed){
      run.car.speed=20;
      advanceDat(run,{weather:'clear'},1/60);
      assert.ok(run.car.speed<=vehicle.topSpeed/3.6);
    }
  }
});

test('courier can ride, save and borrow again with the delivery box',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE);
  assert.ok(startBike(run,courierBike,0));
  for(let i=0;i<20;i++)cycle(route,run.car,{throttle:true},1/60);
  const saved=roundTrip(run);
  assert.equal(saved.bike.id,courierBike.id);
  assert.ok(saved.bike.metres>0);
  const again=newDatRun(route,DEFAULT_VEHICLE);
  assert.ok(startBike(again,courierBike,0,saved.bike));
  assert.equal(again.car.onFoot.bike.metres,saved.bike.metres);
});

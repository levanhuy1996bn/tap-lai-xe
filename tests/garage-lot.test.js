import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile,market} from '../src/game/career.js';
import {stepShutter,garageVehicle,prepareGarage,lotX,lotZ,garageStop} from '../src/game/garage-lot.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {overlapsFootprint} from '../src/driving.js';

test('Gara có lối đi từ đường và ưu tiên đúng ô của xe sở hữu',()=>{
  const p=initialProfile();
  p.owned.push('vf3','xforce','minibus');
  p.estate={yard:{vf3:'room:3'}};
  p.business={transport:{shift:{vehicle:'minibus'}}};
  p.paints.vf3='#2255bb';
  const {route,car}=careerRun(p);
  const {cars}=route.personalGarage;
  assert.deepEqual(cars.map(v=>v?.vehicle.id),['xforce',undefined,'vf3']);
  assert.equal(cars[2].vehicle.paint,'#2255bb');
  const gate={x:lotX,z:lotZ+5.9};
  assert.ok(!clearForPlayer(route,car,gate));
  stepShutter(route.personalGarage,gate,1.6);
  assert.ok(clearForPlayer(route,car,gate));
  stepShutter(route.personalGarage,{...gate,onFoot:garageStop},3);
  assert.ok(clearForPlayer(route,car,gate));
  stepShutter(route.personalGarage,garageStop,3);
  assert.ok(!clearForPlayer(route,car,gate));
  stepShutter(route.personalGarage,gate,1.6);
  for(let z=garageStop.z;z>=lotZ;z-=.25)assert.ok(clearForPlayer(route,car,{x:lotX,z}));
  assert.equal(clearForPlayer(route,car,cars[0]),false);
  assert.equal(garageVehicle(route,{x:cars[0].x+1.5,z:lotZ}),cars[0]);
  assert.equal(garageVehicle(route,{x:lotX,z:lotZ}),undefined);
});
test('Sức chứa 3, 6, 9 chỗ, xe không trùng và để trống ô đang lái ra',()=>{
  const p=initialProfile(),fleet=market(p).fleet;
  p.home='tile';p.homes.push('tile');
  p.owned=[p.vehicle,'coach','minibus','pro-fire','pro-ladder','pro-prime','pro-flatbed','pro-tractor','truck-c1','pro-citybus','vf3'];
  const route={objects:[],branchRails:[]};
  for(const count of [3,6,9]){
    p.estate={capacity:{tile:count}};
    prepareGarage(route,p,fleet);
    const {cars,obstacles,overflow}=route.personalGarage;
    assert.equal(overflow,10-count);
    assert.equal(new Set(cars.map(c=>c.vehicle.id)).size,count);
    for(const c of cars)for(const o of obstacles){
      if(o.footprint!==c.footprint)assert.ok(!overlapsFootprint(c.footprint,o.footprint),c.name+' / '+o.name);
    }
    prepareGarage(route,p,fleet,2);
    assert.equal(route.personalGarage.cars[1],null);
  }
});

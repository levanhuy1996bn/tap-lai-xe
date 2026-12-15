import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDat, generateDatExploration, newDatRun, resumeExploration } from '../src/dat.js';
import { datHour, setWorldHour } from '../src/dat-clock.js';
import { trafficDensity } from '../src/dat-traffic.js';
import { consumeEnergy, impactDamage, nearbyService, serviceVehicle } from '../src/game/living-world.js';
import { saveWorld, readWorld } from '../src/game/world-save.js';
import { DEFAULT_VEHICLE } from '../src/vehicles.js';

const route = generateDatExploration('hello');
test('services sit off asphalt, allow stopped vehicles only, persist with the world',()=>{
  assert.equal(new Set(route.places.map(p=>p.id)).size,route.places.length);
  for (const p of route.places) assert.ok(!route.pavement(p,{margin:1}));
  const run = newDatRun(route,DEFAULT_VEHICLE);
  const {car} = run;
  const energy = route.places.find(p=>p.kind==='energy');
  const garage = route.places.find(p=>p.kind==='garage');
  car.energy=0;
  car.damage=76;
  assert.equal(serviceVehicle(car,energy),false);
  Object.assign(car,{x:energy.stop.x,z:energy.stop.z,speed:2});
  assert.equal(serviceVehicle(car,energy),false);
  car.speed=0;
  assert.equal(nearbyService(car,route.places),energy);
  assert.ok(serviceVehicle(car,energy));
  assert.equal(car.energy,100);
  let json;
  const storage = {setItem:(_,s)=>{json=s;},getItem:()=>json};
  saveWorld(run,'fog',storage);
  const restored = resumeExploration(readWorld(storage),DEFAULT_VEHICLE);
  assert.deepEqual(restored.route.places,route.places);
  assert.equal(restored.car.damage,76);
  Object.assign(car,{x:garage.stop.x,z:garage.stop.z});
  assert.ok(serviceVehicle(car,garage));
  assert.equal(car.damage,0);
});
test('grade, speed and vehicle change energy use, impacts are debounced',()=>{
  const car={energy:100,datClock:0,speed:10,damage:0,vehicle:DEFAULT_VEHICLE,engineOn:true};
  const climb={...car}, truck={...car,vehicle:{commercial:true}};
  consumeEnergy(car,100,0);
  consumeEnergy(climb,100,10);
  consumeEnergy(truck,100,0);
  assert.ok(car.energy>climb.energy && car.energy>truck.energy);
  impactDamage(car,10);
  impactDamage(car,10);
  assert.equal(car.damage,23);
  car.datClock=2;
  impactDamage(car,25);
  assert.equal(car.damage,83);
});
test('empty vehicle cannot accelerate, time change preserves simulation ticks, traffic can resume',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE);
  const {car}=run;
  Object.assign(car,{energy:0,gear:'D',engineOn:true,handbrake:false,trafficQuality:'off'});
  setWorldHour(car,21);
  assert.equal(datHour(car),21);
  for(let i=0;i<120;i++) advanceDat(run,{throttle:true},1/120);
  assert.equal(car.speed,0);
  assert.ok(car.datTraffic.every(bot=>!bot.visible && !bot.footprint));
  setWorldHour(car,8);
  assert.equal(datHour(car),8);
  assert.ok(car.datClock>.99);
  car.trafficQuality='normal';
  advanceDat(run,{},1/120);
  assert.ok(car.datTraffic.some(bot=>bot.visible));
  assert.ok(trafficDensity('city',8,'normal')>trafficDensity('city',12,'normal'));
  assert.ok(trafficDensity('city',8,'normal')>trafficDensity('highlands',8,'normal'));
});

test('coastal and industrial scenery has navigable services and dry roads',()=>{
  const world=generateDatExploration('bien',['coast','industry']);
  assert.ok(world.places.some(p=>p.kind==='port'));
  assert.ok(world.places.some(p=>p.kind==='depot'));
  assert.ok(world.inBay({x:150,z:90}));
  assert.ok(world.terrainAt(150,90)<-.5);
  for (const p of world.places) {
    assert.ok(!world.inBay(p));
    assert.ok(world.pavement(p.stop));
  }
});

test('frontier traffic turns on paved lanes and retains nearby cars across a moving window',()=>{
  const run=newDatRun(route,DEFAULT_VEHICLE);
  const {car}=run;
  Object.assign(car,{x:-2000,z:-2000});
  advanceDat(run,{},1/120);
  assert.equal(car.blockCars.length,16);
  for(const bot of car.blockCars) {
    const {points}=bot.road;
    assert.ok(points.every(p=>run.route.pavement(p)));
    assert.ok(Math.hypot(points[0].x-points.at(-1).x,points[0].z-points.at(-1).z)<.001);
  }
  const previous = new Set(car.blockCars);
  car.x+=320;
  advanceDat(run,{},1/120);
  assert.equal(new Set(car.blockCars.map(b=>b.id)).size,16);
  assert.equal(car.blockCars.filter(b=>previous.has(b)).length,12);
  car.x-=320;
  advanceDat(run,{},1/120);
  assert.equal(new Set(car.blockCars.map(b=>b.id)).size,16);
  Object.assign(car,{x:10,z:2});
  advanceDat(run,{},1/120);
  assert.equal(car.blockCars.length,0);
});

import { readStamps, stampVisit } from '../src/game/discovery.js';
import { followingLimit } from '../src/game/block-traffic.js';
import { DAT_REGIONS } from '../src/dat-frontier.js';

test('regional stops respect selection and accept one local stamp per region only at rest',()=>{
  const saved = new Map();
  const storage = {getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
  for (const region of DAT_REGIONS) {
    const world = generateDatExploration('visit',[region]);
    const stops = world.places.filter(p=>p.region);
    assert.ok(stops.length && stops.every(p=>p.region===region && !world.pavement(p,{margin:1})));
    const p=stops[0];
    assert.equal(stampVisit({...p.stop,speed:4},p,storage),false);
    assert.equal(stampVisit({...p.stop,x:p.stop.x+50,speed:0},p,storage),false);
    for(let i=0;i<2;i++) assert.ok(stampVisit({...p.stop,speed:0},p,storage));
  }
  assert.deepEqual(readStamps(storage),DAT_REGIONS);
  assert.equal(saved.size,7);
});

test('branch traffic slows progressively on approach without braking for the opposite lane',()=>{
  const bot={at:0,speed:10,road:{length:100,points:[{at:0,x:0,z:0},{at:100,x:100,z:0}]}};
  const speed=(x,z=0,wet=false)=>followingLimit(bot,{x,z},wet);
  assert.equal(speed(7),0);
  assert.ok(speed(16)>0 && speed(16)<speed(22));
  assert.ok(speed(22,0,true)<speed(22));
  assert.equal(speed(12,3.1),Infinity);
});

test('city infill stays clear of roads, service stops and existing buildings',()=>{
  const world=generateDatExploration('street',['city']);
  const trees=world.objects.filter(o=>o.streetTree);
  assert.ok(trees.length>0);
  for(const tree of trees){
    assert.ok(!world.pavement(tree,{margin:1.95}));
    assert.ok(world.places.every(p=>Math.hypot(p.x-tree.x,p.z-tree.z)>=8));
  }
  const added=world.objects.filter(o=>o.frontage);
  assert.ok(added.length>0);
  for(const item of added){
    assert.equal(item.city,true);
    assert.ok(!world.pavement(item,{margin:5.8}));
    assert.ok(world.places.every(p=>Math.hypot(p.x-item.x,p.z-item.z)>=11));
    assert.ok(world.objects.every(o=>o===item || o.kind!=='building' ||
      Math.hypot(o.x-item.x,o.z-item.z)>10));
  }
});

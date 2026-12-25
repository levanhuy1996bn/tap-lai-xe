import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,advanceDat} from '../src/dat.js';
import {setWorldHour} from '../src/dat-clock.js';
import {pathPoint} from '../src/exam-layout.js';
import {advanceBlockCars} from '../src/game/block-traffic.js';
import {advanceNeighbors,crowdLimit} from '../src/game/neighbors.js';
import {guests,lakeLanes,lakeTrafficCount} from '../src/game/lake-life.js';
import {soundPlace,venueMusic} from '../src/game/street-audio.js';
import {overlapsFootprint,carFootprint} from '../src/driving.js';

const route=generateDatExploration('sen-life',['city']);
test('Hồ Sen schedules park exercise, rain shelter and nightlife across midnight',()=>{
  assert.ok(guests('garden',7)>guests('garden',12));
  assert.equal(guests('garden',7,true),0);
  assert.ok(guests('mall',18)>guests('mall',15));
  assert.equal(guests('bar',2),0);
  const {car}=newDatRun(route);
  Object.assign(car,{x:-302,z:252,trafficQuality:'low'});
  setWorldHour(car,21);
  advanceNeighbors(route,car,.1,false);
  assert.ok(car.neighbors.length<=crowdLimit.low);
  assert.ok(car.neighbors.some(n=>n.job.role==='host'));
  assert.equal(soundPlace(route,car,21).type,'bar');
  assert.equal(venueMusic('bar',0),'dance');
  assert.equal(venueMusic('bar',3),undefined);
  assert.equal(venueMusic('karaoke',21),'chill');
  assert.equal(soundPlace(route,car,3),null);
  advanceNeighbors(route,car,.1,true);
  assert.deepEqual(car.neighbors,[]);
});

test('Hồ Sen walkers keep separation while turning on the promenade and at the lake',()=>{
  const {car}=newDatRun(route);
  Object.assign(car,{x:-478,z:252,trafficQuality:'ultra'});
  setWorldHour(car,7);
  for(let i=0;i<220;i++){
    car.datClock+=.1;
    advanceNeighbors(route,car,.1,false);
    const people=car.neighbors.filter(n=>n.site.lake);
    assert.ok(people.some(n=>n.mobile));
    for(const [index,{pose}] of people.entries())for(const {pose:p} of people.slice(index+1)){
      assert.ok(Math.hypot(pose.x-p.x,pose.z-p.z)>.72);
    }
  }
});

test('Hồ Sen rush hour loops stay paved, clear the ambulance and respect traffic off',()=>{
  const run=newDatRun(route),car=run.car;
  Object.assign(car,{x:-478,z:266,trafficQuality:'normal'});
  setWorldHour(car,7);
  advanceDat(run,{},1/60);
  const cars=car.blockCars.filter(b=>b.rank!==undefined);
  assert.equal(cars.filter(b=>b.visible).length,lakeTrafficCount(7,'normal'));
  assert.ok(lakeTrafficCount(7,'normal')>lakeTrafficCount(3,'normal'));
  assert.ok(lakeTrafficCount(7,'low')<lakeTrafficCount(7,'normal'));
  const walls=route.objects.filter(o=>o.kind==='district');
  for(const road of lakeLanes){
    const {vehicle}=cars.find(b=>b.road===road);
    for(let i=0;i<road.length;i++){
      const p=pathPoint(road,i);
      assert.ok(route.pavement(p));
      const body=carFootprint({...p,yaw:-p.angle-Math.PI/2,vehicle});
      assert.ok(!walls.some(o=>overlapsFootprint(body,o.footprint)));
    }
  }
  car.datTraffic=[];
  for(let i=0;i<1600;i++){
    advanceBlockCars(run.route,car,.05,false);
    for(const [j,b] of cars.entries())for(const other of cars.slice(j+1)){
      assert.ok(!overlapsFootprint(b.footprint,other.footprint));
    }
  }
  assert.ok(cars.every(b=>b.travel>350));
  const van=cars.find(b=>b.vehicle.emergency);
  assert.ok(van.travel>van.road.length);
  car.trafficQuality='off';
  advanceBlockCars(run.route,car,.05,false);
  assert.ok(cars.every(b=>!b.visible&&!b.footprint));
});

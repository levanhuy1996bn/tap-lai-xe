import test from 'node:test';
import assert from 'node:assert/strict';
import {activities,advanceNeighbors,crowdLimit} from '../src/game/neighbors.js';
import {bumpWalker,walkerFootprint} from '../src/dat-impact.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {generateDatExploration} from '../src/dat.js';
import {overlapsFootprint} from '../src/driving.js';

const park={id:'a',x:0,z:0,angle:0,court:true};
const route={parks:[park],objects:[],places:[],branchRails:[],ridges:[],
  bounds:{left:-80,right:80,top:-80,bottom:80},heightAt:()=>0};
const driver=()=>({x:0,z:14,yaw:0,datClock:0,datStartedAt:10*3600000,
  datWalkers:new Map(),datTraffic:[],trafficQuality:'low',drivingWeather:'clear'});
const dt=1/120;

test('neighborhood schedules follow time, shelter and facilities',()=>{
  assert.deepEqual(activities(park,17,'clear').map(j=>j.role),['jog','rest','dogWalker','child','child','basketball','exercise']);
  assert.equal(activities({...park,court:false},12,'clear').length,4);
  assert.deepEqual(activities(park,20,'clear').map(j=>j.role),['jog','rest','dogWalker','basketball','exercise']);
  assert.equal(activities(park,21,'clear').length,0);
  assert.equal(activities(park,17,'rain').length,0);
  assert.equal(activities({type:'walk'},17,'snow').length,0);
  assert.equal(activities({type:'market'},19,'clear').length,0);
  assert.equal(activities({type:'cafe'},10,'rain').length,3);
});

test('runner waits for player, resumes and reacts to vehicle contact',()=>{
  const car=driver();
  advanceNeighbors(route,car,dt,false);
  const runner=car.neighbors[0];
  const pose={...runner.pose};
  assert.equal(clearForPlayer(route,car,pose),false);
  car.onFoot={...pose,z:pose.z+.6};
  advanceNeighbors(route,car,dt,false);
  assert.deepEqual(runner.pose,pose);
  car.onFoot=null;
  advanceNeighbors(route,car,dt,false);
  assert.ok(runner.pose.z>pose.z);
  bumpWalker(runner,{x:1,z:0},3);
  advanceNeighbors(route,car,dt,false);
  assert.ok(runner.reaction.age>0);
});

test('crowds respect quality, distance and multiplayer',()=>{
  const car=driver();
  const world={...route,cityLots:[-24,24].map(x=>({...park,type:'market',id:String(x),x}))};
  advanceNeighbors(world,car,dt,false);
  assert.equal(car.neighbors.length,crowdLimit.low);
  advanceNeighbors(world,car,dt,true);
  assert.equal(car.neighbors.length,0);
  advanceNeighbors(world,car,dt,false);
  assert.ok(car.neighbors.length);
  car.x=200;
  car.datClock++;
  advanceNeighbors(world,car,dt,false);
  assert.equal(car.neighbors.length,0);
});

test('standing residents clear scenery in generated city',()=>{
  const world=generateDatExploration('spring',['city']);
  for(const site of [world.parks[0],...['market','walk','cafe'].map(type=>world.cityLots.find(l=>l.type===type))]){
    const car={...driver(),x:site.x,z:site.z+10};
    advanceNeighbors(world,car,dt,false);
    const group=car.neighbors.filter(n=>n.site===site);
    assert.equal(group.length,activities(site,17,'clear').length);
    for(const n of group){
      if(['rest','coffee'].includes(n.job.role))continue;
      const box=walkerFootprint(n.pose);
      assert.ok(!world.objects.some(o=>o.footprint&&overlapsFootprint(box,o.footprint)),n.id);
    }
  }
});

test('school, library, parking and lunch schedules leave the playable bay free',()=>{
  const count=(type,hour)=>activities({type},hour,'clear').length;
  assert.equal(count('school',7),4);
  assert.equal(count('school',10),0);
  assert.equal(count('library',10),2);
  assert.equal(count('library',20),0);
  for(const type of ['market','cafe'])assert.ok(count(type,9)>count(type,13));
  const lot={kind:'lot',id:'lot',x:0,z:0,angle:0};
  const car=driver();
  advanceNeighbors({...route,parks:[],places:[lot]},car,dt,false);
  assert.ok(car.neighbors.length);
  for(const n of car.neighbors)assert.ok(Math.abs(n.pose.x)>1.6);
});

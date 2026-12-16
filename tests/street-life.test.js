import test from 'node:test';
import assert from 'node:assert/strict';
import { passengerGap,localWeather } from '../src/game/street-life.js';
import { DAT_CARS } from '../src/dat-vehicle-types.js';
import { generateDatExploration, newDatRun } from '../src/dat.js';
import { saveWorld,readWorld } from '../src/game/world-save.js';
import { DEFAULT_VEHICLE } from '../src/vehicles.js';
import { advanceDatTraffic } from '../src/dat-traffic.js';

test('local fronts follow drive time and region, automatic mode survives save',()=>{
  assert.equal(localWeather('coast','city',89),'clear');
  assert.equal(localWeather('coast','desert',90),'fog');
  const types = new Set(Array.from({length:30},(_,i)=>localWeather('wet','highlands',90+i*180)));
  assert.deepEqual(types,new Set(['rain','fog','snow']));
  const run=newDatRun(generateDatExploration('coast',['city']),DEFAULT_VEHICLE);
  let value;
  const storage={setItem:(_,v)=>{value=v;},getItem:()=>value};
  assert.ok(saveWorld(run,'auto',storage));
  assert.equal(readWorld(storage).weather,'auto');
});

test('taxis stop once, on the correct side, before moving off',()=>{
  const vehicle=DAT_CARS.find(v=>v.id==='dat-mpv');
  const bot={vehicle,direction:-1,at:100+vehicle.wheelbase/2,speed:0};
  const stop={id:'park',direction:1,stop:{at:100},kind:'parking'};
  assert.equal(passengerGap(bot,[stop],3),Infinity);
  stop.direction=-1;
  assert.equal(passengerGap(bot,[stop],3),0);
  assert.equal(passengerGap(bot,[stop],5),0);
  assert.equal(passengerGap(bot,[stop],6),Infinity);
});

test('bus brakes for a generated stop and resumes after boarding',()=>{
  const route=generateDatExploration('street',['city']);
  const p=route.places.find(p=>p.kind==='station');
  assert.ok(p);
  const vehicle=DAT_CARS.find(v=>v.id==='dat-bus');
  const bot={vehicle,direction:p.direction,at:p.stop.at-p.direction*32,speed:8,active:true,cruising:9,outerLane:true,travel:0,densityRank:0};
  const {car}=newDatRun(route,DEFAULT_VEHICLE);
  Object.assign(car,{datTraffic:[bot],datWalkers:new Map(),x:-200,z:-200});
  route.junctions=[];
  let waited=0;
  for(let i=0;i<120*16;i++){
    car.datClock=i/120;
    advanceDatTraffic(route,car,0,1/120);
    if(bot.speed===0 && bot.lastStop===p.id) waited++;
  }
  assert.ok(waited>=580 && waited<=620, 'waited '+waited);
  assert.ok((bot.at-p.stop.at)*p.direction>5);
});

import { passengerMotion, rushLevel, streetHours } from '../src/game/street-life.js';
import { trafficDensity } from '../src/dat-traffic.js';
import { overlapsFootprint,rectangleFootprint } from '../src/driving.js';

test('market closes at midday and night, shops stay open later',()=>{
  assert.equal(streetHours('market',8).open,true);
  assert.equal(streetHours('market',12).open,false);
  assert.equal(streetHours('market',16).open,true);
  assert.equal(streetHours('market',19).open,false);
  assert.equal(streetHours('shop',22).open,true);
  assert.equal(streetHours('shop',23).open,false);
  assert.equal(rushLevel(6.75),.5);
  for(const biome of ['industry','plains','city']){
    assert.ok(trafficDensity(biome,17,'normal')>trafficDensity(biome,12,'normal'));
    assert.ok(trafficDensity(biome,12,'normal')>trafficDensity(biome,2,'normal'));
  }
});
test('passengers leave first and board before the bus or taxi departs',()=>{
  for(const duration of [3,5]){
    assert.ok(passengerMotion(.2*duration,duration,true).moving);
    assert.ok(!passengerMotion(.2*duration,duration,false).moving);
    assert.ok(!passengerMotion(.7*duration,duration,true).visible);
    assert.ok(passengerMotion(.7*duration,duration,false).moving);
    assert.ok(!passengerMotion(duration,duration,false).visible);
  }
});
test('rural and urban lots have reachable GPS targets and free middle bays',()=>{
  const world=generateDatExploration('vdo3',['city','industry','plains','coast']);
  for(const kind of ['market','shop','lot']){
    const sites=world.places.filter(p=>p.kind===kind);
    assert.ok(sites.length);
    for(const p of sites){
      assert.ok(world.pavement(p.stop));
      assert.ok(!world.pavement(p,{margin:1}));
      if(kind==='lot'){
        const parked=rectangleFootprint(p.x,p.z,p.angle,1.9,4.8);
        assert.equal(p.obstacles.length,2);
        assert.ok(!p.obstacles.some(o=>overlapsFootprint(parked,o.footprint)));
      }
    }
  }
});

import { parkedInLot } from '../src/game/street-life.js';
test('the middle bay accepts a stopped car in both directions but not a protruding bumper',()=>{
  const place={x:40,z:19,kind:'lot',angle:.7};
  const vehicle=DEFAULT_VEHICLE;
  for(const yaw of [-.7,Math.PI-.7]){
    const mid=(vehicle.body.front+vehicle.body.rear)/2;
    const car={x:place.x-mid*Math.sin(yaw),z:place.z-mid*Math.cos(yaw),yaw,vehicle,speed:0};
    assert.ok(parkedInLot(car,place));
    assert.ok(!parkedInLot({...car,speed:1},place));
    assert.ok(!parkedInLot({...car,x:car.x+Math.sin(yaw),z:car.z+Math.cos(yaw)},place));
  }
});

import {priorityNearby,crossingSpeed} from '../src/game/traffic-decisions.js';
import {newDatTraffic} from '../src/dat-traffic.js';
import {path} from '../src/exam-layout.js';

test('only exploration dispatches an ambulance and same-direction traffic yields until clear',()=>{
  const van=DAT_CARS.find(v=>v.id==='dat-van');
  const road={main:path('dat',null,[[0,0],[300,0]]),wideRoad:true,
    trafficPlan:[{at:50,direction:1,vehicle:van,speed:12},{at:75,direction:1,vehicle:van,speed:8}]};
  assert.ok(newDatTraffic(road,0,false).every(b=>!b.vehicle.emergency));
  const [a,b]=newDatTraffic({...road,exploration:true},0,false);
  assert.ok(a.vehicle.emergency&&!b.vehicle.emergency);
  assert.ok(priorityNearby(b,[a]));
  assert.ok(!priorityNearby({...b,direction:-1},[a]));
  assert.ok(!priorityNearby(b,[{...a,at:90}]));
  assert.ok(!priorityNearby(b,[{...a,active:false}]));
});
test('approach a busy crosswalk more slowly in rain and at rush hour',()=>{
  assert.ok(crossingSpeed(9,.8,true)<crossingSpeed(9,1,true));
  assert.ok(crossingSpeed(9,1,true)<crossingSpeed(9,1,false));
  assert.equal(crossingSpeed(-1,1,true),Infinity);
});

test('traffic signals before making way for 115 and stays put beside an occupied lane',()=>{
  const van=DAT_CARS.find(v=>v.id==='dat-van');
  for(const blocked of [false,true]){
    const route={main:path('dat',null,[[0,0],[420,0]]),wideRoad:true,exploration:true,
      junctions:[],townSections:[],objects:[],trafficPlan:[50,82,...(blocked?[84]:[])].map((at,i)=>({
        at,direction:1,vehicle:van,speed:10,cruising:10,outerLane:i===2
      }))};
    const car={x:0,z:15,yaw:0,speed:0,vehicle:DEFAULT_VEHICLE,datStartedAt:0,datClock:0,
      datTraffic:newDatTraffic(route,0,false),datWalkers:new Map()};
    const target=car.datTraffic[1];
    for(let i=0;i<120;i++){
      car.datClock=i/120;
      advanceDatTraffic(route,car,0,1/120);
      if(i===30){
        assert.equal(target.outerLane,false);
        if(!blocked)assert.equal(target.indicator,1);
      }
    }
    assert.equal(target.outerLane,!blocked);
  }
});

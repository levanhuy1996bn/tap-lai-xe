import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {parkCycle} from '../src/game/dealer.js';
import {requestTaxi,stepTaxi,boardTaxi,alightTaxi,taxiPlaces} from '../src/game/taxi-pickup.js';
import {cityAction} from '../src/game/city-actions.js';
import {booths,bays,northPoint,northTaxi,parkedBay} from '../src/game/north-center.js';
import {parkPoint} from '../src/game/parks.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {overlapsFootprint,rectangleFootprint} from '../src/driving.js';
import {roadGraph,snapDestination} from '../src/game/navigation.js';

const run=careerRun(initialProfile()),{car,route}=run;
const lot=route.cityLots.find(l=>l.north);
const old=route.cityLots.find(l=>l.id==='city/0/9');
parkCycle(car);
test('North Center keeps the garage, road, parking bays and entrances clear',()=>{
  assert.equal(route.objects.filter(o=>o.lotId===lot.id).length,6);
  const obstacles=[...route.objects,...route.branchRails,...route.personalGarage.obstacles];
  for(const o of obstacles)if(o.footprint&&o.lotId!==lot.id)assert.ok(!overlapsFootprint(lot.area,o.footprint),o.name);
  for(let z=1;z<=18;z+=.5)assert.ok(clearForPlayer(route,car,northPoint(0,z)));
  for(const [i,b] of bays.entries()){
    assert.equal(parkedBay({...b,speed:0}),i);
    for(let z=11.6;z<20;z++)assert.ok(clearForPlayer(route,car,b,false,rectangleFootprint(b.x,lot.z+z,Math.PI/2,5,2.1)));
  }
  const graph=roadGraph(route);
  for(const place of [lot,old])assert.ok(snapDestination(graph,place.stop.street));
});
test('all three malls open at 9 and close at 22, legacy sites remain accessible',()=>{
  for(const [point,zone] of [[parkPoint(old,0,3)], [{x:-367,z:260.8}],...booths.map(([zone,,x])=>[northPoint(x,1),zone])]){
    Object.assign(car.onFoot,point);
    for(const hour of [8,9,21,22]){
      car.datStartedAt=(hour-7)*3600000;car.datClock=0;
      const a=cityAction(route,car);
      assert.equal(a?.kind,'mall');
      assert.equal(a.zone,zone);
      assert.equal(a.open,hour>=9&&hour<22);
    }
  }
});
test('taxi boards at the mall and reaches the starter rental',()=>{
  assert.equal(taxiPlaces[5],northTaxi);
  Object.assign(car.onFoot,northTaxi);
  const step=n=>{for(let i=0;i<n;i++)stepTaxi(run,.05)};
  assert.equal(requestTaxi(run,5,0),null);
  const t=car.taxiPickup;
  step(250);
  assert.equal(t.status,'arrived');
  assert.ok(t.plan.gap<=7);
  assert.equal(boardTaxi(run,15000),'');
  step(1200);
  assert.equal(t.status,'stopped');
  alightTaxi(run);step(30);
  assert.equal(t.status,'payment');
  assert.ok(Math.hypot(car.onFoot.x-394,car.onFoot.z+113)<7);
});

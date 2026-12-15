import assert from 'node:assert/strict';
import test from 'node:test';
import {activityAt,incidentAt,regionalEvents,safeEvents,inFlood} from '../src/game/region-events.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {datPoint} from '../src/dat-geometry.js';
import {generateDatExploration,datRoadWidth,newDatRun,advanceDat} from '../src/dat.js';
import {fleet} from '../src/game/career.js';

test('daily windows, regional rotation and rain',()=>{
  assert.deepEqual([1,2,5,9.99,10,11.5,12,16,18,20].map(activityAt),
    ['night',null,'market','market',null,'school',null,'school','festival','night']);
  assert.equal(incidentAt('coast',13,'rain'),'flood');
  assert.equal(incidentAt('plains',1,'clear'),'herd');
  assert.equal(new Set([0,4,8,12,16].map(h=>incidentAt('city',h,'clear'))).size,5);
});
const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
const plan=(s,type)=>regionalEvents(route,datPoint(route.main,s.at+85),s.route.biome,'market',type,datRoadWidth);
test('all six sectors have a connected bypass and at most two events',()=>{
  const edges=roadGraph(route);
  for(const sector of route.sectors){
    const events=plan(sector,'works');
    assert.equal(events.length,2);
    const [hazard]=events,road=route.sideRoads[hazard.roadIndex];
    const a=datPoint(road,hazard.at-50),b=datPoint(road,hazard.at+50);
    const direct=navigate(edges,a,b);
    for(const [from,to] of [[a,b],[b,a]]){
      const path=navigate(edges,from,to,hazard);
      assert.equal(path.detour,'Công trường');
      assert.ok(path.metres>direct.metres);
    }
    assert.deepEqual(navigate(edges,a,b),direct);
  }
});
test('no spawn under player, no sudden swap and no dead-end GPS loss',()=>{
  const first=plan(route.sectors[0],'tree'),later=plan(route.sectors[0],'herd');
  const car={x:0,z:0,onFoot:first[0]};
  assert.ok(!safeEvents([],first,car).includes(first[0]));
  assert.equal(safeEvents(first,later,car)[0],first[0]);
  assert.equal(safeEvents(first,later,{x:0,z:0})[0],later[0]);
  const a={x:0,z:0},b={x:100,z:0};
  const edges=roadGraph({main:{points:[a,b]},sideRoads:[]});
  const gps=navigate(edges,a,b,{stop:{x:50,z:0,angle:0},name:'test'});
  assert.equal(gps.caution,'test');
  assert.equal(gps.metres,100);
});
test('flood drag stays inside rotated water bounds',()=>{
  const [water]=plan(route.sectors[0],'flood');
  assert.ok(inFlood(water,water));
  assert.ok(!inFlood({...water,z:water.z+10},water));
  function speed(wet){
    const run=newDatRun(route,fleet[0]);
    Object.assign(run.car,{x:water.x,z:water.z,yaw:-water.angle-Math.PI/2,gear:'D',speed:10,streetEvents:wet?[water]:[]});
    advanceDat(run,{},1/60);
    return run.car.speed;
  }
  assert.ok(speed(true)<speed(false));
});

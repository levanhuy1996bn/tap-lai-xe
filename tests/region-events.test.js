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
  const convoy={room:{sessionId:'a'},team:{members:[{id:'b'}]},peers:new Map([['b',first[0]]])};
  assert.ok(!safeEvents([],first,{x:0,z:0,convoy}).includes(first[0]));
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

import {rainLevel,floodDepth,waterDrag,crosswind,drift,sprayPower} from '../src/game/storm.js';
import {emission} from '../src/game/ride.js';

test('rain builds standing water, dry roads drain and clearance reduces drag',()=>{
  const level=rainLevel(0,.8,22);
  assert.ok(level>rainLevel(0,.4,22));
  assert.equal(rainLevel(level,0,45),0);
  assert.equal(rainLevel(level,1,25),1);
  const depth=floodDepth(level);
  assert.ok(depth>floodDepth(0));
  const drag=waterDrag(depth,{id:'bmw-330i'});
  assert.ok(drag>waterDrag(depth,{id:'xforce'}));
  assert.ok(drag<waterDrag(depth,{},true));
  assert.equal(emission({speed:-2,waterDepth:depth},'clear'),'spray');
  assert.ok(sprayPower(-9,depth)>sprayPower(3,depth));
  assert.ok(sprayPower(9,depth)>sprayPower(9,0));
});
test('gusts affect a moving truck and mounted rider more than a sedan',()=>{
  const car={vehicle:{},rainLevel:1,speed:18,yaw:0,datClock:1};
  const base=crosswind(car);
  assert.ok(base>0);
  assert.ok(crosswind({...car,vehicle:{commercial:true}})>base);
  const onFoot={yaw:0,bike:{speed:8}};
  assert.ok(crosswind({...car,onFoot})>base);
  assert.equal(crosswind({...car,speed:0}),0);
  assert.equal(crosswind({...car,rainLevel:0}),0);
  onFoot.bike.side=1;
  assert.equal(crosswind({...car,onFoot}),0);
  const p={x:0,z:0,yaw:Math.PI/2};
  drift(p,base,1);
  assert.ok(Math.abs(p.x)<1e-9&&p.z===-base);
});
test('storm closures span both lanes, detour or suppress an impossible route',()=>{
  const graph=roadGraph(route);
  for(const biome of ['highlands','industry']){
    const kind=incidentAt(biome,12,'rain');
    assert.equal(kind,biome==='highlands'?'slide':'tree');
    const [e]=plan(route.sectors[0],kind),road=route.sideRoads[e.roadIndex];
    assert.ok(e.closed&&e.footprint.halfWidth>=3.6);
    const a=datPoint(road,e.at-50),b=datPoint(road,e.at+50);
    assert.equal(navigate(graph,a,b,e).detour,e.name);
    const one=roadGraph({main:{points:[a,b]},sideRoads:[]});
    assert.deepEqual(navigate(one,a,b,e),{blocked:e.name});
  }
});

test('rain near the rockfall sign leaves a passing lane on the summit',()=>{
  const world=generateDatExploration('deo-may',['plains']);
  const [event]=regionalEvents(world,world.pass.warning,'highlands',null,'slide',datRoadWidth);
  assert.equal(world.sideRoads[event.roadIndex],world.pass.summit);
  assert.equal(event.closed,false);
  assert.ok(event.footprint&&event.span<world.pass.width(1480)*2);
  assert.equal(safeEvents([], [event],event).length,0);
});

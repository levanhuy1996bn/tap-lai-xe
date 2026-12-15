import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration} from '../src/dat.js';
import {navigate,roadGraph} from '../src/game/navigation.js';
import {regionalPlaces} from '../src/game/living-world.js';
import {crossesLane,passingDistance,queueSpeed} from '../src/game/traffic-decisions.js';

test('regional lots sit outside the road with a routable stop in every region',()=>{
  for(const [id,[label]] of Object.entries(regionalPlaces)){
    const route=generateDatExploration('village',[id]);
    const places=route.places.filter(p=>p.regional);
    assert.ok(places.length,id);
    const edges=roadGraph(route);
    for(const p of places){
      assert.equal(p.label,label);
      assert.equal(route.pavement(p,{margin:1}),false);
      assert.ok(navigate(edges,route.main.points[0],p.stop)?.metres>0,p.id);
      assert.equal(p.obstacles.length,id==='city'?3:1);
      assert.ok(!route.places.some(o=>o!==p&&Math.hypot(o.stop.x-p.stop.x,o.stop.z-p.stop.z)<30));
    }
  }
});

test('pedestrian prediction considers the full path and vehicle width',()=>{
  const walker={pose:{x:-2,z:0},ahead:{x:2,z:0}};
  assert.ok(crossesLane(walker,{x:0,z:0},.7));
  assert.ok(!crossesLane(walker,{x:0,z:2},.7));
  assert.ok(crossesLane(walker,{x:0,z:2},1.2));
});
test('passing needs longer sight distance with rain or a small speed advantage',()=>{
  const vehicle={body:{front:-3,rear:1},kind:'car'};
  const car={at:100,direction:-1,cruising:16,vehicle};
  const leader={at:84,speed:7,vehicle};
  const clear=passingDistance(car,leader,false);
  assert.ok(passingDistance(car,leader,true)>clear);
  assert.ok(passingDistance(car,{...leader,speed:14},false)>clear);
});
test('a stopped queue waits for room then starts without resetting the timer',()=>{
  const bot={vehicle:{kind:'car'},speed:0};
  assert.equal(queueSpeed(bot,0,0,0),0);
  assert.equal(queueSpeed(bot,1,.35,.2),0);
  assert.equal(queueSpeed(bot,5,2,.5),0);
  assert.equal(queueSpeed(bot,5,3,.8),5);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration} from '../src/dat.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {parkPoint} from '../src/game/parks.js';
import {roadGraph,snapDestination} from '../src/game/navigation.js';

test('city parks have walkable paths, solid furniture and road access',()=>{
  for(const seed of ['spring','long-bien']){
    const world=generateDatExploration(seed,['city']);
    assert.deepEqual(new Set(world.parks.map(p=>p.court)),new Set([true,false]));
    const graph=roadGraph(world);
    for(const p of world.parks){
      const props=world.objects.filter(o=>o.parkId===p.id);
      assert.ok(props.some(o=>o.name===(p.court?'trụ bóng rổ':'cầu trượt')));
      const area=rectangleFootprint(p.x,p.z,p.angle,26,20);
      assert.ok(!world.objects.some(o=>o.parkId!==p.id&&o.footprint&&overlapsFootprint(area,o.footprint)));
      assert.ok(world.places.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>=29));
      assert.ok(snapDestination(graph,p.stop) || snapDestination(graph,p.stop.approach));
      for(let z=-10;z<=10;z++){
        const pt=parkPoint(p,0,z);
        assert.ok(!props.some(o=>overlapsFootprint(o.footprint,rectangleFootprint(pt.x,pt.z,p.angle,.56,.56))));
        for(let x=-13;x<=13;x++)assert.ok(!world.pavement(parkPoint(p,x,z)));
      }
    }
  }
});
test('no city parks in the desert',()=>{
  assert.deepEqual(generateDatExploration('spring',['desert']).parks,[]);
});

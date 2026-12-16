import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration} from '../src/dat.js';
import {citySites} from '../src/game/city-lots.js';
import {overlapsFootprint,rectangleFootprint} from '../src/driving.js';
import {roadGraph,snapDestination} from '../src/game/navigation.js';

for(const seed of ['spring','long-bien']){
  test('urban lots keep roads, service points and pedestrian entrances clear · '+seed,()=>{
    const world=generateDatExploration(seed,['city']);
    const graph=roadGraph(world);
    const lots=world.cityLots;
    assert.deepEqual(new Set(lots.map(o=>o.type)),new Set(Object.keys(citySites)));
    assert.equal(new Set(lots.map(o=>o.id)).size,lots.length);
    for(const lot of lots){
      assert.ok(world.places.every(o=>Math.hypot(o.x-lot.x,o.z-lot.z)>=27));
      assert.ok(world.parks.every(o=>Math.hypot(o.x-lot.x,o.z-lot.z)>=31));
      assert.ok(snapDestination(graph,lot.stop.street));
      const foot=rectangleFootprint(lot.stop.x,lot.stop.z,lot.angle,.58,.58);
      assert.ok(world.objects.some(o=>o.lotId===lot.id));
      for(const o of [...world.objects,...world.branchRails]){
        if(!o.footprint)continue;
        assert.ok(!overlapsFootprint(foot,o.footprint),lot.id+' gate '+o.kind);
        assert.ok(!overlapsFootprint(lot.entry,o.footprint),lot.id+' path '+o.kind);
        if(o.lotId!==lot.id)assert.ok(!overlapsFootprint(lot.area,o.footprint),lot.id+' lot '+o.kind);
      }
    }
  });
}
test('no urban landmarks in rural exploration',()=>{
  assert.deepEqual(generateDatExploration('spring',['plains']).cityLots,[]);
});

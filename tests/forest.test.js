import test from 'node:test';
import assert from 'node:assert/strict';
import {forestFloor,broadleaf} from '../src/game/forest.js';
import {forestShapes} from '../src/forest-shapes.js';
import {landscapePatch} from '../src/dat-landscape.js';

const hills={seed:'pine',sectors:[{x:0,route:{biome:'highlands'}}],
  pavement:({x},{margin})=>Math.abs(x-16)<3+margin,
  heightAt:()=>1,terrainAt:(x,z)=>z<4?0:1};

test('forest layers repeat across detail changes and leave roads and low channels clear',()=>{
  const trees=landscapePatch(hills,0,0);
  const found=new Set();
  for(let j=0;j<4;j++){
    const patch=forestFloor(hills,0,j);
    assert.deepEqual(forestFloor(hills,0,j),patch);
    for(const [type,items] of Object.entries(patch)){
      for(const item of items){
        found.add(type);
        assert.ok(item.z>=4&&Math.abs(item.x-16)>4);
        assert.ok(item.y<1&&item.scale>0);
      }
    }
  }
  assert.equal(found.size,3);
  assert.deepEqual(landscapePatch(hills,0,0,false),trees);
  assert.deepEqual(trees.pines.map(broadleaf),landscapePatch(hills,0,0,false).pines.map(broadleaf));
});

test('understory avoids water and other biomes',()=>{
  const empty={grass:[],shrubs:[],bamboo:[]};
  assert.deepEqual(forestFloor({...hills,sectors:[{x:0,route:{biome:'steppe'}}]},0,0),empty);
  assert.deepEqual(forestFloor({...hills,pass:{water:()=>({distance:2})}},1,-47),empty);
});

test('forest batches have finite geometry and distant trees keep a grounded silhouette',()=>{
  const shapes=forestShapes();
  for(const g of Object.values(shapes)){
    if(g.isBufferGeometry){
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
      g.computeBoundingBox();
      assert.ok(g.boundingBox.max.y>0);
    }
    g.dispose();
  }
  assert.ok(shapes.farBroad.boundingBox.min.y<=0);
  assert.ok(shapes.farBroad.attributes.position.count<shapes.broad.attributes.position.count);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneIndex,visibleItems,roadBatches,roadRange,sceneCell,sceneWindow,streetGroups} from '../src/game/scenery-window.js';
import {datPavementIndex} from '../src/dat-streets.js';
import {locationOnPath} from '../src/exam-layout.js';

test('scenery window covers the fog horizon even at negative cell edges',()=>{
  for(const x of [-160.1,-80,-.01,0,79.99,5000]){
    const area=sceneWindow(sceneCell(x),sceneCell(-x));
    assert.equal(area.ids.size,49);
    for(const dx of [-220,0,220])for(const dz of [-220,0,220]){
      const point={x:x+dx,z:-x+dz};
      assert.ok(area.contains(point));
      assert.ok(area.ids.has(sceneCell(point.x)+','+sceneCell(point.z)));
    }
    assert.ok(!area.contains({x:x+400,z:-x}));
  }
});

test('street groups include long walks through a cell and signals without paths',()=>{
  const route={junctions:[{lights:[{x:30,z:80}],people:[{}]}],
    villageWalking:[{lights:[],people:[{path:{points:[{x:-800,z:0},{x:800,z:0}]}}]}]};
  const groups=streetGroups(route);
  assert.deepEqual(groups.filter(sceneWindow(0,0).intersects).map(g=>g.index),[0,1]);
  assert.equal(groups.filter(sceneWindow(30,30).intersects).length,0);
});

test('road range keeps both legs of a hairpin, partial tail batches and distant teleports',()=>{
  const positions=new Float32Array([0,0,0, 600,1,0, 10,0,10, 1200,0,10]);
  const stride=256*6;
  const indices=new Uint32Array(3*stride+6);
  for(let i=0;i<indices.length;i++)indices[i]=Math.floor(i/stride);
  const batches=roadBatches(positions,indices);
  assert.deepEqual(roadRange(batches,0,0),{start:0,count:3*stride});
  assert.deepEqual(roadRange(batches,1200,0),{start:3*stride,count:6});
  assert.deepEqual(roadRange(batches,0,1000),{start:0,count:0});
  assert.deepEqual(roadRange([],0,0),{start:0,count:0});
});

test('pavement cell cache respects surface, ignore, margins and flat ends on every query',()=>{
  const road={width:3,kind:'trail',points:[{x:-40,z:0,at:0},{x:16,z:0,at:56}]};
  const check=datPavementIndex({sideRoads:[road]},null);
  const edge={x:-1,z:3};
  assert.ok(!check(edge));
  assert.ok(check(edge,{margin:.1}));
  assert.ok(!check(edge,{margin:.1,ignore:road}));
  assert.ok(!check(edge,{margin:.1,surface:'paved'}));
  assert.ok(!check(edge,{margin:-4}));
  assert.ok(check({x:17,z:0}));
  assert.ok(!check({x:17,z:0},{flatEnds:true}));
  assert.ok(!check({x:-500,z:0}));
  assert.ok(check({x:-33,z:0}));
});

test('projection preserves near filters and chooses the first equidistant segment',()=>{
  const path={points:[{x:0,z:0,at:0},{x:40,z:0,at:40},{x:0,z:0,at:80}]};
  const p={x:8,z:6};
  assert.deepEqual(locationOnPath(path,p),{at:8,distance:6});
  assert.deepEqual(locationOnPath(path,p,72),{at:72,distance:6});
  assert.deepEqual(locationOnPath(path,p,100),{at:0,distance:Infinity});
});

test('indexed kerbs match a full scan through cell boundaries and teleports',()=>{
  const items=Array.from({length:12000},(_,i)=>({x:i*2-5000,z:(i%21-10)*80}));
  const cells=sceneIndex(items);
  for(const col of [-64,-2,0,9,201,900]){
    const area=sceneWindow(col,0);
    const visible=visibleItems(cells,area);
    assert.equal(visible.length,items.filter(area.contains).length);
    assert.deepEqual(new Set(visible),new Set(items.filter(area.contains)));
  }
});

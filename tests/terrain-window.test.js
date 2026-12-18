import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainWindow,TILE,STEP} from '../src/game/terrain-window.js';

test('terrain covers the full camera range across negative coordinates and cell boundaries',()=>{
  for(let x=-TILE;x<=TILE;x+=STEP)for(let z=-TILE;z<=TILE;z+=STEP){
    const view=terrainWindow({x,z});
    assert.equal(view.keys.size,view.tiles.length);
    assert.ok(view.tiles.length<25);
    for(const dx of [0,STEP-.01])for(const dz of [0,STEP-.01]){
      for(let angle=0;angle<Math.PI*2;angle+=.04){
        const left=Math.floor((x+dx+220*Math.cos(angle))/TILE)*TILE;
        const top=Math.floor((z+dz+220*Math.sin(angle))/TILE)*TILE;
        assert.ok(view.keys.has(left+','+top));
      }
    }
  }
});

test('normal streaming only builds distant tiles and prioritises the near ground',()=>{
  for(let x=-TILE;x<TILE;x+=STEP)for(let z=0;z<TILE;z+=STEP){
    const before=terrainWindow({x,z}),next=terrainWindow({x:x+STEP,z});
    assert.equal(next.tiles[0].distance,0);
    for(const tile of next.tiles)if(!before.keys.has(tile.key))assert.ok(tile.distance>=190);
  }
});

import {terrainGrid,terrainDetail} from '../src/game/terrain-grid.js';

test('Distant terrain keeps the exact near border, winding and full coverage',()=>{
  const close=terrainGrid(false),far=terrainGrid(true);
  function edges(g){
    const p=g.attributes.position;
    const result=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      if(Math.max(Math.abs(x),Math.abs(y))===TILE/2)result.push(x+','+y);
    }
    return result.sort();
  }
  assert.deepEqual(edges(close),edges(far));
  assert.ok(far.index.count<close.index.count/3);
  const p=far.attributes.position,ids=far.index.array;
  let area=0;
  for(let i=0;i<ids.length;i+=3){
    const [a,b,c]=ids.subarray(i,i+3);
    const twice=(p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))-(p.getX(c)-p.getX(a))*(p.getY(b)-p.getY(a));
    assert.ok(twice>0);
    area+=twice/2;
  }
  assert.equal(area,TILE*TILE);
  far.translate(10,5,0);
  assert.deepEqual(edges(terrainGrid(true)),edges(close));
});

test('A tile keeps its buffers when crossing the same detail threshold repeatedly',()=>{
  const near=terrainDetail({distance:60});
  assert.equal(terrainDetail({distance:90},near),near);
  const far=terrainDetail({distance:120},near);
  assert.equal(far.far,true);
  assert.equal(terrainDetail({distance:90},far),far);
  assert.equal(terrainDetail({distance:60},far).far,false);
});

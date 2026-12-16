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

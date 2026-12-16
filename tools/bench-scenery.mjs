// Run with node tools/bench-scenery.mjs. Microbenchmarks exclude initial route generation and GPU work.
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {sceneIndex,sceneWindow,visibleItems} from '../src/game/scenery-window.js';
import {generateDatExploration} from '../src/dat.js';
import {landscapePatch} from '../src/dat-landscape.js';
const measure=fn=>{
  fn();
  const ms=[];
  for(let i=0;i<7;i++){
    const t=performance.now();
    fn();
    ms.push(performance.now()-t);
  }
  return ms.sort((a,b)=>a-b)[3].toFixed(2);
};
const {kerbs}=generateDatExploration('vdo3',['city','industry','plains','coast']);
const index=sceneIndex(kerbs);
const areas=Array.from({length:60},(_,i)=>sceneWindow(i,0));
const scan=()=>areas.map(area=>kerbs.filter(area.contains).length);
const lookup=()=>areas.map(area=>visibleItems(index,area).length);
assert.deepEqual(scan(),lookup());
console.log('Kerbs',kerbs.length,'60 windows, median ms, scan',measure(scan),'indexed',measure(lookup));
const meadow=generateDatExploration('flowers',['steppe']);
function landscape(bloom){
  let count=0;
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
    const patch=landscapePatch(meadow,x,z,bloom);
    count+=patch.pines.length+patch.rocks.length;
  }
  return count;
}
assert.equal(landscape(true),landscape(false));
console.log('49 patches, median ms, full',measure(()=>landscape(true)),'reduced',measure(()=>landscape(false)));

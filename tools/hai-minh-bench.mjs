import {advance,departure,regionCache,routes,sample} from '../src/game/hai-minh-pilot.js';
import {buildRegion,inspectLeg,survey} from './hai-minh-survey.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const mode=process.argv[2];
const round=n=>Math.round(n*10)/10;
function measure(){
  const loads=[],heap=[],rounds=[];
  const memory=()=>{global.gc();return round(process.memoryUsage().heapUsed/1048576)};
  const base=memory();
  const cache=regionCache(mode,id=>{
    const start=performance.now(),w=buildRegion(id);
    loads.push(round(performance.now()-start));
    return w;
  });
  cache.enter(0);
  heap.push(memory());
  for(let lap=0;lap<2;lap++)for(const kind of Object.keys(routes))for(const reverse of [false,true]){
    let trip=departure(kind,reverse),swaps=0,restored=false;
    for(let tick=0;tick<10000&&trip.t<1;tick++){
      const previous=sample(kind,trip.t,reverse);
      trip=advance(trip,.1);
      const point=sample(kind,trip.t,reverse);
      if(point.region!==previous.region)swaps++;
      if(!restored&&trip.t>=.6){
        trip=JSON.parse(JSON.stringify(trip));
        assert.deepEqual(sample(trip.kind,trip.t,trip.reverse),point);
        restored=true;
      }
      const world=cache.enter(point.region);
      assert.equal(world.seed,point.region?'hai-minh':'vdo3');
      assert.ok(point.y>=world.terrainAt(point.localX,point.z));
      if(kind==='boat')assert.ok(world.inBay({x:point.localX,z:point.z}));
    }
    assert.equal(swaps,1);
    assert.equal(trip.t,1);
    assert.equal(sample(kind,1,reverse).region,Number(!reverse));
    assert.ok(restored);
    heap.push(memory());
    rounds.push([kind,reverse,cache.count()]);
  }
  return {mode,base,loads,heap,rounds};
}
if(mode){
  console.log(JSON.stringify(measure()));
}else{
  const results=['both','swap'].map(m=>JSON.parse(execFileSync(process.execPath,
    ['--expose-gc',fileURLToPath(import.meta.url),m],{encoding:'utf8'})));
  const worlds=[0,1].map(id=>{
    const world=buildRegion(id),{roadGrid,...report}=survey(world);
    const legs=Object.fromEntries(Object.keys(routes).map(kind=>[kind,inspectLeg(world,kind,id)]));
    return {...report,legs};
  });
  const output={node:process.version,results,worlds};
  writeFileSync(new URL('../docs/phase-64.1-2/results.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
  console.log(results.map(({mode,base,loads,heap})=>({mode,base,loads,heap})),worlds.map(w=>w.legs));
}

// CPU geometry construction only. Does not measure rendered frames.
import {cpus,totalmem} from 'node:os';
import {writeFileSync,mkdirSync} from 'node:fs';
import {BoxGeometry,InstancedMesh} from 'three';
import {frontages,populateBatch} from '../../src/sen-facades.js';
import {lakeBank} from '../../src/sen-ground.js';
import {frontageLevel,partLevel} from '../../src/game/scenery-detail.js';
import {shots} from './scenery-views.mjs';
import {pavementGeometry} from '../../src/sen-pavement.js';
import {streets,wheel} from '../../src/lake-geometry.js';
import {harborGeometry,freighterGeometry} from '../../src/harbor-model.js';
const result={date:new Date().toISOString(),node:process.version,cpu:cpus()[0].model,
  ramGiB:Math.round(totalmem()/2**30),runs:30,scenes:[]};
function streetGeometry(low){
  const {solid,panes,lit}=frontages();
  const [x,,z]=shots[0].eye,[ax,az]=shots[0].at;
  const details=solid.filter(partLevel);
  const nearby=details.filter(p=>partLevel(p)<=frontageLevel(
    Math.floor(p.x/16)*16+8,250,{x,z},{x:ax,z:az},low,-1));
  function batch(parts,max=parts.length){
    const mesh=new InstancedMesh(new BoxGeometry(),undefined,max);
    mesh.count=parts.length;
    populateBatch(mesh,parts);
    return mesh;
  }
  return [streets(),wheel(),lakeBank(),pavementGeometry(),batch(solid.filter(p=>!partLevel(p))),
    batch(nearby,details.length),batch(panes),batch(lit)];
}
for(const [name,make] of [['bac-thanh-ho-sen',()=>streetGeometry(false)],
    ['bac-thanh-ho-sen-low',()=>streetGeometry(true)],['hai-minh',()=>[harborGeometry(),freighterGeometry()]]]){
  const times=[];
  let triangles,bytes,rss=0;
  for(let i=-3;i<result.runs;i++){
    const start=performance.now();
    const parts=make();
    if(i>=0)times.push(performance.now()-start);
    rss=Math.max(rss,process.memoryUsage().rss);
    triangles=parts.reduce((s,g)=>s+(g.isInstancedMesh?g.count*g.geometry.index.count:(g.index?.count??g.attributes.position.count))/3,0);
    bytes=parts.reduce((s,g)=>s+Object.values(g.isInstancedMesh?{...g.geometry.attributes,index:g.geometry.index,matrix:g.instanceMatrix,color:g.instanceColor}:g.index?{...g.attributes,index:g.index}:g.attributes).reduce((n,a)=>n+a.array.byteLength,0),0);
    for(const g of parts){
      if(g.isInstancedMesh){g.geometry.dispose();g.material.dispose()}
      g.dispose();
    }
  }
  times.sort((a,b)=>a-b);
  result.scenes.push({name,triangles,bytes,medianMs:+((times[14]+times[15])/2).toFixed(2),
    p95Ms:+times[Math.ceil(.95*times.length)-1].toFixed(2),nodeRssMiB:+(rss/2**20).toFixed(1)});
}
console.log(result);
mkdirSync('test-results/scenery-83',{recursive:true});
writeFileSync('test-results/scenery-83/cpu.json',JSON.stringify(result,null,2)+'\n');

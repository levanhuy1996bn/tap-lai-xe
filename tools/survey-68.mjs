// Run against the complete career map, including objects installed after generation.
import {careerRun,initialProfile} from '../src/game/career.js';
import {clearForPlayer} from '../src/game/on-foot.js';
import {roadGraph,navigate} from '../src/game/navigation.js';
import {riverX,dockZ} from '../src/game/ferry.js';
import {landings,pierZ,shipLimits,lowBridge as b,channel,riverSample,waterY} from '../src/game/river-piers.js';

const {route,car}=careerRun(initialProfile());
const graph=roadGraph(route);
car.onFoot={};
for(const l of landings){
  const blocked=[];
  for(let d=55;d>=30.5;d-=.25)for(const offset of [-.65,0,.65]){
    const p={x:riverX+l.side*d,z:pierZ+offset};
    if(!clearForPlayer(route,car,p))blocked.push([d,offset]);
  }
  const gps=navigate(graph,{x:0,z:0},l.stop);
  console.log(l.label,{gps:gps?.metres,stop:l.stop,blocked:blocked.length,examples:blocked.slice(0,3)});
  if(!gps||blocked.length)process.exitCode=1;
}
const limits=[shipLimits(0),shipLimits(1)];
console.log('Ship z extents',limits);
const trees=Array.from({length:17},(_,i)=>-62+i*11).filter(offset=>Math.abs(offset)>=16);
for(const z of [460,480,490,498,pierZ,504,510,550]){
  const gap=Math.min(...limits.map(l=>Math.max(0,z-l.max,l.min-z)),Math.max(0,Math.abs(z-dockZ)-6.2));
  console.log({z,clearanceToTraffic:gap,treeGap:Math.min(...trees.map(offset=>Math.abs(z-dockZ-offset)))});
}
console.log('Low bridge',{height:b.deckY-b.slab/2-b.waterTop,width:b.pierSpacing-b.pierWidth,
  landGap:channel.start-b.z-b.waterLength/2});
for(let d=-30;d<=30;d+=5){
  const x=riverX+d;
  const sample=riverSample(x,pierZ);
  console.log({x,...sample,terrainDepth:waterY-route.terrainAt(x,pierZ)});
}

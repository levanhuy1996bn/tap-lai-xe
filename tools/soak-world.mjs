// node --expose-gc tools/soak-world.mjs. Accelerated world simulation, no WebGL.
import assert from 'node:assert/strict';
import {generateDatExploration,newDatRun,datPoint} from '../src/dat.js';
import {advanceDatTraffic} from '../src/dat-traffic.js';
import {sceneWindow,sceneIndex} from '../src/game/scenery-window.js';
import {terrainWindow} from '../src/game/terrain-window.js';
import {nextCell,batchCells} from '../src/game/streaming.js';
import * as parts from '../src/game/model-parts.js';
assert.ok(global.gc,'Run with --expose-gc');
const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
const {car}=newDatRun(route);
const objects=sceneIndex(route.objects);
let cell,area,ids=[],terrain,changes=0;
const samples=[],actors=new Set(),fps=20;
for(let frame=0;frame<=3600*fps;frame++){
  const seconds=frame/fps;
  const d=seconds*30%6000;
  const at=100+Math.min(d,6000-d);
  const p=datPoint(route.main,at,2);
  Object.assign(car,p,{speed:30,yaw:-p.angle+(d<3000?-1:1)*Math.PI/2,datClock:seconds});
  advanceDatTraffic(route,car,at,1/fps);
  const next=nextCell(car,cell);
  if(next!==cell){
    cell=next;area=sceneWindow(cell.x,cell.z);changes++;
    actors.clear();
    for(const bot of car.datTraffic)if(bot.visible)actors.add(parts.tyre);
    for(const npc of car.datWalkers.values())if(npc.pose)actors.add(parts.limb);
  }
  if(ids.length!==49)ids=batchCells(ids,area,car);
  else if(!ids.every(id=>area.ids.has(id)))ids=batchCells(ids,area,car);
  assert.ok(ids.length<=49&&actors.size<=2);
  if(frame%10===0)terrain=terrainWindow(car);
  if(frame%(fps*300)===0){
    global.gc();
    samples.push(process.memoryUsage().heapUsed/1048576);
    console.log(seconds/60,'min',samples.at(-1).toFixed(2),'MiB',terrain.tiles.length,'tiles',ids.reduce((n,id)=>n+(objects.get(id)?.length??0),0),'objects');
  }
}
console.log(changes,'cell transitions');
assert.ok(samples.at(-1)-samples[2]<8,'Retained heap grew by over 8 MiB after warmup');

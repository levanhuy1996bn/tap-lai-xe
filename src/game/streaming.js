import {CELL,sceneCell} from './scenery-window.js';

// Leave at least 200 m behind the car even after a sudden reversal.
export function ahead(p){
  const lead=Math.max(-32,Math.min(32,(p.speed||0)*1.4));
  if(!lead||!Number.isFinite(p.yaw))return p;
  return {x:p.x-Math.sin(p.yaw)*lead,z:p.z-Math.cos(p.yaw)*lead};
}
export function nextCell(p,last){
  const q=ahead(p);
  const axis=(v,old)=>old!=null&&v>=old*CELL-6&&v<(old+1)*CELL+6?old:sceneCell(v);
  const x=axis(q.x,last?.x),z=axis(q.z,last?.z);
  return last&&last.x===x&&last.z===z?last:{x,z};
}
// Mount the closest incoming cells first. A teleport has no fog buffer.
export function batchCells(previous,area,focus){
  const kept=previous.filter(id=>area.ids.has(id));
  if(!kept.length)return [...area.ids];
  const missing=[...area.ids].filter(id=>!previous.includes(id));
  if(!missing.length)return kept.length===previous.length?previous:kept;
  const q=ahead(focus);
  function distance(id){
    const [x,z]=id.split(',').map(Number);
    return Math.hypot((x+.5)*CELL-q.x,(z+.5)*CELL-q.z);
  }
  missing.sort((a,b)=>distance(a)-distance(b));
  return kept.concat(missing.slice(0,3));
}

import {lowerBound} from './traffic-order.js';
export {lowerBound};
const cache=new WeakMap();
export function nearJunction(rows,at,radius){
  const index=cache.get(rows)?.near;
  if(!index)return rows.some(j=>Math.abs(j.at-at)<radius);
  const i=lowerBound(index,at);
  return Math.abs(index[i]?.[0]-at)<radius||Math.abs(index[i-1]?.[0]-at)<radius;
}
export function stopRows(rows,direction){
  const index=cache.get(rows);
  return direction===1?index?.forward:index?.reverse;
}
export function prepareTraffic(rows){
  if(!rows?.length||cache.has(rows)||typeof Worker==='undefined')return;
  let worker;
  try{
    worker=new Worker(new URL('./traffic-index.worker.js',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>{cache.set(rows,data);worker.terminate()};
    worker.onerror=()=>worker.terminate();
    worker.postMessage(rows.map(({at,stopAt,reverseStopAt,crossingAt})=>({at,stopAt,reverseStopAt,crossingAt})));
    return ()=>worker.terminate();
  }catch{worker?.terminate()} // A blocked worker leaves the original scan active.
}

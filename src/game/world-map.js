// The city uses a Bắc Ninh anchor and metre offsets in the game world.
// Local x runs east, z runs south. This is a game projection, never device GPS.
import {places} from './atlas.js';
// Game metres. Both anchors sit on the same road graph as the vehicle.
export const cityStops={bn:{x:318.21448840644587,z:-104.05330050013754},hn:{x:-640,z:280}};
export const mapUnit=(places.hn.y-places.bn.y)/(cityStops.hn.z-cityStops.bn.z);
const eastUnit=(places.hn.x-places.bn.x)/(cityStops.hn.x-cityStops.bn.x);
export function cityAt(p){
  const dist=q=>Math.hypot(p.x-q.x,p.z-q.z);
  return p.x< -170&&dist(cityStops.hn)<dist(cityStops.bn)?'hn':'bn';
}
export const hub={x:places.bn.x,y:places.bn.y};
export const countryZoom=400*mapUnit/540;
export function projectWorld({x,z}){
 return {x:hub.x+(x-cityStops.bn.x)*eastUnit,y:hub.y+(z-cityStops.bn.z)*mapUnit};
}
export function worldPoint({x,y}){
 return {x:cityStops.bn.x+(x-hub.x)/eastUnit,z:cityStops.bn.z+(y-hub.y)/mapUnit};
}
export const mapTransform='translate('+cityStops.bn.x+' '+cityStops.bn.z+') scale('+1/eastUnit+' '+1/mapUnit+') translate('+-hub.x+' '+-hub.y+')';
export function worldView(zoom,car){
 const h=400/zoom;
 const w=(400/zoom)*(1.5-(1.5-510/540*mapUnit/eastUnit)*Math.max(0,2-zoom/countryZoom));
 const full=worldPoint({x:255,y:270});
 const t=Math.max(0,Math.min(1,2-zoom/countryZoom));
 return {w,h,x:car.x+(full.x-car.x)*t,z:car.z+(full.z-car.z)*t};
}
export function positionLabel(focus,region,spots){
 let near;
 for(const p of spots){
   const point=p.stop??p,label=p.name||p.label;
   if(!label)continue;
   const m=Math.hypot(point.x-focus.x,point.z-focus.z);
   if(m<(near?.m??Infinity))near={label,m};
 }
 return [region,near&&near.m<=1200?near.label+' · '+Math.round(near.m)+' m':null].filter(Boolean).join(' · ')||'Bắc Ninh';
}

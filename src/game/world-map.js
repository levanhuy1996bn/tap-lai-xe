// The city uses a Bắc Ninh anchor and metre offsets in the game world.
// Local x runs east, z runs south. This is a game projection, never device GPS.
import {places} from './atlas.js';
export const mapUnit=33/111320;
export const hub={x:places.bn.x,y:places.bn.y};
export const countryZoom=400*mapUnit/540;
export function projectWorld({x,z}){
 return {x:hub.x+x*mapUnit,y:hub.y+z*mapUnit};
}
export function worldPoint({x,y}){
 return {x:(x-hub.x)/mapUnit,z:(y-hub.y)/mapUnit};
}
export function worldView(zoom,car){
 const h=400/zoom;
 const w=(400/zoom)*(1.5-(1.5-510/540)*Math.max(0,2-zoom/countryZoom));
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

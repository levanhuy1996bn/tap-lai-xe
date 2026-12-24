import {places} from './atlas.js';

export const routes={hl:['cb','Cát Bà'],hp:['cb','Cát Bà'],rg:['pq','Phú Quốc'],sg:['cd','Côn Đảo']};
// Signed metres to the beach in the port's local frame. Both Cat Ba ports
// use the same contour and landing, independent of the mainland road angle.
function radius(id,a){
 return 26-Math.sin(a*3)*2.1-Math.sin(a*5)*(id==='cb'?2.4:1);
}
const aspect=id=>id==='pq'?.58:id==='cd'?.83:.72;
export function islandOutline(r){
 const id=routes[r.id][0];
 return Array.from({length:72},(_,i)=>{
   const a=i*Math.PI/36,d=radius(id,a);
   return r.point(190+d*Math.cos(a),6+d*Math.sin(a)/aspect(id));
 });
}
export function beach(r,x,f){
 const id=routes[r.id]?.[0];
 if(!id)return Infinity;
 const v=(f-6)*aspect(id);
 return Math.hypot(x-190,v)-radius(id,Math.atan2(v,x-190));
}
export function islandWalkable(r,x,f){
 if(x>=159&&x<=172&&Math.abs(f-6)<1.44)return true;
 if(beach(r,x,f)>-2)return false;
 if(x>196&&Math.abs(f-6)>10)return false;
 return !(Math.abs(x-186)<3.4&&Math.abs(f-17)<3.4);
}
export function atLanding(trip,p){
 const {x,f}=trip.r.local(p);
 return x<169&&Math.abs(f-6)<2;
}
export function passagePin(trip){
 if(!trip||trip.river)return;
 const from=places[trip.r.id],to=places[routes[trip.r.id][0]];
 const u=trip.phase==='island'?1:trip.phase==='return'?1-trip.elapsed/22:trip.elapsed/22;
 const t=u*u*(3-2*u);
 return {from:from.id,to:to.id,x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,name:t===1?to.name:from.name+' ↔ '+to.name};
}

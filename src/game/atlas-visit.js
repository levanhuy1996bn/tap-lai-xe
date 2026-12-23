import {fitLot,lotPrompt,stepLot,upperClear,setLocal} from './courtyard.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';

export function prepareVisits(state,sites){
 const homes=[];
 state.houses??=new Map();
 for(const site of sites){
   if(site.kind==='Tree'||site.kind==='Karst')continue;
   const key=site.x+':'+site.z;
   let lot=state.houses.get(key);
   if(!lot){
     lot={...site,gate:false,door:false};
     fitLot(lot);
     state.houses.set(key,lot);
   }
   site.lot=lot;
   homes.push(lot);
 }
 return homes;
}
export function closestHouse(state,length,side){
 let best=16,near;
 for(const lot of state.houses?.values()??[]){
   if(Math.sign(-lot.angle)!==side)continue;
   const d=Math.abs(state.s+lot.z);
   if(d<best&&-lot.z>=0&&-lot.z<length){best=d;near=lot}
 }
 return near;
}
export function arrive(lot){
 const p={distance:0,yaw:lot.angle,facing:lot.angle};
 setLocal(lot,p,0,4.83);
 return p;
}
export function moveVisitor(lot,p,keys,dt){
 if(p.lotClimb){stepLot(lot,p,Math.min(dt,.08));return}
 const dx=p.x-lot.x,dz=p.z-lot.z;
 let x=(dx*lot.c+dz*lot.s)/lot.scale[0],z=(-dx*lot.s+dz*lot.c)/lot.scale[2];
 const h=Number(!!keys.KeyD)-Number(!!keys.KeyA),v=Number(!!keys.KeyS)-Number(!!keys.KeyW);
 const d=Math.min(.06,dt)*1.75/Math.max(1,Math.hypot(h,v));
 p.moving=false;
 for(const [u,w] of [[h*d/lot.scale[0],0],[0,v*d/lot.scale[2]]]){
   if(!u&&!w)continue;
   const point={};
   setLocal(lot,point,x+u,z+w);
   const body=rectangleFootprint(point.x,point.z,0,.5,.5);
   const hits=wall=>overlapsFootprint(body,wall);
   if(p.lotUpper?!upperClear(x+u,z+w):Math.abs(x+u)>3.85||z+w>4.93||z+w< -3.14||
     lot.walls.some(hits)||(!lot.gate&&hits(lot.gateBox))||(!lot.door&&hits(lot.doorBox)))continue;
   x+=u;z+=w;Object.assign(p,point);
   p.moving=true;
 }
 if(p.moving){
   p.facing=lot.angle+Math.atan2(-h,-v);
   p.distance+=d*Math.hypot(h,v);p.stride=p.distance*5.3;
 }
 return lotPrompt(lot,x,z,p);
}

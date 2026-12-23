import {kiosks} from './trip-stops.js';
import {rectangleFootprint} from '../driving.js';
import {capacity} from './homes.js';
import {tuned} from './garage.js';
import {assigned} from './business.js';

// Level frontage between Bến Suối and the tiled house on the career map.
export const lotX=354,lotZ=-124;
export const garageStop={x:lotX,z:-104.0533,label:'Gara của tôi',garage:true};
export const garagePosts=[-20.7,-11.75,-2.7,2.7,11.75,20.7];
export const garageWalls=[[0,-6.1,49,.25],[-24.4,0,.22,12],[24.4,0,.22,12]];
export const bayXs=[-5,5,-9.5,9.5,-14,14,-18.5,18.5,-22.75];
function obstacle([dx,dz,w,d],name){
  const x=lotX+dx,z=lotZ+dz;
  return {x,z,name,footprint:rectangleFootprint(x,z,0,w,d)};
}
export function prepareGarage(route,p,fleet,departing=0){
  if(!route.personalGarage){
    const inLot=o=>Math.abs(o.x-lotX)<26&&o.z< -107&&o.z> -134;
    route.objects=route.objects.filter(o=>!inLot(o));
    route.branchRails=route.branchRails.filter(o=>!(Math.abs(o.x-lotX)<7&&Math.abs(o.z+108)<1.5));
  }
  const home=[p.home,...(p.homes??[])].find(h=>p.homes?.includes(h)&&!p.estate?.leases?.[h]);
  const count=capacity(p,home);
  const bays=Array(count).fill(null),other=[];
  for(const id of p.owned){
    if(id===p.vehicle||assigned(p,id))continue;
    const model=fleet.find(v=>v.id===id);
    if(!model)continue;
    const [site,n]=p.estate?.yard?.[id]?.split(':')??[];
    if(site===home&&n>0&&n<=count&&Number(n)!==departing)bays[n-1]=model;
    else other.push(model);
  }
  const obstacles=[...garageWalls,...garagePosts.map(x=>[x,6.06,.24,.22]),[0,-5.6,3.95,.84],[-7.25,14,.25,.25],[7.25,14,.25,.25]].map(w=>obstacle(w,'Gara'));
  if(route.seed==='vdo3')obstacles.push(...kiosks,{name:'Bến xe đô thị',x:397,z:-124,footprint:rectangleFootprint(397,-124,0,10.7,3.4)});
  const cars=bays.map((preferred,i)=>{
    if(i+1===departing)return null;
    const model=preferred??other.shift();
    if(!model)return null;
    const vehicle=tuned(model,p),b=vehicle.body;
    const item=obstacle([bayXs[i],0,b.halfWidth*2,b.rear-b.front],vehicle.label);
    obstacles.push(item);
    return {...item,vehicle,plate:p.plates?.[model.id]?.[0]??'VNL',slot:i+1};
  });
  const shutter=route.personalGarage?.shutter??{height:0,gate:obstacle([0,5.9,48.5,.13],'Cửa cuốn')};
  if(shutter.height<4.35)obstacles.push(shutter.gate);
  route.personalGarage={home,departing,cars,obstacles,shutter,overflow:other.length};
}
export function nearGarage(p){
  return Math.abs(p.x-lotX)<25&&p.z< -107&&p.z> -130;
}
export function garageVehicle(route,p){
  if(!p||p.bike||!nearGarage(p))return;
  let nearest,range=1.15;
  for(const v of route.personalGarage?.cars??[]){
    if(!v)continue;
    const gap=Math.hypot(Math.max(0,Math.abs(v.x-p.x)-v.footprint.halfLength),
      Math.max(0,Math.abs(v.z-p.z)-v.footprint.halfWidth));
    if(gap<range){nearest=v;range=gap}
  }
  return nearest;
}

// The gate uses simulation time so pausing freezes both the mesh and the collider.
export function stepShutter(lot,car,dt){
  if(!lot)return;
  const {shutter:s,obstacles}=lot;
  const sensed=p=>p&&Math.abs(p.x-lotX)<26&&p.z>lotZ-7&&p.z<lotZ+(s.height?19:17);
  const open=sensed(car.onFoot)||sensed(car.parkedCycle)||(!car.careerCycle&&sensed(car));
  if(!open&&!s.height)return;
  s.height=Math.max(0,Math.min(4.52,s.height+dt*(open?3.2:-1.9)));
  const index=obstacles.indexOf(s.gate);
  if(s.height>=4.35&&index>=0)obstacles.splice(index,1);
  if(s.height<4.35&&index<0)obstacles.push(s.gate);
}

import {parkCycle} from './dealer.js';
import {rectangleFootprint} from '../driving.js';
import {locationOnPath} from '../exam-layout.js';

export const taxiStorageKey=owner=>'vdo:taxi:1:'+(owner??'guest');
const roads=route=>[route.main,...route.sideRoads];
const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p.z);
const phases=['coming','blocked','arrived','opening','closing','moving','stopped','leaving','payment'];

// Store only route samples, not the road graph, traffic or any wallet data.
export function saveTaxi(storage,owner,{route,car},profile){
 const t=car.taxiPickup,p=car.onFoot;
 if(!p||!t||!phases.includes(t.status))return storage.removeItem(taxiStorageKey(owner));
 const {plan,line,drop,pan,...ride}=t;
 const {x,z,yaw,outfit,facing,distance}=p;
 const cycle=car.parkedCycle;
 const data={cycle:cycle&&{x:cycle.x,z:cycle.z,yaw:cycle.yaw},vehicle:profile.vehicle,revision:profile.revision,
   parked:{x:car.x,z:car.z,yaw:car.yaw},
   person:{x,z,yaw,outfit,facing,distance,ride:p.ride},
   taxi:{...ride,plan:{...plan,road:roads(route).indexOf(plan.road)},
     line:line&&{length:line.length,points:line.points.map(({x,z,at})=>({x,z,at}))}}};
 storage.setItem(taxiStorageKey(owner),JSON.stringify(data));
}

export function restoreTaxi(storage,owner,run,profile){
 const {route,car}=run;
 const raw=storage.getItem(taxiStorageKey(owner));
 if(!raw)return false;
 storage.removeItem(taxiStorageKey(owner));
 try{
   const {vehicle,revision,parked,person,cycle,taxi:t}=JSON.parse(raw);
   const bill=profile.driver_life?.taxi;
   if(vehicle!==profile.vehicle||profile.active||!point(person)||!point(parked)||
     !Number.isFinite(parked.yaw)||!phases.includes(t.status)||!point(t.plan.curb)||!point(t.to)||
     !['bike','taxi'].includes(t.seat)||!Number.isInteger(t.fare)||t.fare<7000)return false;
   if(typeof t.code!=='string'||!t.code||!Number.isFinite(person.yaw))return false;
   if(!!t.trip!==['opening','closing','moving','stopped','leaving'].includes(t.status))return false;
   if(t.status==='opening'&&(!point(t.start)||!point(t.entry)))return false;
   if(t.status==='arrived'&&!point(t.pose))return false;
   const paid=bill?.trip===t.code;
   if(paid?(bill.stars||t.status!=='payment'):(revision!==profile.revision||t.trip&&t.fare>profile.balance))return false;
   t.plan.road=roads(route)[t.plan.road];
   if(!t.plan.road||!(t.plan.at>=0&&t.plan.at<=t.plan.road.length))return false;
   if(t.trip||t.status==='payment'){
     const line=t.line;
     if(!point(t.pose)||!point(t.finish)||!Array.isArray(line?.points)||line.points.length<2||
       !(t.progress>=0&&t.progress<=line.length)||line.points.at(-1).at!==line.length||
       !line.points.every((p,i)=>point(p)&&Number.isFinite(p.at)&&(i?p.at>line.points[i-1].at:p.at===0)))return false;
   }
   person.moving=false;
   person.footprint=person.ride?null:rectangleFootprint(person.x,person.z,0,.56,.56);
   if(car.careerCycle&&!car.pedestrian){
     if(!point(cycle)||!Number.isFinite(cycle.yaw)||!car.onFoot?.bike)return false;
     Object.assign(car.onFoot,{x:cycle.x,z:cycle.z,yaw:cycle.yaw});
     if(!parkCycle(car))return false;
   }
   run.progress=locationOnPath(route.main,parked).at;
   Object.assign(car,parked,{speed:0,onFoot:person,taxiPickup:t});
   return true;
 }catch{return false}
}

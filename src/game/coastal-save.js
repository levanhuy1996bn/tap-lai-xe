import {regions,dockPoint} from './landscapes.js';
import {islandWalkable,routes} from './coast.js';
import {rectangleFootprint} from '../driving.js';

const pose=({x,z,yaw})=>({x,z,yaw});
const valid=p=>p&&[p.x,p.z,p.yaw].every(Number.isFinite);
export function coastSnapshot(car){
 const t=car.coastalTrip;
 if(!t||t.river||!car.onFoot)return null;
 return JSON.stringify({id:t.r.id,phase:t.phase,bags:t.bags,elapsed:t.elapsed,origin:t.origin,person:pose(car.onFoot),parked:pose(car)});
}
export function restoreCoast(car,raw,outfit){
 if(!raw||car.onFoot||car.coastalTrip)return false;
 let data;
 try{data=JSON.parse(raw)}catch{return false}
 if(!data)return false;
 const {id,phase,bags,elapsed,origin,person,parked}=data;
 const r=regions.find(p=>p.id===id&&routes[id]);
 if(!r||!['check','out','island','return'].includes(phase)||![0,1,2].includes(bags)||
    !Number.isFinite(elapsed)||elapsed<0||elapsed>22||![person,parked,origin].every(valid))return false;
 const dock=dockPoint(r),q=r.local(person);
 if(Math.hypot(origin.x-dock.x,origin.z-dock.z)>5||
    Math.abs(parked.x)>100000||Math.abs(parked.z)>100000)return false;
 if(phase==='island'){
   if(!islandWalkable(r,q.x,q.f))return false;
 }else if(phase==='check'?Math.hypot(origin.x-person.x,origin.z-person.z)>.1:q.x<5||q.x>170||Math.abs(q.f)>30)return false;
 Object.assign(car,pose(parked),{gear:'P',handbrake:true,speed:0});
 car.onFoot={...pose(person),facing:person.yaw,distance:0,moving:false,outfit,footprint:rectangleFootprint(person.x,person.z,0,.56,.56)};
 car.coastalTrip={r,phase,bags,elapsed,origin:pose(origin),river:false};
 return true;
}

import {locationOnPath} from '../exam-layout.js';
import {destinations as cityStops,corridorAt} from './intercity.js';
import {places} from './atlas.js';

function key(user,run,p){
  const {car,route}=run,life=p.driver_life??{};
  if(route.seed!=='vdo3'||p.active||(p.owned&&!p.owned.includes(p.vehicle))||car.vehicle.id!==p.vehicle||car.onFoot||car.careerCycle||
    life.tour||life.metroRide||life.railStaff||life.railRide||life.railDuty||life.airTrip||life.deck||
    life.river||life.skipper||life.skiff?.seat||life.parking||life.arrival===3||
    ['aboard','resting'].includes(life.ticket?.status))return;
  return positionKey(user,p.vehicle);
}
function positionKey(user,vehicle){
  return 'vdo:world-position:1:'+(user??'guest')+':'+vehicle;
}
function valid(route,{x,z,yaw}){
  const b=(route.corridor??route).bounds;
  return [x,z,yaw].every(Number.isFinite)&&Math.abs(yaw)<=1e6&&(x>=b.left&&x<=b.right&&z>=b.top&&z<=b.bottom||!!(route.national&&corridorAt({x,z},45)));
}
export function savePosition(storage,user,run,p,revision){
  const id=key(user,run,p);
  if(!id||!valid(run.route,run.car))return false;
  if(user&&Number.isSafeInteger(revision)){
    let previous;
    try{previous=JSON.parse(storage.getItem(id))}catch{}
    if(previous?.revision>revision)return false;
  }
  const {x,z,yaw}=run.car;
  storage.setItem(id,JSON.stringify({x,z,yaw,goal:run.worldDestination,revision}));
  return true;
}
export function restorePosition(storage,user,run,p,remote){
  const id=key(user,run,p);
  if(!id)return false;
  let pose;
  try{pose=JSON.parse(storage.getItem(id))}catch{/* Cloud copy may still be valid. */}
  if(remote?.pose&&(pose?.revision!==remote.revision||!valid(run.route,pose)))pose=remote.pose;
  if(!pose||!valid(run.route,pose))return false;
  const {x,z,yaw,goal}=pose,car=run.car;
  Object.assign(car,{x,z,yaw,speed:0,gear:'P',handbrake:true});
  run.progress=locationOnPath(run.route.main,car).at;
  if(car.datTraffic)car.datTraffic=car.datTraffic.filter(b=>Math.hypot(b.x-x,b.z-z)>18);
  if(Object.hasOwn(cityStops,goal)){
    run.worldDestination=goal;
    run.homeDestination={...cityStops[goal],cityId:goal,placeLabel:places[goal].name};
  }
  return true;
}

// Compare-and-swap revisions belong to one account and vehicle. Never replay a
// wallet change or merge profile fields into a location checkpoint.
export function positionSync(client,owner){
  let generation=0,revision=0,vehicle,last='',busy=false,blocked=false,warned=false;
  const call=async params=>{
    const {data,error}=await client.rpc('vdo_world_position',{p_owner:owner,p_vehicle:vehicle,...params})
      .abortSignal(AbortSignal.timeout(4500));
    if(error)throw error;
    return data;
  };
  return {
    async load(profile){
      const token=++generation;
      revision=0;last='';busy=blocked=warned=false;
      vehicle=undefined;
      if(profile.active)return;
      vehicle=profile.vehicle;
      busy=true;
      try{
        const data=await call({});
        if(token!==generation)return;
        revision=data.revision;
        if(data.pose){
          const {x,z,yaw,goal}=data.pose;
          last=JSON.stringify({x,z,yaw,goal});
        }
        return data;
      }catch{
        if(token!==generation)return;
        // Only retry against the last acknowledged revision for this vehicle.
        try{
          const previous=JSON.parse(globalThis.localStorage.getItem(positionKey(owner,vehicle)));
          if(Number.isSafeInteger(previous?.revision)&&previous.revision>=0)revision=previous.revision;
        }catch{/* No readable local checkpoint. */}
      }finally{if(token===generation)busy=false}
    },
    get writable(){return !blocked&&!busy},
    get vehicle(){return vehicle},
    get revision(){return revision},
    async push(run,profile){
      if(busy||blocked||profile.vehicle!==vehicle||!key(owner,run,profile)||!valid(run.route,run.car))return;
      const token=generation;
      const {x,z,yaw}=run.car;
      const pose={x,z,yaw,goal:run.worldDestination},encoded=JSON.stringify(pose);
      if(last===encoded)return;
      busy=true;
      try{
        const data=await call({p_revision:revision,p_pose:pose});
        if(token!==generation)return;
        revision=data.revision;
        last=encoded;
        warned=false;
      }catch(e){
        if(token!==generation)return;
        if(e.message==='Impossible position'){
          blocked=true;
          run.car.notice='Vị trí thay đổi quá nhanh. Tải lại để trở về mốc máy chủ.';
        }else if(e.message==='Stale position'){
          // An acknowledgement can be lost after the transaction commits.
          const current=await call({}).catch(()=>null);
          if(token!==generation)return;
          if(current?.revision===revision+1&&current.pose&&
             ['x','z','yaw','goal'].every(k=>(current.pose[k]??null)===(pose[k]??null))){
            revision=current.revision;last=encoded;warned=false;
            return;
          }
          blocked=true;
          run.car.notice='Vị trí đã đổi ở phiên khác. Tải lại để đồng bộ.';
        }else if(!warned){
          warned=true;
          run.car.notice='Chưa đồng bộ được vị trí với máy chủ.';
        }
      }finally{if(token===generation)busy=false}
    }
  };
}

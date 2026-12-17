export const services={dirt:'Rửa xe',tyres:'Thay lốp',pads:'Thay má phanh'};
const clamp=v=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):0;
export function condition(id){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(id))}catch{}
  return {dirt:clamp(saved?.dirt),tyres:clamp(saved?.tyres),pads:clamp(saved?.pads)};
}
export function saveCondition(id,state){
  try{localStorage.setItem(id,JSON.stringify(state));return true}catch{return false}
}
export function maintain(car,surface,weather,dt,braking){
  const s=car.condition;
  const km=Math.abs(car.speed)*dt/1000;
  const offroad=surface!=='paved';
  const dirt=clamp(dirtLevel(car)+km*(offroad?19:3)*(weather==='rain'?1.8:1));
  if(!s){car.dust=dirt;return}
  s.dirt=dirt;
  s.tyres=clamp(s.tyres+km*((offroad?3:1)+Math.min(1,Math.abs(car.lateralAcceleration??0)/6)));
  s.pads=clamp(s.pads+km*(braking?9:.15));
}
export function startCare(run,key){
  if(run.car.careerCycle||run.car.vehicle.serviceBus||run.car.condition)return run;
  run.car.condition=condition(key);
  run.car.careKey=key;
  return run;
}

export const dirtLevel=car=>clamp(car.condition?.dirt??car.dust);
export function cleanVehicle(car){
  if(car.condition)car.condition.dirt=0;
  car.dust=0;
  if(car.careKey&&saveCondition(car.careKey,car.condition))logService(car.careKey,'wash','dirt');
}

// Stop beside the sign on its side of the road. The pump itself is off the asphalt.
export function washBay(site){
  const nx=-Math.sin(site.angle)*site.direction,nz=Math.cos(site.angle)*site.direction;
  const offset=Math.max(1,site.width-1.5);
  return {x:site.stop.x+nx*offset,z:site.stop.z+nz*offset,nx,nz};
}
export function inWashBay(car,site){
  const {x,z,nx,nz}=washBay(site);
  const dx=car.x-x,dz=car.z-z;
  return Math.abs(dx*nx+dz*nz)<=.95&&Math.abs(dx*nz-dz*nx)<=5;
}

const work={...services,energy:'Nạp năng lượng',repair:'Sửa xe',wash:'Rửa xe',
  roadfix:'Sửa lưu động',tow:'Kéo xe',rescue:'Cứu hộ',fuel:'Nạp năng lượng',service:'Dịch vụ tại trạm'};
export function serviceName({action,kind}){
  return work[kind]??work[action]??'Bảo dưỡng';
}
export function localServices(key){
  try{
    const rows=JSON.parse(localStorage.getItem(key+':history'));
    if(Array.isArray(rows))return rows.filter(r=>r&&Number.isFinite(r.cost)&&Number.isFinite(Date.parse(r.stamp))).slice(0,20);
  }catch{}
  return [];
}
export function logService(key,action,kind,cost=0){
  if(!['care','wash','service','fuel','roadfix','tow','rescue'].includes(action))return;
  const row={action,kind,cost,stamp:new Date().toISOString()};
  try{
    localStorage.setItem(key+':history',JSON.stringify([row,...localServices(key)].slice(0,20)));
  }catch{} // Optional log must not undo an already saved service.
}

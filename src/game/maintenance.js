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
  if(car.careKey)saveCondition(car.careKey,car.condition);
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

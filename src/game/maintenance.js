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
  if(!s)return;
  const km=Math.abs(car.speed)*dt/1000;
  const offroad=surface!=='paved';
  s.dirt=clamp(s.dirt+km*(offroad?19:3)*(weather==='rain'?1.8:1));
  s.tyres=clamp(s.tyres+km*((offroad?3:1)+Math.min(1,Math.abs(car.lateralAcceleration??0)/6)));
  s.pads=clamp(s.pads+km*(braking?9:.15));
}
export function startCare(run,key){
  if(run.car.careerCycle||run.car.vehicle.serviceBus||run.car.condition)return run;
  run.car.condition=condition(key);
  run.car.careKey=key;
  return run;
}

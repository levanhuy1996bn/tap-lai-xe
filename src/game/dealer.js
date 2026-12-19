import {rectangleFootprint,worldPoint} from '../driving.js';

export function closestDealer(route,car){
  const p=car.onFoot??car;
  const distance=s=>Math.hypot(s.stop.x-p.x,s.stop.z-p.z);
  return route.places.filter(s=>s.kind==='showroom').sort((a,b)=>distance(a)-distance(b))[0];
}
export function atDealer(run){
  if(!run)return false;
  const {car,route}=run,p=car.onFoot??car;
  const site=closestDealer(route,car);
  return !!site&&Math.abs(p.bike?.speed??car.speed)<.1&&Math.hypot(site.stop.x-p.x,site.stop.z-p.z)<site.width+6;
}

// Showroom coordinates are measured from the middle of the storefront, +Z towards the road.
export function dealerPoint(site,x,z){
  const c=Math.cos(site.angle),s=Math.sin(site.angle);
  return {x:site.x+(x-3)*c-z*s,z:site.z+(x-3)*s+z*c};
}
export function showroomPosition(site,p){
  const c=Math.cos(site.angle),s=Math.sin(site.angle);
  return {x:(p.x-site.x)*c+(p.z-site.z)*s+3,z:(p.z-site.z)*c-(p.x-site.x)*s};
}
export function atCounter(run){
  const p=run?.car.onFoot;
  if(!p||p.bike||!atDealer(run))return false;
  const site=closestDealer(run.route,run.car);
  const {x,z}=showroomPosition(site,p);
  return x>-3.45&&x< -1.36&&z<-.47&&z> -2.45;
}
export function parkCycle(car,clear){
  const p=car.onFoot;
  if(!p?.bike||Math.abs(p.bike.speed)>.08||p.bike.passenger)return false;
  const model=p.bike.vehicle.body;
  const side=p.bike.side||-1;
  const point=clear?[side,-side].map(sign=>worldPoint(p,sign*(model.halfWidth+.54),0)).find(clear):p;
  if(!point){
    car.notice='Hãy dựng xe ở chỗ rộng hơn.';
    return false;
  }
  car.parkedCycle=p;
  p.footprint=rectangleFootprint(p.x,p.z,-p.yaw-Math.PI/2,model.rear-model.front,model.halfWidth*2);
  car.onFoot={...p,...point,bike:null,moving:false,footprint:rectangleFootprint(point.x,point.z,0,.56,.56)};
  return true;
}
export function mountCycle(car){
  const p=car.onFoot,b=car.parkedCycle;
  if(!b||Math.hypot(p.x-b.x,p.z-b.z)>1.7)return false;
  b.bike.side=0;
  b.bike.held=true;
  car.onFoot=b;
  delete car.parkedCycle;
  return true;
}

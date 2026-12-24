import {navigate} from './navigation.js';
import {rangeScale,tripEnergy} from './living-world.js';

// Estimate along the GPS polyline at 54 km/h, allowing for uphill travel,
// entry to the forecourt and a 20% margin for speed and extra manoeuvres.
export function nearestFuel(route,graph,car,hazard,limits){
  if(!graph?.length)return null;
  const distance=p=>Math.hypot(p.stop.x-car.x,p.stop.z-car.z);
  const stations=route.places.filter(p=>p.kind==='energy').sort((a,b)=>distance(a)-distance(b));
  let best=null;
  for(const site of stations){
    if(best&&distance(site)>best.metres)break;
    const path=navigate(graph,car,site.stop,hazard,limits);
    if(!path||path.blocked||best&&path.metres>=best.metres)continue;
    best={site,metres:path.metres,points:path.points};
  }
  if(!best)return null;
  let metres=best.metres,previous=car,climb=0,last=route.heightAt(car.x,car.z);
  for(const point of best.points){
    const y=route.heightAt(point.x,point.z);
    const scale=rangeScale(route,point);
    metres-=(1-scale)*Math.hypot(point.x-previous.x,point.z-previous.z);
    previous=point;
    climb+=scale*Math.max(0,y-last);
    last=y;
  }
  const required=1.2*tripEnergy(car,metres+30,climb,15);
  return {site:best.site,metres:Math.ceil(best.metres),required,enough:car.energy>=required};
}

// Solo exploration only. Do not repair damage or start the engine automatically.
export function emergencyRefill(car){
  if(car.energy>0||car.damage>=100||Math.abs(car.speed)>.1)return false;
  car.energy=15;
  return true;
}

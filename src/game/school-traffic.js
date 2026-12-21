import {rectangleFootprint,overlapsFootprint,carFootprint} from '../driving.js';
import {schoolX,schoolZ,familyAt,familyTime} from './preschool.js';

function visible(site,v,on){
  if(!!v.visible===on)return;
  v.visible=on;
  for(const list of [site.vehicles,site.walls,site.closedWalls]){
    if(on)list.push(v);
    else list.splice(list.indexOf(v),1);
  }
}
function blocked(site,v,shape,car,p){
  if(p&&overlapsFootprint(shape,rectangleFootprint(p.x,p.z,0,.95,.95)))return true;
  if(!car.careerCycle&&Number.isFinite(car.x)&&Number.isFinite(car.z)){
    const player=car.vehicle?.body?carFootprint(car):rectangleFootprint(car.x,car.z,0,2.2,4.4);
    if(overlapsFootprint(shape,player))return true;
  }
  return site.familyCars.some(other=>other!==v&&other.visible&&overlapsFootprint(shape,other.footprint));
}
export function stepFamilies(site,schedule,car,p){
  const active=schedule.phase==='arrival'||schedule.phase==='pickup';
  const sx=site.x+schoolX,sz=site.z+schoolZ;
  const near=(!p&&!Number.isFinite(car.x))||[p,car].some(q=>q&&Math.abs(q.x-sx)<104&&Math.abs(q.z-sz)<104);
  if(!active||!near){
    if(site.schoolPhase){
      for(const v of site.familyCars){visible(site,v,false);v.pair=null}
      site.schoolPhase=null;
    }
    return;
  }
  const delta=schedule.seconds-site.schoolSeconds;
  const reset=site.schoolPhase!==schedule.phase||!Number.isFinite(delta)||delta<0||delta>.75;
  site.schoolPhase=schedule.phase;
  site.schoolSeconds=schedule.seconds;
  if(reset)for(const v of site.familyCars){visible(site,v,false);v.pair=null}
  for(const [i,v] of site.familyCars.entries()){
    const time=reset?familyTime(i,schedule):v.time+delta;
    const pair=familyAt(i,schedule,time);
    if(pair?.vehicle){
      const {x,z,yaw}=pair.vehicle;
      const shape=rectangleFootprint(sx+x,sz+z,-yaw,pair.bike?.81:1.94,pair.bike?2.12:4.12);
      if(blocked(site,v,shape,car,p)){
        if(reset)v.time=time;
        continue;
      }
      Object.assign(v,{x:sx+x,z:sz+z,footprint:shape,low:pair.bike});
    }
    visible(site,v,!!pair?.vehicle);
    v.time=time;
    v.pair=pair;
  }
}

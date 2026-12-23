import {avenueX,districts} from './lotus-park.js';
import {islandAt} from './islands.js';
import {inWildlife} from './wildlife.js';
import {inResort} from './resort.js';
import {inAqua} from './aqua.js';

export const mascots=['Thỏ Sen','Gấu Mật','Chim Bông'];
const stops=[0,1,2,3,4,3,2,1];
export const paradePeriod=stops.length*48;
export function paradeAt(time){
  const clock=((time%paradePeriod)+paradePeriod)%paradePeriod;
  const i=Math.floor(clock/48),t=clock%48;
  const from=districts[stops[i]],to=districts[stops[(i+1)%stops.length]];
  const direction=Math.sign(to.z-from.z),moving=t>=18;
  const u=Math.max(0,t-18)/30;
  const z=from.z+(to.z-from.z)*u;
  const show=t<10?'Tung hứng':t<18?'Chụp cùng linh vật':'Diễu hành';
  const turn=Math.max(0,Math.min(1,(t-16)/2,(48-t)/2));
  return {x:avenueX,z,show,moving,direction,turn:turn*turn*(3-2*turn),
    place:moving?to.name:from.name,seconds:Math.ceil((t<10?10:t<18?18:48)-t)};
}
export function onAvenue(p){
  return !!p&&Math.abs(p.x-avenueX)<30&&p.z>=400&&p.z<=640;
}
export function souvenirPlace(p){
  if(onAvenue(p))return districts[Math.min(4,Math.floor((p.z-400)/48))].name;
  return islandAt(p.x,p.z)?.name||(inWildlife(p.x,p.z)?'Vườn thú Hồ Sen':
    inAqua(p.x,p.z)?'Công viên nước Hồ Sen':inResort(p.x,p.z)?'Sen Retreat':
    Math.abs(p.x+582)<54&&Math.abs(p.z-320)<70?'Công viên Hồ Sen':'Việt Nam Life');
}

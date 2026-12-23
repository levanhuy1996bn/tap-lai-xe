import {intercity,nextCoach,intermediate,stopWindow} from './coach.js';
import {rectangleFootprint} from '../driving.js';
import {parkCycle} from './dealer.js';
import {clearForPlayer} from './on-foot.js';

import {stops as inland} from './trip-stops.js';
import {coastalOrder,coastStop} from './hai-minh.js';
export const stops=[...inland,{name:'Hải Minh',x:0,z:0}];
export const nearStop=(p,coast=false)=>coast?(p&&Math.hypot(p.x,p.z)<=3?coastStop:-1):p?inland.findIndex(s=>Math.hypot(p.x-s.x,p.z-s.z)<=6):-1;
export const gap=(p,q)=>p&&q?Math.hypot(p.x-q.x,p.z-q.z):Infinity;
export function quote(from,to,service='local'){
  if(!stops[from]||!stops[to]||from===to)throw Error('Invalid route');
  if(to===coastStop||from===coastStop)return {from,to,fare:to===coastStop?12000:0,seconds:24};
  if(service==='bus')return {from,to,service,fare:2000,seconds:24};
  if(service==='van')return {from,to,service,fare:4000,seconds:16};
  const short=from+to===1;
  return {from,to,fare:short?3000:6000,seconds:short?8:20};
}
export function parkingKey(car){
  const p=car?.parkedCycle??(car?.careerCycle?null:car);
  return p?[p.x,p.z,p.yaw].map(v=>v.toFixed(4)).join(':'):'none';
}
export function tripAction(p,action,key,id,car,now=Date.now()){
  const life={...p.driver_life};
  const t=life.ticket;
  const fail=()=>{throw Error('Invalid trip')};
  if(p.active||!id)fail();
  let delta=0,scheduled;
  if((action==='trip_book'||action==='trip_change')&&typeof key==='string'&&key.includes('@')){
    if(!/^[^@]+@[0-9]{13}$/.test(key))fail();
    scheduled=Number(key.split('@')[1]);
    key=key.split('@')[0];
    if(scheduled%10000||scheduled<=now||scheduled>now+86400000)throw Error('Invalid coach departure');
  }
  const coast=life.arrival===coastStop;
  if(action==='trip_coast'){
    delta=coastalOrder(life,key,car?.onFoot);
  }else if(action==='trip_book'){
    const service=key.startsWith('bus:')?'bus':key.startsWith('van:')?'van':'local';
    if(service!=='local')key=key.slice(4);
    if(t||!/^([0123]):[0123]:[1-8]:[0-2]$/.test(key))fail();
    const [from,to,seat,bags]=key.split(':').map(Number);
    if(coast?from!==coastStop||to!==life.visit?.back:from===coastStop)fail();
    const route=quote(from,to,service);
    if(service!=='local'&&intercity(route))fail();
    if(seat>4&&!intercity(route))fail();
    delta=-route.fare;
    if(scheduled&&!intercity(route))fail();
    life.ticket={...route,id,seat,bags,status:'booked',...(scheduled?{scheduled}:{})};
  }else if(action==='trip_change'&&t?.status==='booked'&&key===t.id&&intercity(t)&&scheduled&&t.scheduled!==scheduled){
    life.ticket={...t,scheduled};
  }else if(action==='trip_cancel'&&t?.status==='booked'&&key===t.id){
    delta=t.fare;
    delete life.ticket;
  }else if(action==='trip_board'&&t?.status==='booked'){
    if(car?.onFoot?.bike||nearStop(car?.onFoot,coast)!==t.from||key!==parkingKey(car)||Math.abs(car.speed??0)>.05)fail();
    if(t.scheduled&&t.scheduled<=now)throw Error('Invalid coach departure');
    const departs=t.scheduled??(intercity(t)?nextCoach(now):now);
    life.ticket={...t,status:'aboard',departs,until:departs+t.seconds*1000};
    life.parking??={pose:key,vehicle:p.vehicle??null,origin:t.from};
  }else if(action==='trip_mid'&&t?.status==='aboard'&&key===t.id&&stopWindow(t,now)){
    if(intercity(t))life.ticket={...t,status:'resting'};
    else{
      life.arrival=intermediate(t);
      delete life.ticket;
    }
  }else if(action==='trip_resume'&&t?.status==='resting'&&key===t.id&&intercity(t)){
    life.ticket={...t,status:'aboard',resumed:true,until:now+9000};
  }else if(action==='trip_arrive'&&t?.status==='aboard'&&key===t.id&&now>=t.until){
    if(t.to===coastStop)life.visit={back:t.from};
    if(t.from===coastStop)delete life.visit;
    life.arrival=t.to;
    delete life.ticket;
  }else if(action==='trip_collect'&&!coast&&life.parking&&!t&&(life.parking.pose==='none'||gap(car?.onFoot,car?.parkedCycle??car)<=4)){
    delete life.parking;
    delete life.arrival;
  }else fail();
  if(p.balance+delta<0)fail();
  return {...p,driver_life:life,revision:p.revision+1,balance:p.balance+delta};
}

export function restorePassenger(run,profile,restoreVehicle=true){
  const {parking,arrival,ticket}=profile.driver_life??{};
  if(!parking||parking.vehicle!==(profile.vehicle??null)||profile.active)return;
  const {car}=run;
  // Legacy train transfers may have no stored pose. Preserve the starter bike before replacing onFoot.
  if(restoreVehicle&&parking.pose==='none'&&car.onFoot?.bike)parkCycle(car);
  if(restoreVehicle&&parking.pose!=='none'){
    const [x,z,yaw]=parking.pose.split(':').map(Number);
    if(![x,z,yaw].every(Number.isFinite))return;
    const pose={x,z,yaw};
    if(car.onFoot?.bike){
      Object.assign(car.onFoot,pose);
      parkCycle(car);
    }else Object.assign(car,pose,{handbrake:true,speed:0});
  }
  const stop=stops[profile.driver_life.airTrip?.from??(ticket?.status==='aboard'?ticket.from:arrival)];
  if(stop===stops[coastStop])car.onFoot={x:profile.driver_life.visit?.hotelDrop&&!profile.driver_life.airTrip?-16:0,z:0,yaw:Math.PI,outfit:car.onFoot?.outfit??0};
  else if(stop)placePedestrian(run,stop);
}

export function placePedestrian({route,car},stop=stops[0]){
  const point=[0,1,-1,2,-2,3,-3].map(dx=>({x:stop.x+dx,z:stop.z}))
    .find(q=>clearForPlayer(route,car,q)&&gap(q,car.parkedCycle??car)>1.5)??stop;
  car.onFoot={x:point.x,z:point.z,yaw:0,facing:0,outfit:car.onFoot?.outfit??0,moving:false,
    distance:0,footprint:rectangleFootprint(point.x,point.z,0,.56,.56)};
  delete car.doorStep;
}

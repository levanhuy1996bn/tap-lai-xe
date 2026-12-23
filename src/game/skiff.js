import {rectangleFootprint} from '../driving.js';
import {datHour,SIMULATION_RATE} from '../dat-clock.js';
import {riverX} from './ferry.js';
import {landings,landingAt,departures,pierZ,riverSample} from './river-piers.js';
import {parkCycle} from './dealer.js';

export const skiffFare=2000,sailSeconds=9,queueMs=2400,moor=26.8;
export const seats=[1,2,3,4,5,6];
export const seatX=n=>1.3-Math.floor((n-1)/2)*1.3;
export const seatZ=n=>n%2?-.65:.65;
export const onPontoon=p=>Math.abs(p.x-riverX)<=33.7;
export function nextSailing(site,car){
  const h=datHour(car),{next}=departures(site,h);
  if(next==null||next-h*60>30)return null;
  return {minute:next,wait:Math.max(0,(next-h*60)*60/SIMULATION_RATE)};
}
export function skiffAction(profile,key,id,car,now=Date.now()){
  const life={...profile.driver_life},pass=life.skiff,p=car?.onFoot,site=landingAt(p);
  const invalid=()=>{throw Error('Invalid skiff ticket')};
  if(!id||!p||p.bike||p.carrying||car.ferry||car.taxiPickup||profile.active||life.ticket||life.arrival===3||life.work?.shift)invalid();
  let delta=0;
  if(key==='land'){
    if(!pass?.seat||car.skiff?.phase!=='arrived'||Math.abs(p.x-riverX+pass.side*moor)>2||Math.abs(p.z-pierZ)>2)invalid();
    delete life.skiff;
    life.skiffTrips=(life.skiffTrips??0)+1;
  }else if(!site||car.skiff)invalid();
  else if(key==='buy'&&!pass&&nextSailing(site,car)){
    life.skiff={side:site.side,issued:now,id};
    delta=-skiffFare;
  }else if(!pass||pass.side!==site.side||pass.seat)invalid();
  else if(key==='refund'){
    delete life.skiff;
    delta=skiffFare;
  }else if(key==='vest'&&!pass.vest&&now>=pass.issued+queueMs){
    life.skiff={...pass,vest:true};
  }else if(/^board:[3-6]$/.test(key)&&pass.vest&&onPontoon(p)&&nextSailing(site,car)){
    life.skiff={...pass,seat:Number(key.slice(-1)),boarded:now};
  }else invalid();
  if(profile.balance+delta<0)invalid();
  return {...profile,balance:profile.balance+delta,revision:profile.revision+1,driver_life:life};
}

function setPassenger(p,x,z,yaw){
  Object.assign(p,{x,z,yaw,facing:yaw,moving:false,running:false,footprint:rectangleFootprint(x,z,0,.56,.56)});
}
export function boardSkiff(car,pass,resume=false){
  if(!pass?.seat||car.skiff)return;
  const {side,seat}=pass;
  const site=landings.find(l=>l.side===side);
  const wait=resume?0:nextSailing(site,car)?.wait??0;
  car.skiff={phase:wait?'waiting':'sailing',side,seat,wait,elapsed:0,x:riverX+side*moor,z:pierZ,view:0};
  car.onFoot.skiffSeat=true;
  advanceSkiff(car,0);
}
export function resumeSkiff(car,pass){
  if(!pass?.seat)return;
  if(car.onFoot?.bike)parkCycle(car);
  car.onFoot??={distance:0,outfit:0};
  boardSkiff(car,pass,true);
}
export function advanceSkiff(car,dt){
  const b=car.skiff;
  if(!b)return false;
  const {side,seat}=b;
  if(b.phase==='waiting'){
    b.wait=Math.max(0,b.wait-dt);
    if(!b.wait)b.phase='sailing';
  }else if(b.phase==='sailing'){
    b.elapsed=Math.min(sailSeconds,b.elapsed+dt);
    const t=b.elapsed/sailSeconds;
    b.x=riverX+side*moor*(1-2*t*t*(3-2*t));
    // A small downstream set before the pilot corrects to the opposite pontoon.
    b.z=pierZ+riverSample(b.x,pierZ).flowZ*.5*Math.sin(Math.PI*t);
    if(t===1)b.phase='arrived';
  }
  setPassenger(car.onFoot,b.x-side*seatX(seat),b.z-side*seatZ(seat),side*Math.PI/2);
  return true;
}
export function leaveSkiff(car){
  if(car.skiff?.phase!=='arrived')return;
  const side=car.skiff.side;
  setPassenger(car.onFoot,riverX-side*32,pierZ,side*Math.PI/2);
  delete car.onFoot.skiffSeat;
  delete car.skiff;
}

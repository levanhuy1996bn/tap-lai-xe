import {rectangleFootprint} from '../driving.js';
import {parkCycle} from './dealer.js';
import {riverX} from './ferry.js';
import {stops} from './trip-stops.js';

export const quays=['Hồ Sen Tây','Vườn Lau','Bến Trúc','Hồ Sen Đông'].map((name,i)=>{
  const side=i<2?-1:1,z=i===1||i===2?550:510,x=riverX+side*43;
  return {name,i,x,z,side,id:'river-'+i,label:'Buýt sông · '+name,icon:'S',color:'#007771',stop:{x:riverX+side*55,z:498}};
});
export const quayAt=p=>p&&!p.bike?quays.find(q=>Math.abs(q.x-p.x)<=2.8&&Math.abs(q.z-p.z)<=3):undefined;
export function riverQuote(from,key){
  const tour=key==='tour',bus=key==='bus';
  if(!quays[from]||(!tour&&!bus&&!/^to:[0-3]$/.test(key)))throw Error('Invalid destination');
  const to=bus||tour?from:Number(key.slice(-1));
  if(!tour&&!bus&&from===to)throw Error('Same quay');
  const step=tour?1:Math.sign(to-from);
  const legs=tour?4:bus?1:Math.abs(to-from);
  return {from,to,tour,bus,step,legs,index:0,fare:tour?8000:bus?2000:2000*legs,seconds:bus?24:tour?16:10};
}
export const station=(t,n=0)=>quays[(t.from+t.step*(t.index+n)+4)%4];
export function riverAction(p,key,car,now=Date.now()){
  const life={...p.driver_life},t=life.river,person=car?.onFoot;
  const fail=()=>{throw Error('Invalid river journey')};
  if(!person||person.bike||person.carrying||p.active||car.ferry||car.taxiPickup||life.skiff||life.skipper||
    life.ticket||life.work?.shift||life.mallOps?.shift||life.arrival===3)fail();
  let fare=0;
  if(!t){
    const q=quayAt(person);
    if(!q||car.skiff)fail();
    const offer=riverQuote(q.i,key);
    fare=offer.fare;
    if(p.balance<fare)fail();
    life.river={...offer,started:now};
  }else{
    const b=car.skiff;
    if(!b?.river||b.phase!=='arrived'||now<t.started+t.seconds*1000||b.river.index!==t.index)fail();
    const q=station(t,1);
    if(!t.bus&&Math.hypot(b.x-riverX-q.side*36,b.z-q.z)>.2)fail();
    if(key==='next'&&t.index+1<t.legs)life.river={...t,index:t.index+1,started:now};
    else if(key==='land'){
      delete life.river;
      if(!t.bus)life.riverTrips=(life.riverTrips??0)+1;
    }else fail();
  }
  return {...p,balance:p.balance-fare,revision:p.revision+1,driver_life:life};
}
function pose(p,x,z,yaw){
  Object.assign(p,{x,z,yaw,facing:yaw,moving:false,running:false,footprint:rectangleFootprint(x,z,0,.56,.56)});
}
export function syncRiver(car,t){
  if(!t){
    const old=car.skiff.river;
    const q=old.bus?stops[1]:station(old,1);
    pose(car.onFoot,q.x,q.z,0);
    delete car.onFoot.skiffSeat;
    delete car.skiff;
    return;
  }
  if(car.onFoot?.bike)parkCycle(car);
  car.onFoot??={distance:0,outfit:0};
  car.onFoot.skiffSeat=true;
  const q=station(t);
  car.skiff={river:t,speed:0,previousYaw:car.skiff?.yaw,seat:4,side:q.side,phase:'sailing',elapsed:0,view:car.skiff?.view??0,x:q.x,z:q.z};
  advanceRiver(car,0);
}
export function advanceRiver(car,dt){
  const b=car.skiff,t=b?.river;
  if(!t)return false;
  b.elapsed=Math.min(t.seconds,b.elapsed+dt);
  const f=b.elapsed/t.seconds;
  if(f===1)b.phase='arrived';
  if(t.bus){
    pose(car.onFoot,b.x,b.z,0);
    return true;
  }
  const a=station(t),c=station(t,1),u=f*f*(3-2*f);
  const bend=t.tour?17:6;
  const dx=(c.side-a.side)*36,dz=c.z-a.z;
  const ax=dx?0:-a.side*bend,az=dx?(a.z===510?1:-1)*bend:0;
  const arc=Math.sin(Math.PI*u),slope=Math.PI*Math.cos(Math.PI*u);
  b.x=riverX+a.side*36+dx*u+ax*arc;
  b.z=a.z+dz*u+az*arc;
  const yaw=Math.atan2(-dx-ax*slope,-dz-az*slope);
  // Turn through the shortest angle while easing away from the previous stop.
  const diff=(b.previousYaw??yaw)-yaw;
  const turn=Math.min(1,b.elapsed/1.6);
  b.yaw=yaw+Math.atan2(Math.sin(diff),Math.cos(diff))*(1-turn*turn*(3-2*turn));
  b.wake=Math.sin(Math.PI*f);
  pose(car.onFoot,b.x+.65*Math.cos(b.yaw),b.z-.65*Math.sin(b.yaw),b.yaw);
  return true;
}

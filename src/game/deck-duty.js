import {riverX,dockZ,ticketPort} from './ferry.js';
import {datHour,datTimestamp,VIETNAM_OFFSET} from '../dat-clock.js';
import {rainLevel,rainStrength} from './storm.js';
import {parkCycle} from './dealer.js';
import {rectangleFootprint} from '../driving.js';

export const loads={
  ferry:[['Ô tô',1500],['Xe khách nhỏ',3500],['Xe tải',8000]],
  cargo:[['Nông sản',4000],['Máy móc',7000],['Vật liệu',10000]]
};
export const limitKg=kind=>kind==='cargo'?18000:10000;
export const selected=(mask,i)=>!!(mask&(1<<i));
export const weight=(kind,mask)=>loads[kind].reduce((sum,[,kg],i)=>sum+(selected(mask,i)?kg:0),0);
export const pay=s=>3000+weight(s.kind,s.mask)/2;
const day=car=>Math.floor((datTimestamp(car)+VIETNAM_OFFSET)/86400000);
export const dispatch=(car,life)=>{
  const h=datHour(car);
  if(!(h>=6&&h<20))return null;
  if(h<19.5)return 'cast';
  return life?.lastDeckDay===day(car)?null:'last:'+day(car);
};
const unloading=s=>['docked','unloading'].includes(s.stage);
export const berthSide=s=>unloading(s)?-s.side:s.side;
export const gateOpen=s=>['loading','loaded','unloading'].includes(s.stage);
export const distanceLeft=b=>b.length-b.progress;
export const readyToDock=b=>b.phase==='sailing'&&b.elapsed>=10&&distanceLeft(b)<=1.5&&
  Math.abs(b.offset)<=1&&Math.abs(b.speed)<=.5&&!b.gear&&Math.abs(b.helm)<=1;

export function deckAction(p,key,car,now=Date.now()){
  const life={...p.driver_life},s=life.deck,b=car?.skiff,person=car?.onFoot;
  const fail=()=>{throw Error('Invalid deck duty')};
  if(!person||person.bike||person.carrying||p.active||car.ferry||car.taxiPickup||life.river||life.skiff||life.skipper||
    life.ticket||life.work?.shift||life.mallOps?.shift||life.arrival===3)fail();
  let delta=0;
  if(!s){
    const port=ticketPort(person);
    if(!port||b||!dispatch(car,life)||!['ferry','cargo'].includes(key))fail();
    life.deck={kind:key,side:port.side,stage:'moored',mask:0,trips:0,kg:0,income:0,last:false};
  }else{
    if(!b?.deck||b.phase!==s.stage||b.side!==s.side)fail();
    const next=life.deck={...s};
    if(key==='abort'||key==='finish'&&s.stage==='moored'){
      delta=s.income;
      const stats=life.deckStats?.[s.kind]??{};
      life.deckStats={...life.deckStats,[s.kind]:{trips:(stats.trips??0)+s.trips,kg:(stats.kg??0)+s.kg,income:(stats.income??0)+delta}};
      delete life.deck;
    }else if(b.rampTime>0)fail();
    else if(key==='lower'&&s.stage==='moored'&&!s.last&&dispatch(car,life))next.stage='loading';
    else if(s.stage==='loading'&&/^load:[1-7]$/.test(key)){
      next.mask=Number(key.slice(-1));
      if(weight(s.kind,next.mask)>limitKg(s.kind))fail();
      next.stage='loaded';
    }else if(key==='raise'&&s.stage==='loaded')next.stage='ready';
    else if(s.stage==='ready'&&key&&key===dispatch(car,life)){
      Object.assign(next,{stage:'sailing',started:now,last:key.startsWith('last:')});
      if(next.last)life.lastDeckDay=day(car);
    }else if(key==='dock'&&readyToDock(b)&&now>=s.started+10000){
      next.stage='docked';
      delete next.started;
    }else if(key==='lower'&&s.stage==='docked')next.stage='unloading';
    else if(key==='unload'&&s.stage==='unloading'){
      Object.assign(next,{side:-s.side,stage:'moored',mask:0,trips:s.trips+1,kg:s.kg+weight(s.kind,s.mask),income:s.income+pay(s)});
    }else fail();
  }
  return {...p,balance:p.balance+delta,revision:p.revision+1,driver_life:life};
}
function pose(car,x,z,yaw){
  Object.assign(car.onFoot,{x,z,yaw,facing:yaw,moving:false,running:false,footprint:rectangleFootprint(x,z,0,.56,.56)});
}
export function syncDeck(car,s){
  const old=car.skiff;
  if(!s){
    pose(car,riverX+old.shore*51,dockZ,-old.shore*Math.PI/2);
    delete car.skiff;
    return;
  }
  if(car.onFoot?.bike)parkCycle(car);
  car.onFoot??={distance:0,outfit:0};
  const length=s.kind==='cargo'?112:56,shore=berthSide(s);
  const ramp=gateOpen(s)?1:0;
  car.skiff={deck:s,side:s.side,shore,phase:s.stage,view:old?.view??0,gear:0,speed:0,helm:0,assist:true,
    length,progress:unloading(s)?length:0,elapsed:0,offset:0,ramp,rampTime:old&&old.ramp!==ramp?1.5:0};
  advanceDeck(car,0);
}
export function deckControl(b,cmd){
  if(!b?.deck||b.phase!=='sailing')return;
  if(cmd==='up'||cmd==='down')b.gear=Math.max(-1,Math.min(3,b.gear+(cmd==='up'?1:-1)));
  if(cmd==='stop')b.gear=0;
  if(cmd==='assist'){b.assist=!b.assist;b.helm=0}
  if(['left','right','center'].includes(cmd)){
    b.assist=false;
    b.helm=cmd==='center'?0:Math.max(-3,Math.min(3,b.helm+(cmd==='left'?1:-1)));
  }
}
const clamp=(x,r)=>Math.max(-r,Math.min(r,x));
export function advanceDeck(car,dt,weather){
  const b=car.skiff,s=b?.deck;
  if(!s)return false;
  const cargo=s.kind==='cargo',ratio=weight(s.kind,s.mask)/limitKg(s.kind);
  car.rainLevel=rainLevel(car.rainLevel??0,weather==='rain'?rainStrength(car.datClock):0,dt);
  const rain=car.rainLevel;
  b.rampTime=Math.max(0,b.rampTime-dt);
  b.open=b.ramp+(1-2*b.ramp)*b.rampTime/1.5;
  b.brake=3.2-ratio-rain*.7;
  b.wave=0;b.roll=0;
  if(b.phase==='sailing'){
    b.elapsed+=dt;
    const goal=[-2,0,1.4,3.3,5.5][b.gear+1]*(1-.18*ratio-.22*rain);
    b.speed+=clamp(goal-b.speed,dt*(b.gear?1.8-.6*ratio:b.brake));
    b.progress=Math.max(0,b.progress+b.speed*dt);
    b.warning=Math.max(0,(b.warning??0)-dt);
    if(b.progress>b.length){
      if(b.speed>.8){b.progress=b.length-3;b.warning=3}
      else b.progress=b.length;
      b.speed=b.gear=0;
    }
    const swell=Math.sin(Math.PI*b.progress/b.length);
    b.wave=swell*(.065+.21*rain)*Math.sin(b.elapsed*2.3);
    b.roll=swell*(.018+.045*rain)*Math.sin(b.elapsed*1.7);
    const drift=swell*(.27+rain*.5+2*b.wave);
    const correction=b.assist?clamp(-drift-b.offset,.42*Math.abs(b.speed)):s.side*b.helm*.12*b.speed;
    b.offset=clamp(b.offset+dt*(drift+correction),3.5);
  }
  const u=b.progress/b.length;
  b.x=riverX+s.side*28*(1-2*u);
  b.z=dockZ+b.offset-(cargo?44*Math.sin(Math.PI*u)**2:0);
  b.yaw=Math.atan2(s.side*56,cargo?44*Math.PI*Math.sin(2*Math.PI*u):0);
  pose(car,b.x,b.z,b.yaw);
  return true;
}

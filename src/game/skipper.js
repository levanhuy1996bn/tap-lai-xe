import {riverX} from './ferry.js';
import {landingAt,pierZ,riverSample} from './river-piers.js';
import {moor,onPontoon,skiffFare} from './skiff.js';
import {rectangleFootprint} from '../driving.js';
import {parkCycle} from './dealer.js';

export const capacity=6;
export const throttleSteps=[-2.4,0,1.5,3.4,5.5];
export const waiting=s=>8-s.trips%5;
export const targetGap=b=>moor+(b.x-riverX)*b.side;
export const earnings=s=>s.passengers*skiffFare;
const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const approach=(a,b,step)=>a+limit(b-a,-step,step);
export const canMoor=b=>b?.pilot&&b.phase==='sailing'&&Math.abs(targetGap(b))<=1.6&&Math.abs(b.z-pierZ)<=1
  &&Math.abs(b.speed)<=.65&&b.gear===0&&Math.abs(b.angle)<=.18&&b.elapsed>=8;

export function skipperAction(p,key,car,now=Date.now()){
  const life={...p.driver_life},s=life.skipper,b=car?.skiff,person=car?.onFoot;
  const invalid=()=>{throw Error('Invalid skipper duty')};
  if(!person||person.bike||person.carrying||p.active||life.ticket||life.skiff||life.work?.shift||life.mallOps?.shift||
    life.arrival===3||car.ferry||car.taxiPickup)invalid();
  let delta=0;
  if(!s){
    const site=landingAt(person);
    if(!site||!onPontoon(person)||b||!['hire','practice'].includes(key))invalid();
    life.skipper={side:site.side,stage:'moored',practice:key==='practice',trips:0,passengers:0,count:0};
  }else{
    if(!b?.pilot||b.side!==s.side||b.phase!==s.stage)invalid();
    if(s.stage!=='sailing'&&(Math.abs(b.x-riverX-s.side*moor)>.1||Math.abs(b.z-pierZ)>.1))invalid();
    if(key==='abort'||key==='finish'&&s.stage==='moored'){
      delta=earnings(s);
      if(s.trips&&!s.practice){
        const stats=life.skipperStats??{};
        life.skipperStats={trips:(stats.trips??0)+s.trips,passengers:(stats.passengers??0)+s.passengers,
          income:(stats.income??0)+delta};
      }
      delete life.skipper;
    }else if(s.stage==='moored'&&!s.practice&&/^load:[1-6]$/.test(key)&&Number(key.slice(5))<=waiting(s)){
      life.skipper={...s,count:Number(key.slice(5)),stage:'loaded'};
    }else if(s.stage==='loaded'&&key==='collect'){
      life.skipper={...s,stage:'paid'};
    }else if(key==='cast'&&(s.stage==='paid'||s.stage==='moored'&&s.practice)){
      life.skipper={...s,stage:'sailing',started:now};
    }else if(key==='moor'&&canMoor(b)&&now>=s.started+8000){
      life.skipper={...s,stage:'moored',side:-s.side,trips:s.trips+1,passengers:s.passengers+s.count,count:0};
      delete life.skipper.started;
    }else invalid();
  }
  return {...p,balance:p.balance+delta,revision:p.revision+1,driver_life:life};
}

// A restored leg starts at the last mooring with its original manifest.
export function syncSkipper(car,s){
  if(!s){
    const side=car.skiff.side;
    const x=riverX+side*32;
    Object.assign(car.onFoot,{x,z:pierZ,yaw:-side*Math.PI/2,facing:-side*Math.PI/2,
      footprint:rectangleFootprint(x,pierZ,0,.56,.56)});
    delete car.skiff;
    return;
  }
  if(car.onFoot?.bike)parkCycle(car);
  car.onFoot??={distance:0,outfit:0};
  car.skiff={pilot:true,side:s.side,phase:s.stage,count:s.count,x:riverX+s.side*moor,z:pierZ,
    speed:0,gear:0,angle:0,helm:0,elapsed:0,view:car.skiff?.view??0,assist:false};
  steerSkiff(car,0);
}
export function pilotControl(b,cmd){
  if(!b?.pilot||b.phase!=='sailing')return;
  if(cmd==='up'||cmd==='down')b.gear=limit(b.gear+(cmd==='up'?1:-1),-1,3);
  if(cmd==='stop')b.gear=0;
  if(cmd==='assist')b.assist=!b.assist;
  if(['left','right','center'].includes(cmd)){
    b.assist=false;
    b.helm=cmd==='center'?0:limit(b.helm+(cmd==='left'?1:-1),-5,5);
  }
}
export function steerSkiff(car,dt){
  const b=car.skiff;
  if(!b?.pilot)return false;
  const side=b.side;
  b.flow=riverSample(b.x,pierZ).flowZ;
  if(b.phase==='sailing'){
    b.elapsed+=dt;
    b.speed=approach(b.speed,throttleSteps[b.gear+1],dt*(b.gear===0?3.6:2.4));
    // Tide acts across the hull, diminishing in the sheltered landing pockets.
    const drift=b.flow*.58*limit((moor-Math.abs(b.x-riverX))/5,0,1);
    const trim=limit((drift+(b.z-pierZ)*.65)/(Math.abs(b.speed)<.2?1:b.speed),-.45,.45);
    const target=b.assist?(Math.abs(b.speed)<.2?0:-side*trim):b.helm*.1;
    b.angle=approach(b.angle,target,dt*.86);
    b.z+=(drift+side*Math.sin(b.angle)*b.speed)*dt;
    b.x-=side*Math.cos(b.angle)*b.speed*dt;
    b.warning=Math.max(0,(b.warning??0)-dt);
    if(Math.abs(b.z-pierZ)>2.6){
      b.z=limit(b.z,pierZ-2.6,pierZ+2.6);
      b.warning=2;b.message='Sát mép luồng · Chỉnh hướng hoặc bật bù dòng';
    }
    if(targetGap(b)<-.00001||targetGap(b)>2*moor+.00001){
      const arrival=targetGap(b)<0;
      const hard=Math.abs(b.speed)>.85;
      b.x=riverX+side*(arrival?-1:1)*(moor-(hard?2.4:0));
      b.gear=0;b.speed=0;
      if(hard){b.warning=2;b.message='Vào bến quá nhanh · Tiến lại bằng ga 1 rồi hãm'}
    }
  }
  b.yaw=side*Math.PI/2+b.angle;
  const x=b.x+2.47*Math.sin(b.yaw),z=b.z+2.47*Math.cos(b.yaw);
  Object.assign(car.onFoot,{x,z,yaw:b.yaw,facing:b.yaw,moving:false,running:false,footprint:rectangleFootprint(x,z,0,.56,.56)});
  return true;
}

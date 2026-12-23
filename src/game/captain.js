import {practiceBoat,mooring,helmCommand} from './harbor-helm.js';

export const voyages={
  passenger:{name:'P1 · Tuyến bến khách',guests:24,seconds:210,pay:36000,points:[[9,70],[31,113],[59,83],[36,57]]},
  express:{name:'E2 · Hải đăng ngoài đê',guests:10,seconds:180,pay:48000,points:[[8,70],[85,110],[100,187],[113,117],[37,62]]},
  yacht:{name:'Y3 · Dạo vịnh',guests:6,seconds:240,pay:42000,points:[[8,66],[-18,110],[42,126],[36,62]]}
};
export const crew=['An','Bình','Chi'];
export const roles=['canh luồng','an toàn khách','buộc dây'];
export function captainGrade(s,seconds){
  const v=voyages[s.kind];
  const comfort=Math.max(0,100-s.rough*3);
  const safety=Math.max(0,100-s.hits*25);
  const punctual=Math.max(0,100-Math.max(0,seconds-v.seconds));
  const score=Math.floor((comfort*3+safety*5+punctual*2)/10);
  return {kind:s.kind,comfort,safety,punctual,seconds,score,pay:Math.floor(v.pay*(50+score)/150)};
}
export function captainBoat(s){
  const b=practiceBoat(s.kind),points=voyages[s.kind].points;
  helmCommand(b,'cast');
  b.log={hits:s.hits,rough:s.rough,load:0};
  b.destination=1;
  if(s.index){
    const [x,z]=points[s.index-1],goal=points[s.index]??[45-b.x,28];
    Object.assign(b,{x,z,yaw:Math.atan2(goal[0]-x,goal[1]-z)});
  }
  b.goal=points[s.index];
  return b;
}
export function reportKey(b){
  return [b.docked?'finish':'mark',b.log.hits,Math.floor(b.log.rough)].join(':');
}
export function captainAction(p,key,car,now=Date.now()){
  const life={...p.driver_life},s=life.captain,b=car?.captainBoat;
  const fail=()=>{throw Error('Invalid captain voyage')};
  if(p.active||life.arrival!==3||!life.visit||life.ticket||life.work?.shift||life.mallOps?.shift)fail();
  let delta=0;
  if(!s){
    if(!Object.hasOwn(voyages,key))fail();
    life.captain={kind:key,stage:'crew',index:0,hits:0,rough:0,aboard:0};
  }else if(key==='abort')delete life.captain;
  else{
    const v=voyages[s.kind],next=life.captain={...s};
    if(s.stage==='crew'&&/^crew:[012]{3}$/.test(key)&&new Set(key.slice(5)).size===3){
      next.roster=key.slice(5);next.stage='boarding';
    }else if(s.stage==='boarding'&&key==='board'){
      next.aboard+=v.guests/2;
      if(next.aboard===v.guests)next.stage='ready';
    }else if(s.stage==='ready'&&key==='cast'){
      next.stage='sailing';next.started=now;
    }else if(s.stage==='sailing'&&b?.kind===s.kind&&key===reportKey(b)){
      const point=v.points[s.index];
      next.hits=b.log.hits;next.rough=Math.floor(b.log.rough);
      if(next.hits<s.hits||next.rough<s.rough||now<s.started+2000*(s.index+1))fail();
      if(point&&!b.docked&&Math.hypot(b.x-point[0],b.z-point[1])<=10)next.index++;
      else if(!point&&b.docked&&mooring(b).ready&&mooring(b).index===1){
        const result=captainGrade(next,Math.floor((now-s.started)/1000));
        delta=result.pay;
        life.captainResult=result;
        life.captainTrips=(life.captainTrips??0)+1;
        delete life.captain;
      }else fail();
    }else fail();
  }
  return {...p,balance:p.balance+delta,revision:p.revision+1,driver_life:life};
}

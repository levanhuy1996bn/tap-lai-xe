import {personal} from './cloud.js';
import {datPoint} from '../dat-geometry.js';

export const classes={
 vf3:['Xe điện','VinFast VF 3',72],
 xforce:['SUV','Mitsubishi Xforce',75],
 'bmw-330i':['Sedan','BMW 330i',65]
};
export const season=(date=Date.now())=>new Date(date+7*3600000).toISOString().slice(0,7);
export const time=t=>t.toFixed(2).replace('.',',')+' s';
export const difference=t=>(t>0?'+':'')+time(t);
const key=()=>personal('vdo:sprint:1');
export function records(store){
  try{
    const book=JSON.parse((store??localStorage).getItem(key()));
    return Object.fromEntries(Object.entries(book).filter(([k,v])=>/^\d{4}-\d{2}$/.test(k)&&v&&typeof v==='object'));
  }catch{return {}}
}
function sample(car,t){
  return [t,car.x,car.z,car.yaw].map(n=>Math.round(n*1000)/1000);
}
export function startRace(run,store,date){
  const {car,route}=run,id=car.vehicle.id;
  const month=season(date),best=records(store)[month]?.[id];
  const gates=[150,450,750,1050].map(at=>datPoint(route.main,at));
  const p=datPoint(route.main,145,2);
  Object.assign(car,{x:p.x,z:p.z,yaw:-p.angle-Math.PI/2,datTraffic:[],blockCars:[],datStartedAt:Date.UTC(2026,0,1,3)});
  car.datWalkers.clear();
  run.progress=145;
  run.race={id,month,gates,at:145,clock:0,started:false,finished:false,splits:[],trace:[],
    best:best?.splits?.length===3&&Array.isArray(best.trace)?best:null};
  return run.race;
}
export function updateRace(run,dt,store){
  const {race:r,progress,car}=run;
  if(r.finished)return;
  const prev=r.at;
  r.at=progress;
  const gate=r.gates[r.started?r.splits.length+1:0];
  const center=datPoint(run.route.main,progress);
  if(Math.abs(progress-prev)>Math.max(4,dt*55)||progress<130||
     Math.hypot(car.x-center.x,car.z-center.z)>10){
    r.finished=true;r.error='Đã ra ngoài tuyến.';return;
  }
  if(r.started)r.clock+=dt;
  if(r.clock>180){r.finished=true;r.error='Hết 3 phút.';return}
  if(prev<gate.at&&progress>=gate.at){
    const overshoot=dt*(progress-gate.at)/(progress-prev);
    if(!r.started){
      r.started=true;r.clock=overshoot;
      r.trace.push(sample(car,0));
    }else{
      const previous=r.splits.reduce((sum,n)=>sum+n,0);
      r.splits.push(r.clock-overshoot-previous);
      if(r.splits.length===3){
        r.finished=true;r.clock-=overshoot;
        r.trace.push(sample(car,r.clock));
        try{
          const db=store??localStorage,book=records(db);
          const rows=book[r.month]??={};
          if(!(rows[r.id]?.total<=r.clock)){
            rows[r.id]={total:r.clock,splits:r.splits,trace:r.trace};
            const recent=Object.keys(book).sort().slice(-6);
            for(const m of recent)if(m!==r.month)for(const row of Object.values(book[m]))delete row.trace;
            db.setItem(key(),JSON.stringify(Object.fromEntries(recent.map(m=>[m,book[m]]))));
            r.record=true;
          }
        }catch{r.unsaved=true}
      }
    }
  }
  if(r.started&&!r.finished&&r.clock-r.trace.at(-1)[0]>=.1)r.trace.push(sample(car,r.clock));
}
export function ghostAt(trace,t){
  if(!trace?.length||t>trace.at(-1)[0])return null;
  let lo=0,hi=trace.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(trace[mid][0]<=t)lo=mid;else hi=mid;
  }
  const a=trace[lo],b=trace[hi],k=(t-a[0])/(b[0]-a[0]||1),angle=b[3]-a[3];
  return {x:a[1]+(b[1]-a[1])*k,z:a[2]+(b[2]-a[2])*k,yaw:a[3]+Math.atan2(Math.sin(angle),Math.cos(angle))*k};
}

import { generatorVersion } from './world-save.js';
import { DAT_EXPLORATION_VEHICLES,SPECIAL_VEHICLES } from '../vehicles.js';
import { coldStart } from '../drive-controls.js';
import { datPoint,newDatRun } from '../dat.js';

export const versions={protocol:3,generatorVersion};
export const models=[
  ...DAT_EXPLORATION_VEHICLES.filter(v=>['xforce','vf3','bmw-330i'].includes(v.id)),
  ...SPECIAL_VEHICLES
];
export const guildModel=model=>({...model,paint:'#106453',roof:'#e5d6a1',stripe:'gold',rim:'#db985a'});
export function spawn(route,vehicle,slot){
  const run=newDatRun(route,models.find(v=>v.id===vehicle)??models[0]);
  const at=route.startAt+slot*8;
  const p=datPoint(route.main,at,2);
  Object.assign(run.car,{x:p.x,z:p.z,yaw:-p.angle-Math.PI/2,datTraffic:[],datWalkers:new Map()});
  coldStart(run.car);
  run.progress=at;
  run.online=true;
  return run;
}
export function controls(input,car,seq,signal){
  return {seq,throttle:!!input.throttle,brake:!!input.brake,left:Number(input.left)||0,right:Number(input.right)||0,
    gear:car.gear,engineOn:car.engineOn,handbrake:car.handbrake,signal};
}
export function validInput(p,last){
  return p && Number.isSafeInteger(p.seq) && p.seq>last && ['D','P','N','R'].includes(p.gear)
    && [p.left,p.right].every(n=>Number.isFinite(n)&&n>=0&&n<=1)
    && ['throttle','brake','engineOn','handbrake'].every(k=>typeof p[k]==='boolean')
    && [null,'left','right','both'].includes(p.signal);
}
export function reconcile(car,s,lag){
  const x=s.x-Math.sin(s.yaw)*s.speed*lag,z=s.z-Math.cos(s.yaw)*s.speed*lag;
  const factor=Math.hypot(car.x-x,car.z-z)>4?1:.23;
  car.x+=(x-car.x)*factor;
  car.z+=(z-car.z)*factor;
  car.yaw+=Math.atan2(Math.sin(s.yaw-car.yaw),Math.cos(s.yaw-car.yaw))*factor;
  car.speed+=(s.speed-car.speed)*factor;
  car.datClock=s.clock;
}

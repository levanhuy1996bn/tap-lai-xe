import {stations} from './intercity-rail.js';
export const newEngine=leg=>({leg,s:stations[leg].s,v:0,acc:0,power:0,brake:0,rough:0,seconds:0,assist:false,failed:false});
export function driveInfo(e){
  const left=stations[e.leg+1].s-e.s;
  const red=!e.leg&&e.seconds<28;
  const distance=red?170-e.s:left;
  const limit=Math.min(10,Math.sqrt(2*1.05*Math.max(0,distance-.3)));
  const aligned=Math.abs(left)<=1.5&&e.v<.01;
  const comfort=Math.max(0,Math.round(100-e.rough));
  const punctual=Math.max(0,100-2*Math.round(Math.abs(e.seconds-(e.leg?52:48))));
  const score=Math.max(0,Math.round((comfort+punctual)/2-Math.abs(left)*4));
  return {red,distance,left,limit,aligned,comfort,punctual,score};
}
export function drive(e,dt){
  if(e.failed)return;
  for(let remaining=dt;remaining>0;remaining-=.025){
    const h=Math.min(.025,remaining);
    const {red,distance,left}=driveInfo(e);
    if(Math.abs(left)<=1.5&&e.v<.01&&e.power===0)break;
    e.seconds+=h;
    let a=e.power*1.45-e.brake*2.4-.055-.001*e.v*e.v;
    if(e.assist){
      const target=Math.min(9.9,Math.sqrt(2*1.02*Math.max(0,distance-.18)),Math.max(0,distance*1.8));
      a=Math.max(-1.4,Math.min(1.25,(target-e.v)*3));
      if(distance<.35)a=-1;
      e.power=Math.max(0,a/1.45);e.brake=Math.max(0,-a/2.4);
    }
    e.acc+=Math.max(-h*3,Math.min(h*3,a-e.acc));
    e.v=Math.max(0,e.v+h*e.acc);
    if(e.v===0)e.acc=0;
    e.rough+=h*(Math.max(0,Math.abs(e.acc)-1.3)*7+Math.max(0,e.v-10)*3);
    e.s+=e.v*h;
    if(red&&e.s>170||e.s>stations[e.leg+1].s+1.5||e.v>13){
      e.failed=true;e.v=0;break;
    }
    if(e.assist&&e.v<.01&&Math.abs(left)<1.5){e.power=0;e.brake=1}
  }
}

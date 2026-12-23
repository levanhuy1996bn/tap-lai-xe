import {path,pathPoint} from '../exam-layout.js';
import {navigate,roadGraph} from './navigation.js';
import {rectangleFootprint} from '../driving.js';
import {clearForPlayer} from './on-foot.js';

export const passengerSeats={
  taxi:{right:.44,back:.56,eye:1.26},
  bike:{right:0,back:.45,eye:1.56}
};
export const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function offset(p,forward,right){
  return {x:p.x+Math.sin(p.yaw)*forward-Math.cos(p.yaw)*right,
    z:p.z+Math.cos(p.yaw)*forward+Math.sin(p.yaw)*right};
}
export function roadTrip(route,start,finish){
  const plan=navigate(roadGraph(route),start,finish);
  if(!plan||plan.points.length<2)return null;
  const points=[start,offset(start,3,0)];
  const add=p=>{if(gap(points.at(-1),p)>.35)points.push(p)};
  for(let i=1;i<plan.points.length;i++){
    const a=plan.points[i-1],b=plan.points[i],d=gap(a,b);
    if(d<.1)continue;
    const yaw=Math.atan2(b.x-a.x,b.z-a.z);
    if(i===1&&Math.cos(yaw-start.yaw)<-.7)add(offset(start,4,-3));
    if(d>10)add(offset({...a,yaw},4,1.55));
    if(i<plan.points.length-1)add(offset({...b,yaw},0,1.55));
    else if(d>12)add(offset({...b,yaw},-8,1.55));
  }
  add(offset(finish,-4,0));add(finish);
  const line=path('passenger',0,points.map(p=>[p.x,p.z]),{radius:5});
  return line.length>2?line:null;
}
export function travelPose(line,at){
  const pos=pathPoint(line,at);
  const a=pathPoint(line,Math.max(0,at-1.5));
  const b=pathPoint(line,Math.min(line.length,at+1.5));
  const yaw=Math.atan2(b.x-a.x,b.z-a.z);
  return {...pos,yaw,footprint:rectangleFootprint(pos.x,pos.z,Math.PI/2-yaw,4.95,2.08)};
}
export function exitPoint(run,pose){
  for(const f of [-.65,-1,-.25,-1.45,0,.45,.9,1.3]){
    const q=offset(pose,f,1.89);
    if(clearForPlayer(run.route,run.car,q)&&clearForPlayer(run.route,run.car,offset(pose,f,1.5)))return q;
  }
}

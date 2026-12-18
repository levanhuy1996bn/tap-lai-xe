import {worldPoint,rectangleFootprint,blockingFootprintContact,carFootprint} from '../driving.js';

const length=5.3;
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const hitchAngle=(car,t)=>angle(car.yaw-t.yaw);
export const pin=car=>worldPoint(car,0,.32);
export function dock(site,direction){
  const yaw=-site.angle-direction*Math.PI/2;
  return {...worldPoint({...site,yaw},2,3),yaw};
}
export function setupSemi(car,pickup,drop,loaded){
  const direction=drop.x>pickup.x?1:-1;
  const origin=dock(pickup,direction);
  if(loaded)Object.assign(car,origin);
  car.semi={load:car.freight,...pin(origin),yaw:origin.yaw,attached:loaded,travel:0,origin,destination:dock(drop,direction)};
}
export function couplingHint(car){
  const t=car.semi;
  if(car.onFoot)return 'Lên xe để thao tác';
  if(Math.abs(car.speed)>=.1)return 'Dừng hẳn xe';
  if(!car.handbrake)return 'Kéo phanh tay';
  if(distance(pin(car),t)>.65)return 'Căn chốt · '+distance(pin(car),t).toFixed(1)+' m';
  if(Math.abs(hitchAngle(car,t))>.24)return 'Chỉnh thẳng đầu kéo';
}
export function containerHint(car,pickup){
  if(pickup)return couplingHint(car);
  const t=car.semi;
  if(!t.attached)return 'Ghép lại rơ-moóc';
  if(car.onFoot||Math.abs(car.speed)>=.1||!car.handbrake)return 'Dừng và kéo phanh tay';
  if(distance(car,t.destination)>1.6)return 'Vào ô · '+Math.ceil(distance(car,t.destination))+' m';
  if(Math.abs(angle(t.yaw-t.destination.yaw))>.2||Math.abs(hitchAngle(car,t))>.25)return 'Căn thẳng moóc theo mũi tên';
}
export function tow(car,attached){
  car.semi.attached=attached;
  if(attached)Object.assign(car.semi,pin(car));
  car.freight=attached?car.semi.load:null;
}
export function trailerBox(t,from=-.85){
  const mid=worldPoint(t,0,(from+6.55)/2);
  return rectangleFootprint(mid.x,mid.z,Math.PI/2-t.yaw,6.55-from,2.32);
}
// Project the old bogie onto the new drawbar circle. Signed travel reverses
// naturally in R and the bogie follows an inner arc on forward turns.
export function pull(t,car){
  const p=pin(car),old=worldPoint(t,0,length);
  const yaw=Math.atan2(old.x-p.x,old.z-p.z);
  const travel=t.travel-(p.x-t.x)*Math.sin(yaw)-(p.z-t.z)*Math.cos(yaw);
  return {...t,...p,yaw,travel};
}
export function trailerStep(car,previous,route,vehicles,people){
  const t=car.semi;
  if(!t.attached){
    // Allow the tractor chassis under the kingpin, but not the cab.
    if(distance(car,t)>14)return;
    const cab=p=>carFootprint({...p,vehicle:{body:{...car.vehicle.body,rear:-2.6}}});
    if(blockingFootprintContact(cab(previous),cab(car),trailerBox(t))||
      blockingFootprintContact(carFootprint({...previous,vehicle:car.vehicle}),carFootprint(car),trailerBox(t,1.95)))return 'Chạm moóc · Căn lại chốt';
    return;
  }
  const next=pull(t,car);
  if(Math.abs(hitchAngle(car,next))>1.15&&Math.abs(hitchAngle(car,next))>Math.abs(hitchAngle(previous,t)))return 'Gập moóc · Tiến thẳng để mở góc';
  const a=trailerBox(t),b=trailerBox(next);
  const blocks=o=>o&&Math.abs(o.x-b.x)<o.halfLength+o.halfWidth+5&&blockingFootprintContact(a,b,o);
  const hit=o=>blocks(o.footprint);
  if(route.objects.some(hit)||route.branchRails?.some(hit)||route.places.some(p=>p.obstacles?.some(hit))||
    vehicles.some(hit)||car.roads?.obstacles.some(hit)||car.streetEvents?.some(hit)||car.rail?.obstacles.some(hit)||
    people.some(w=>w.pose&&blocks(rectangleFootprint(w.pose.x,w.pose.z,0,.6,.6))))return 'Moóc vướng · Đổi hướng lái';
  Object.assign(t,next);
}

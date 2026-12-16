import {worldPoint} from '../driving.js';

const smooth=n=>{
  const v=Math.max(0,Math.min(n,1));
  return v*v*(3-2*v);
};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Plan once while stopped. Keep the approach outside the body and the door swing.
export function passengerPath(car,customer){
  const {vehicle,yaw}=car,{halfWidth:w,front,rear}=vehicle.body;
  const dx=customer.x-car.x,dz=customer.z-car.z;
  const lateral=dx*Math.cos(yaw)-dz*Math.sin(yaw);
  const along=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  const mini=vehicle.id==='minibus',coach=vehicle.id==='coach';
  const bus=mini||coach;
  const side=lateral<0?-1:1,sign=bus?1:side;
  const doorZ=mini?front+.17+1.5*(rear-front-.34)/4:
    coach?front+.15+Math.min((rear-front-.34)/7-.06,-vehicle.wheelbase-front-vehicle.wheelRadius-.2)/2:
    vehicle.licence==='C1'?-vehicle.wheelbase:-.72;
  const lane=w+1.26;
  const start=worldPoint(car,side*Math.max(Math.abs(lateral),w+.42),along);
  const points=[start];
  if(side!==sign){
    const detour=Math.abs(along-front)+Math.abs(doorZ-front)<Math.abs(along-rear)+Math.abs(doorZ-rear)?front-.65:rear+.65;
    points.push(worldPoint(car,side*lane,detour),worldPoint(car,sign*lane,detour));
  }
  points.push(worldPoint(car,sign*lane,doorZ+.32));
  const end=worldPoint(car,sign*(w+.66),doorZ+.18);
  points.push(end);
  const length=points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
  return {...start,points,end,sign,doorZ,bus,length,duration:2850+length*450};
}

export function passengerFrame(car,path,elapsed,pickup){
  const {sign,points,length,duration,doorZ,bus}=path;
  const time=(pickup?elapsed:1-elapsed)*duration;
  const phase=time-(duration-2850);
  const travel=Math.max(0,Math.min(length,time/450));
  let remaining=travel,point=path.end,yaw=car.yaw+sign*Math.PI/2;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=distance(a,b);
    if(len>.001&&remaining<len){
      const k=remaining/len;
      point={x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k};
      yaw=Math.atan2(a.x-b.x,a.z-b.z)+(pickup?0:Math.PI);
      break;
    }
    remaining-=len;
  }
  const open=smooth((phase-290)/660)*smooth((2850-phase)/690);
  const reach=smooth(phase/280)*smooth((1050-phase)/440);
  const step=smooth((phase-1020)/920);
  const bend=smooth((phase-820)/600)*(bus?.32:1);
  if(phase>0){
    point=worldPoint(car,sign*(car.vehicle.body.halfWidth+.66-.57*step),doorZ+.18*(1-step));
    yaw=car.yaw+sign*Math.PI/2*(1-smooth((phase-1450)/600));
  }
  return {...point,yaw,open,reach,step,bend,travel,moving:time>0&&phase<0,
    seated:phase>=1940,lift:bus?.43*step:.04-.10*step};
}

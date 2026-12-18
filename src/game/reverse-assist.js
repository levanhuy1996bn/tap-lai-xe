import {worldPoint,rectangleFootprint} from '../driving.js';
import {examProfile} from '../exam-layout.js';
import {kerbs,YARD_OBJECTS} from '../yard-obstacles.js';

export function reverseAssist(car,route){
  const {body:{front,rear,halfWidth:w},wheelbase}=car.vehicle;
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  const obstacles=[],span=rear-front+3.6;
  const scale=route?1:examProfile(car.vehicle).scale;
  function add(item){
    const f=item.footprint??item;
    if(!f.halfLength||f.bOnly&&car.vehicle.licence==='C1')return;
    const dx=f.x*scale-car.x,dz=f.z*scale-car.z;
    const limit=span+(f.halfLength+f.halfWidth)*scale;
    if(Math.abs(dx)>limit||Math.abs(dz)>limit)return;
    const x=dx*c-dz*s,z=dx*s+dz*c;
    const a=f.cos*c-f.sin*s,b=f.cos*s+f.sin*c;
    const l=f.halfLength*scale,h=f.halfWidth*scale;
    if(Math.abs(x)>span/2+Math.abs(a)*l+Math.abs(b)*h||
       Math.abs(z-(front+rear)/2)>span/2+Math.abs(b)*l+Math.abs(a)*h)return;
    obstacles.push({x,z,a,b,l,h,angle:Math.atan2(b,a)*180/Math.PI});
  }
  if(route){
    for(const list of [route.objects,car.roads?.obstacles,car.rail?.obstacles,route.branchRails,car.datTraffic,car.blockCars,car.streetEvents])
      for(const item of list??[])add(item);
    for(const place of route.places??[])for(const item of place.obstacles??[])add(item);
    for(const walker of car.datWalkers?.values()??[]){
      if(walker.pose)add(rectangleFootprint(walker.pose.x,walker.pose.z,0,.55,.55));
    }
  }else{
    kerbs.forEach(add);
    YARD_OBJECTS.forEach(add);
  }
  // Rear axle bicycle model, matching the reversing guide in the 3D view.
  const pose={x:0,z:0,yaw:0},step=.1,turn=step*Math.tan(car.steer)/wheelbase;
  const corners=[-w,w].map(x=>({x,path:[],danger:false}));
  for(let i=0;i<=25;i++){
    for(const corner of corners){
      const p=worldPoint(pose,corner.x,front);
      corner.path.push(p);
      corner.danger ||= obstacles.some(o=>{
        const dx=p.x-o.x,dz=p.z-o.z;
        return Math.abs(dx*o.a+dz*o.b)<o.l+.24 && Math.abs(dz*o.a-dx*o.b)<o.h+.24;
      });
    }
    pose.x+=step*Math.sin(pose.yaw+turn/2);
    pose.z+=step*Math.cos(pose.yaw+turn/2);
    pose.yaw+=turn;
  }
  return {corners,obstacles,span,front,rear,w};
}

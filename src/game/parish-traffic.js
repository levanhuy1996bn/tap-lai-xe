import {carFootprint,rectangleFootprint,overlapsFootprint} from '../driving.js';

// Coordinates relative to the threshold. Each cubic bend joins two straight
// segments with matching tangent, including the turn into the marked bay.
function lanes(site,side,bay,out){
  const road=-site.junction.dir,lane=out?-1.86:1.86;
  const start=site.junction.x-site.x-road*6;
  const edge=68+(out?road:-road)*1.64;
  const points=[[start,edge]];
  function bend(cx,cz,x,z){
    const [a,b]=points.at(-1);
    for(let i=1;i<=16;i++){
      const t=i/16,u=1-t;
      points.push([a*u*u+2*t*u*cx+t*t*x,b*u*u+2*t*u*cz+t*t*z]);
    }
  }
  points.push([lane+road*6,edge]);
  bend(lane,edge,lane,61);
  if(site.id==='nam-dinh'){
    // Split around the Fatima garden and merge before the parking turn.
    const bypass=out?-5.4:5.4;
    points.push([lane,56]);
    bend(lane,53,(lane+bypass)/2,51);
    bend(bypass,49,bypass,46);
    points.push([bypass,38]);
    bend(bypass,35,(lane+bypass)/2,33);
    bend(lane,31,lane,28);
  }
  points.push([lane,18]);
  bend(lane,14,lane+side*3.7,14);
  points.push([bay+(out?side:-side)*3.9,14]);
  bend(bay,14,bay,10);
  points.push([bay,6]);
  if(out)points.reverse();
  let distance=0;
  return points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],dx=x-a,dz=z-b,length=Math.hypot(dx,dz);
    distance+=length;
    return {a,b,dx,dz,length,end:distance,yaw:Math.atan2(-dx,-dz)};
  });
}
export function pilgrimVehicle(site,i){
  const side=i%2?-1:1,bike=i>=10,bay=side*(bike?16.05:13.01);
  const inbound=lanes(site,side,bay,false),outbound=lanes(site,side,bay,true);
  return {i,side,bike,bay,inbound,outbound,progress:0,speed:0,
    name:bike?'Xe máy giáo dân':'Ô tô giáo dân',low:bike,visible:false,door:0,
    exitX:bay-(bike?.65:1.25),exitZ:6.15};
}
export function vehiclePose(v,out,distance){
  const path=out?v.outbound:v.inbound;
  const seg=path.find(s=>s.end>=distance)??path.at(-1);
  const t=Math.min(1,1+(distance-seg.end)/seg.length);
  // Reverse out of the stall until the car is across the parking apron.
  const reverse=out&&distance<=v.outbound[16].end;
  return {x:seg.a+t*seg.dx,z:seg.b+t*seg.dz,yaw:seg.yaw+(reverse?Math.PI:0),reverse};
}
export function clearTraffic(site,v){
  if(!v.visible)return;
  for(const list of [site.walls,site.closedWalls,site.vehicles]){
    const index=list.indexOf(v);
    if(index>=0)list.splice(index,1);
  }
  v.visible=false;
}
function occupy(site,v,car,pose){
  const x=site.x+pose.x,z=site.z+pose.z;
  const shape=rectangleFootprint(x,z,-pose.yaw,v.bike?.72:1.87,v.bike?2.04:4.24);
  const foot=car.onFoot;
  if(foot&&Math.abs(x-foot.x)<4&&Math.abs(z-foot.z)<4&&
      overlapsFootprint(shape,rectangleFootprint(foot.x,foot.z,0,.98,.98)))return false;
  if(!car.careerCycle&&Math.abs(x-car.x)<13&&Math.abs(z-car.z)<13){
    const player=car.vehicle?.body?carFootprint(car):rectangleFootprint(car.x,car.z,0,2,4);
    if(overlapsFootprint(shape,{...player,halfWidth:player.halfWidth+.32,halfLength:player.halfLength+.32}))return false;
  }
  for(const other of site.traffic){
    if(other!==v&&other.visible&&overlapsFootprint(shape,other.footprint))return false;
  }
  Object.assign(v,{x,z,footprint:shape,pose});
  if(!v.visible){
    v.visible=true;
    for(const list of [site.walls,site.closedWalls,site.vehicles])list.push(v);
  }
  return true;
}
function drive(site,v,car,out,dt){
  const path=out?v.outbound:v.inbound;
  const length=path.at(-1).end;
  const remaining=length-v.progress;
  // Reserve the shared reversing area until the preceding driver clears it.
  if(out&&!v.progress&&site.traffic.some(other=>other!==v&&other.visible&&
    other.side===v.side&&other.pose.z>6.001&&other.pose.z<18))return false;
  if(out&&v.pose.z>11&&Math.abs(v.pose.x)>7&&Math.abs(v.pose.x)<8&&site.traffic.some(other=>
    other!==v&&other.visible&&Math.abs(other.pose.x)<=7&&other.pose.z<20)){
    v.speed=0;return false;
  }
  const reversing=out&&v.progress<path[16].end;
  if(v.shift>0){v.shift-=dt;return false}
  const road=out?remaining<path.at(-1).length:v.progress<path[0].length;
  if(!out&&v.pose?.z>22&&v.pose.z<26&&site.departing.some(a=>a.transport?.visible&&a.transport.pose.z<20)){
    v.speed=0;return false;
  }
  const target=reversing?2.85:road?15:v.pose?.z>20?7:4.8;
  const limit=Math.min(target,Math.sqrt(5*(reversing?path[16].end-v.progress:remaining)));
  const speed=v.speed+Math.max(-5*dt,Math.min(limit-v.speed,dt*3.3));
  const next=Math.min(reversing?path[16].end:length,v.progress+speed*dt);
  if(!occupy(site,v,car,vehiclePose(v,out,next))){v.speed=0;return false}
  v.speed=speed;
  if(reversing&&next===path[16].end){v.shift=.55;v.speed=0}
  v.progress=next;
  return next>=length;
}

export function startDrivers(site,car,arrived,previous=[]){
  // Successive Sunday services can overlap on the accelerated clock.
  // Keep returning drivers alive until they reach the connector.
  site.departing=previous.filter(a=>!['gone','driveIn'].includes(a.stage)&&!a.leaving);
  for(const a of site.departing){
    a.leaving=true;
    if(a.stage==='seated')a.stage='rise';
    else if(!['rise','aisle','exit','toLot','alongLot','toCar','mount','driveOut'].includes(a.stage)){
      a.stage='exit';a.pew=null;
    }
  }
  const retained=site.departing.map(a=>a.transport).filter(Boolean);
  for(const v of site.traffic??[])if(!retained.includes(v))clearTraffic(site,v);
  site.traffic=retained;
  if(!site.junction||site.stale)return;
  for(const a of site.people.slice(8,12)){
    const v=pilgrimVehicle(site,a.i);
    if(arrived&&!occupy(site,v,car,{x:v.bay,z:6,yaw:0}))continue;
    site.traffic.push(v);
    a.transport=v;
    if(!arrived){
      a.stage='driveIn';
      a.hidden=true;
      v.delay=(site.arrivalTime??0)+(a.i-8)*2.4;
    }
  }
}
export function commute(site,a,car,dt,move){
  const v=a.transport;
  if(!v)return false;
  const toward=v.side*.83;
  switch(a.stage){
    case 'driveIn':
      if(site.time>=v.delay&&drive(site,v,car,false,dt)){
        a.stage='dismount';v.speed=0;v.progress=0;
      }
      return true;
    case 'dismount':
    case 'mount':{
      const leaving=a.stage==='mount';
      v.transfer=(v.transfer??0)+dt;
      const f=Math.min(1,v.transfer/1.65);
      v.door=Math.sin(Math.PI*f);
      a.hidden=leaving?f>.53:f<.47;
      a.x=v.exitX;a.z=v.exitZ;a.yaw=leaving? -Math.PI/2:Math.PI;a.gait=0;
      if(f===1){
        v.transfer=0;v.door=0;
        a.stage=leaving?'driveOut':'toWalk';
      }
      return true;
    }
    case 'toWalk':
      if(move(a,v.exitX,9.4,dt))a.stage='toNave';
      return true;
    case 'toNave':
      if(move(a,v.side*10,9.4,dt))a.stage='crossYard';
      return true;
    case 'crossYard':
      if(move(a,toward,2.5,dt))a.stage='enter';
      return true;
    case 'toLot':
      if(move(a,v.side*10,9.4,dt))a.stage='alongLot';
      return true;
    case 'alongLot':
      if(move(a,v.exitX,9.4,dt))a.stage='toCar';
      return true;
    case 'toCar':
      if(move(a,v.exitX,v.exitZ,dt))a.stage='mount';
      return true;
    case 'driveOut':
      if(drive(site,v,car,true,dt)){
        clearTraffic(site,v);a.stage='gone';
      }
      return true;
    default:return false;
  }
}

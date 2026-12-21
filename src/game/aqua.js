import {surf} from './islands.js';
// World coordinates. River geometry, currents and bathers share one ellipse.
export const aquaX=-555,riverZ=737;
export const basins=[
  {id:'lap',z:660,w:38,d:20},
  {id:'wave',z:689,w:36,d:26},
  {id:'landing',z:839,w:44,d:16}
];
export const inAqua=(x,z,m=0)=>Math.abs(x-aquaX)<=26+m&&z>=640-m&&z<=851+m;
const clamp=n=>Math.min(1,Math.max(0,n));
export function waterAt(x,z,t){
  if(!inAqua(x,z))return surf(x,z,t);
  const dx=x-aquaX;
  let id,depth,vx=0,vz=0;
  if(Math.abs(z-riverZ)<31){
    const a=dx/17,b=(z-riverZ)/25,r=Math.hypot(a,b);
    depth=clamp((.22-Math.abs(r-1))*14);
    if(!depth)return;
    id='river';
    vx=(-b*1.02+a*(1-r)*2)*depth;
    vz=(a*1.5+b*(1-r)*3)*depth;
  }else{
    for(const pool of basins){
      depth=clamp(Math.min(pool.w/2-Math.abs(dx),pool.d/2-Math.abs(z-pool.z))/2);
      if(depth){id=pool.id;break}
    }
    if(!id)return;
  }
  const swell=id==='wave'?Math.sin((z-689)*.79+t*2.3):0;
  vz+=swell*.62*depth;
  const surface=.30+depth*(.19*swell+.025*Math.sin(x*2+z+t*3));
  return {id,depth,surface,vx,vz};
}
export const slides=[
  ['lagoon','Lốc xanh','#00c3c9',10,2.9,2],
  ['sunburst','Tia nắng','#ff9d18',13,.6,1],
  ['ribbon','Dải lụa','#e83882',9,3.8,3],
  ['typhoon','Bão tím','#7853dc',15,2.6,4]
].map(([id,name,color,height,width,turns],i)=>({id,name,color,height,width,turns,x:aquaX-18+i*12,z:791}));
export function slidePoint(s,u){
  const f=clamp(u),w=Math.sin(Math.PI*f),angle=Math.PI*f*s.turns;
  const dx=s.width*(Math.PI*Math.cos(Math.PI*f)*Math.sin(angle)+w*Math.PI*s.turns*Math.cos(angle));
  return {x:s.x+s.width*w*Math.sin(angle),z:805+29*f,
    y:.29+s.height*(1-f*f*(3-2*f)),yaw:Math.atan2(-dx,-29)};
}
export function slidePose(s,age){
  if(age<8){
    const f=clamp(age/8);
    return {x:s.x,z:s.z+14*f,y:.17+s.height*f,yaw:Math.PI,walking:true};
  }
  if(age<15)return {...slidePoint(s,((age-8)/7)**1.5),sliding:true};
  return {x:s.x,z:834+4*clamp(age-15),yaw:Math.PI,y:.23,swimming:true};
}
export function stepSlide(car,dt){
  const p=car.onFoot,s=p.slide,age=car.datClock-s.start;
  const pose=slidePose(s.lane,age);
  p.x=pose.x;p.z=pose.z;p.yaw=p.facing=pose.yaw;
  p.moving=!!pose.walking;p.running=false;
  if(p.moving)p.stride=(p.stride??0)+dt*9;
  s.height=pose.y;s.seated=!!pose.sliding;
  if(pose.swimming){
    p.water=waterAt(p.x,p.z,car.datClock);
    p.splash=car.datClock;
    p.glideUntil=car.datClock+1.15;
    delete p.slide;
    car.notice='';
  }else car.notice=(pose.walking?'Lên cầu thang · ':'Đang trượt · ')+s.lane.name;
}

// Times are relative to the cashier. Customers continue through the scanner,
// up the stairs and into the splash pool before returning along the side path.
export function slideGuest(r,i,t){
  const age=((t-5-i*12)%120+120)%120;
  if(age>=84){
    const step=(120-age)/12;
    const shift=clamp((step%1)*12);
    return {x:r.x-5,z:r.z-6.45-.99*(Math.floor(step)+shift),y:.17,yaw:Math.PI,phase:'queue',walking:shift<1};
  }
  if(age<2.4)return {x:r.x-5,z:r.z-6.45,y:.17,yaw:Math.PI,phase:'ticket',reach:Math.sin(Math.PI*age/2.4)};
  if(age>=7&&age<22){
    const p=slidePose(r.lane,age-7);
    return {...p,y:p.y-(p.sliding?.48:0),x:r.x+p.x-r.lane.x,z:r.z+p.z-r.lane.z,phase:p.sliding?'ride':'board'};
  }
  const path=age<7?[[2.4,-5,-6.45],[3.4,-3,-6.45],[5,-2,-3],[7,0,0]]:
    [[22,0,43],[25,0,48],[29,4.8,48],[35,4.8,39],[66,4.8,-11],[80,-5,-11],[84,-5,-9.42]];
  const index=path.findIndex(([a])=>a>age);
  const [a,x,z]=path[index-1],[b,ex,ez]=path[index],f=(age-a)/(b-a);
  const dx=x+(ex-x)*f,dz=z+(ez-z)*f;
  const w=age>=22&&waterAt(r.lane.x+dx,r.lane.z+dz,t);
  return {x:r.x+dx,z:r.z+dz,y:w?w.surface-1.32*w.depth:.17,yaw:Math.atan2(x-ex,z-ez),walking:true,swim:w?.depth,phase:age<7?'ticketed':'return'};
}

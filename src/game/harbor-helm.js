import {airAt,swell as surface} from './landscape.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';
import {quays,ship} from './harbor.js';

export const vessels={
  motor:{name:'Tàu máy nhỏ',length:6.4,beam:2.4,mass:1700,power:4400,drag:28,damping:135,lag:.6,turn:.145},
  express:{name:'Tàu cao tốc',length:10,beam:3.2,mass:4500,power:15800,drag:68,damping:290,lag:.75,turn:.098},
  yacht:{name:'Du thuyền',length:14,beam:4.2,mass:13000,power:18700,drag:244,damping:900,lag:1.35,turn:.082},
  passenger:{name:'Tàu khách',length:18,beam:5,mass:24000,power:26000,drag:400,damping:1450,lag:1.7,turn:.066}
};
const obstacles=quays.map(q=>rectangleFootprint(q.x,q.z,0,q.w,q.d));
obstacles.push(rectangleFootprint(100,20,0,ship.length,ship.beam),
  rectangleFootprint(-10,30,0,8,22));
for(const x of [73,127])for(const z of [145,175,205])obstacles.push(rectangleFootprint(x,z,0,2.5,2.5));
const clamp=(v,max)=>Math.max(-max,Math.min(max,v));
const smooth=(a,b,dt,tau)=>b+(a-b)*Math.exp(-dt/tau);
export function practiceBoat(kind){
  const spec=vessels[kind];
  return {spec,kind,x:6.2+spec.beam/2,z:28,yaw:0,throttle:0,rudder:0,engine:0,blade:0,
    speed:0,sway:0,spin:0,time:0,roll:0,pitch:0,heave:0,current:0,travel:0,warning:0,
    docked:true,berth:0,view:0,paused:false};
}
export function blockedBoat(b,x,z,yaw){
  const {length,beam}=b.spec;
  const box=rectangleFootprint(x,z,Math.PI/2-yaw,length+.3,beam+.3);
  const ex=Math.abs(box.cos)*box.halfLength+Math.abs(box.sin)*box.halfWidth;
  const ez=Math.abs(box.sin)*box.halfLength+Math.abs(box.cos)*box.halfWidth;
  return x-ex< -49||x+ex>295||z+ez>248||z-ez<10||obstacles.some(o=>overlapsFootprint(box,o));
}
export function mooring(b){
  const port=6.2+b.spec.beam/2;
  const index=b.destination??(b.x<22?0:1);
  const x=index?45-port:port;
  const dx=x-b.x,dz=28-b.z,gap=Math.hypot(dx,dz);
  const skew=Math.asin(Math.abs(Math.sin(b.yaw)));
  const aligned=skew<=.17;
  const slow=Math.hypot(b.speed,b.sway)<=.45&&Math.abs(b.spin)<.07;
  const near=Math.abs(dx)<=1.1&&Math.abs(dz)<=3;
  const ready=near&&aligned&&slow&&!b.throttle&&Math.abs(b.engine)<.12;
  return {index,x,dx,dz,gap,skew,aligned,slow,near,ready,name:index?'HM02 · Du thuyền':'HM01 · Bến khách'};
}
export function helmCommand(b,cmd){
  if(cmd==='pause'){b.paused=!b.paused;return}
  if(cmd==='view'){b.view=(b.view+1)%3;return}
  if(b.paused)return;
  if(cmd==='cast'&&b.docked){b.docked=false;b.warning=0;return}
  if(b.docked)return;
  if(cmd==='moor'){
    const m=mooring(b);
    if(m.ready&&!b.goal)Object.assign(b,{docked:true,berth:m.index,engine:0,rudder:0,blade:0,spin:0,speed:0,sway:0,warning:0});
  }
  if(cmd==='trim'&&b.log&&!b.goal)b.trim=!b.trim;
  if(cmd==='up'||cmd==='down')b.throttle=Math.max(-2,Math.min(4,b.throttle+(cmd==='up'?1:-1)));
  if(cmd==='neutral')b.throttle=0;
  if(cmd==='left'||cmd==='right')b.rudder=clamp(b.rudder+(cmd==='left'?1:-1),4);
  if(cmd==='center')b.rudder=0;
}
function integrate(b,dt){
  const v=b.spec,t=b.time+=dt;
  const exposure=Math.min(1,Math.max(0,(b.z-30)/64));
  const swell=(b.kind==='motor'?1:.55)*(.16+.84*exposure);
  const wave=t*1.64+.09*b.z+.047*b.x;
  b.pitch=.047*swell*Math.cos(wave)*Math.cos(b.yaw);
  b.roll=.068*swell*Math.sin(wave*.71)-b.spin*b.speed*.021;
  b.current=(.035+.58*exposure)*Math.sin(t*.105+1.1);
  b.warning=Math.max(0,b.warning-dt);
  if(b.docked)return;
  b.engine=smooth(b.engine,b.throttle/4,dt,v.lag);
  b.blade=smooth(b.blade,b.rudder*Math.PI/20,dt,.42);
  const thrust=v.power*b.engine*Math.cos(b.blade);
  const acceleration=(thrust-(v.damping+v.drag*Math.abs(b.speed))*b.speed)/v.mass;
  if(b.log){
    const load=Math.hypot(acceleration,b.spin*b.speed);
    b.log.load=load;
    b.log.rough=Math.min(99,b.log.rough+dt*Math.max(0,load-1.25));
  }
  b.speed+=dt*acceleration;
  b.spin=smooth(b.spin,clamp(v.turn*Math.sin(b.blade)*(b.speed+1.6*b.engine),.57),dt,v.lag*.8);
  b.sway=smooth(b.sway,-.24*b.spin*b.speed,dt,.65*v.lag);
  const yaw=b.yaw+b.spin*dt;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  // Crew operates the bow thruster during the final, slow approach only.
  const lateral=b.trim&&!b.goal&&Math.abs(b.speed)<3&&b.z<75&&Math.abs(c)>.88?
    clamp(-b.current*c+mooring(b).dx*c*.42,.65):0;
  const dx=dt*(s*b.speed+c*(b.sway+lateral)+b.current),dz=dt*(c*b.speed-s*(b.sway+lateral)+.16*exposure*Math.cos(wave));
  if(blockedBoat(b,b.x+dx,b.z+dz,yaw)){
    // A current pressing the hull onto a wall must not prevent backing away.
    const alongX=dx-dt*b.current,alongZ=dz-dt*.16*exposure*Math.cos(wave);
    if(!blockedBoat(b,b.x+alongX,b.z+alongZ,yaw)){
      b.x+=alongX;b.z+=alongZ;b.yaw=yaw;b.travel+=Math.hypot(alongX,alongZ);
      return;
    }
    if(b.log&&!b.warning)b.log.hits=Math.min(99,b.log.hits+1);
    b.warning=2;
    b.speed=b.engine=b.throttle=b.spin=b.sway=0;
    return;
  }
  b.x+=dx;b.z+=dz;b.yaw=yaw;b.travel+=Math.hypot(dx,dz);
}
export function stepHelm(b,seconds){
  if(b.atMark||b.paused||!(seconds>0))return;
  const steps=Math.ceil(seconds*60);
  for(let i=0;i<steps;i++){
    integrate(b,seconds/steps);
    b.heave=surface(b.x,b.z,b.time,airAt(b.time));
    if(b.goal&&Math.hypot(b.x-b.goal[0],b.z-b.goal[1])<=9.95){
      b.atMark=true;
      break;
    }
  }
}

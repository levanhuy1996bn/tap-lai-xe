import {Euler,Matrix4,Quaternion,Vector3} from 'three';

// Metres in the ship frame, +X toward the bow, +Z starboard.
export const platform={x:-32,z:14,w:28,d:20};
export const bridge={x:16,z:16,w:26,d:10};
export const travel=8,cycleTime=6;
export const parked=Array.from({length:9},(_,i)=>({x:-80+20*i,z:-14,w:14,d:15}));
export function deckLab(){
  return {time:0,wind:7,turn:1,heading:0,x:0,y:12,z:0,pitch:0,roll:0,airX:0,airZ:0,
    lift:0,ride:null,paused:false,load:4,control:'person',view:'lift',message:'',
    person:{x:-42,z:14,y:0,w:.86,d:.86,yaw:Math.PI/2,moving:false,distance:0},
    plane:{x:-32,z:14,y:0,w:14,d:15}};
}
function hit(a,b){
  return Math.abs(a.x-b.x)*2<a.w+b.w&&Math.abs(a.z-b.z)*2<a.d+b.d;
}
export function aboard(a){
  return Math.abs(a.x-platform.x)*2+a.w<=platform.w&&Math.abs(a.z-platform.z)*2+a.d<=platform.d;
}
export function liftCommand(s){
  if(s.ride||s.paused)return false;
  if([s.person,s.plane].some(a=>hit(a,platform)&&!aboard(a))){
    s.message='Vướng mép thang · Đưa người và máy bay hẳn vào hoặc ra ngoài';
    return false;
  }
  s.message='';
  s.ride={from:s.lift,to:s.lift===0?-travel:0,start:s.time};
  return true;
}
export function changeLoad(s,n){
  if(![0,4,9].includes(n))return false;
  if([s.person,s.plane].some(a=>a.y===0&&parked.slice(0,n).some(p=>hit(a,p)))){
    s.message='Dọn trống dãy đỗ bên trái trước khi thêm máy bay';
    return false;
  }
  s.load=n;s.message='';return true;
}
function allowed(s,a,other){
  const lower=a.y<0;
  if(Math.abs(a.x)+a.w/2>(lower?84:96)||Math.abs(a.z)+a.d/2>(lower&&!aboard(a)?21.8:23.6))return false;
  if(hit(a,platform)&&a.y!==s.lift)return false;
  if(Math.abs(a.y-other.y)<4&&hit(a,other))return false;
  if(!lower&&(hit(a,bridge)||hit(a,{x:-15,z:22,w:.2,d:.2})||parked.slice(0,s.load).some(p=>hit(a,p))))return false;
  return true;
}
function integrate(s,dx,dz,dt){
  const t=s.time+=dt;
  if(s.helm){
    const change=s.throttle-s.speed;
    s.speed+=Math.max(-2*dt,Math.min(1.4*dt,change));
    s.turn+= (s.rudder-s.turn)*Math.min(1,dt*2);
  }
  const speed=s.speed??5;
  const yaw=s.heading+=s.turn*dt*(s.helm ? .08*speed/12:.021);
  s.x+=speed*Math.cos(yaw)*dt;
  s.z-=speed*Math.sin(yaw)*dt;
  const swell=.32+s.wind/18;
  s.y=12+swell*.72*Math.sin(t*.83);
  s.pitch=swell*.015*Math.sin(t*.65);
  s.roll=swell*.046*Math.sin(t*.97+.3);
  const gust=s.wind*(1+.16*Math.sin(t*1.16));
  s.airX=-speed+gust*Math.sin(.48-yaw);
  s.airZ=gust*Math.cos(.48-yaw);
  s.person.moving=false;
  if(s.ride){
    const {start,from,to}=s.ride;
    const f=t-start>=cycleTime-1e-9?1:(t-start)/cycleTime;
    s.lift=from+(to-from)*f*f*(3-2*f);
    for(const a of [s.person,s.plane])if(aboard(a))a.y=s.lift;
    if(f===1)s.ride=null;
    return;
  }
  if(!dx&&!dz)return;
  const walk=s.control==='person',a=walk?s.person:s.plane;
  const len=Math.hypot(dx,dz);
  const pace=walk?4.6:3.5;
  const dist=dt*pace/Math.max(1,len);
  const test={...a,x:a.x+dx*dist,z:a.z+dz*dist};
  if(!allowed(s,test,walk?s.plane:s.person)){
    s.message='Đã chặn tại mép boong, hố thang hoặc vật cản';return;
  }
  s.message='';a.x=test.x;a.z=test.z;
  if(walk){
    a.yaw=Math.atan2(dx,dz);a.distance+=dist*len;a.moving=true;
  }
}
export function stepDeck(s,dx,dz,dt){
  if(s.paused||!(dt>0)||!Number.isFinite(dt)){s.person.moving=false;return}
  const count=Math.ceil(dt*60);
  for(let i=0;i<count;i++)integrate(s,dx,dz,dt/count);
}
const rotation=new Euler(),q=new Quaternion(),p=new Vector3(),scale=new Vector3(1,1,1);
export function shipMatrix(s,out=new Matrix4()){
  rotation.set(s.roll,s.heading,s.pitch,'YZX');
  return out.compose(p.set(s.x,s.y,s.z),q.setFromEuler(rotation),scale);
}

import {islands} from './islands.js';
// Surveyed in world metres. The cabin floor, not the cable, follows this path.
const pylons=[
  [-549,1,302],[-529,23,314],[-468,45,320],[-395,56,275],[-285,63,292],
  [-239,58,375],[-313,64,480],[-376,57,584],[-472,69,677],[-618,77,733],
  [-760,70,797],[-924,1,830],[-1060,55,765],[-1110,1,630],[-1050,53,492],
  [-934,1,404],[-801,70,337],[-684,63,252],[-574,48,220],[-542,28,265],[-549,8,290]
];
export const dispatch=24,cabins=11,loopSeconds=dispatch*cabins;
export function coastX(z){
  return -747+22*Math.sin(z*.027)+9*Math.sin(z*.061)-Math.max(0,240-z,z-970)*2;
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const cablePoints=[],supports=[];
const points=cablePoints;
export let loopMetres=0;
function sample(p){
  const prev=points.at(-1);
  if(prev)loopMetres+=Math.hypot(p[0]-prev.x,p[1]-prev.y,p[2]-prev.z);
  points.push({x:p[0],y:p[1],z:p[2],at:loopMetres});
}
sample(pylons[0]);
supports.push(points[0]);
for(let i=1;i<=pylons.length;i++){
  const b=pylons[i%pylons.length],a=pylons[i-1],c=pylons[(i+1)%pylons.length];
  const station=islands.some(a=>a.support===i);
  const left=station?b:mix(b,a,.08),right=mix(b,c,.08);
  const from=points.at(-1);
  for(let j=1;j<=16;j++){
    const t=j/16,p=mix([from.x,from.y,from.z],i===pylons.length?b:left,t);
    p[1]-=Math.min(4,Math.hypot(a[0]-b[0],a[2]-b[2])*.022)*4*t*(1-t);
    sample(p);
  }
  if(station){supports.push(points.at(-1));continue}
  if(i<pylons.length)for(let j=1;j<=8;j++){
    const t=j/8;
    sample(mix(mix(left,b,t),mix(b,right,t),t));
    if(j===4)supports.push(points.at(-1));
  }
}
export function skyPose(t){
  const d=loopMetres*Math.max(0,Math.min(1,t));
  let lo=0,hi=points.length-1;
  while(hi-lo>1){
    const mid=(hi+lo)>>1;
    if(points[mid].at<d)lo=mid;else hi=mid;
  }
  const a=points[lo],b=points[hi],f=(d-a.at)/(b.at-a.at);
  return {x:a.x+f*(b.x-a.x),z:a.z+f*(b.z-a.z),y:a.y+f*(b.y-a.y),yaw:Math.atan2(a.x-b.x,a.z-b.z)};
}
export const stops=[{age:0,f:0},...islands.map((a,i)=>{
  const f=supports[a.support].at/loopMetres;
  return {...a,f,age:f*(loopSeconds-52)+(i+1)*13};
}),{age:loopSeconds,f:1}];
export function closestStop(age){
  return stops.reduce((a,b)=>Math.abs(age-a.age)<Math.abs(age-b.age)?a:b);
}
export function flightTime(age){
  const i=stops.findIndex(s=>s.age>=age);
  if(i<=0)return age<=0?0:1;
  const a=stops[i-1],b=stops[i],end=b.age-a.age-10,t=Math.min(end,Math.max(0,age-a.age-5));
  if(t===end)return b.f;
  return a.f+(b.f-a.f)*(t<3?t*t/6:t>end-3?end-3-(end-t)**2/6:t-1.5)/(end-3);
}

const clamp=t=>Math.max(0,Math.min(1,t));
function ease(t){
  const u=clamp(t);
  return u*u*(3-2*u);
}
// A stop straddles age zero. Unload on arrival, board on the next dispatch.
export function cabinPose(age){
  const t=flightTime(age),pose=skyPose(t);
  const stop=closestStop(age);
  age-=stop.age;
  if(age<0)age+=loopSeconds;
  const nearEnd=loopSeconds-age;
  const door=age<5?ease((5-age)/.95):ease((5-nearEnd)/.95);
  if(Math.min(age,nearEnd)<=5)pose.yaw=0;
  else{
    const before=skyPose(t-3/loopMetres),after=skyPose(t+3/loopMetres);
    pose.yaw=Math.atan2(before.x-after.x,before.z-after.z);
    // Align the left-hand sliding doors with the ramp before the stop.
    const alignment=ease(Math.min(age-5,nearEnd-5)/3);
    if(nearEnd<8&&pose.yaw<0)pose.yaw+=2*Math.PI;
    pose.yaw*=alignment;
  }
  return {...pose,door,progress:t};
}

// Walk in single file, far seat first. Reverse the path to leave, near seat first.
export function passengerPose(cabin,age,seat,through=false){
  if(seat!==0&&!through)age=(age-closestStop(age).age+loopSeconds)%loopSeconds;
  const leaving=age>=loopSeconds-5;
  const clock=leaving?loopSeconds-age:age;
  const offset=seat*.74;
  if(clock>=4.1)return {
    x:cabin.x+offset*Math.cos(cabin.yaw)+.56*Math.sin(cabin.yaw),
    z:cabin.z-offset*Math.sin(cabin.yaw)+.56*Math.cos(cabin.yaw),
    y:cabin.y,yaw:cabin.yaw,phase:'ride'
  };
  const walk=clamp((clock-(1-seat)*.48)/3.1);
  const x=-5+walk*(5+offset);
  const ramp=clamp((x+4.9)/2.95);
  const z=(leaving?-1:1)*(seat===0?0:seat<0?2.08:1.12)*(1-ramp)+.56*ease((walk-.84)/.16);
  return {x:cabin.x+x,y:.15+ramp*.85,z:cabin.z+z,
    yaw:walk===1?0:leaving?Math.PI/2:-Math.PI/2,walking:walk>0&&walk<1,
    phase:walk===1?'ride':leaving?'exit':'board'};
}

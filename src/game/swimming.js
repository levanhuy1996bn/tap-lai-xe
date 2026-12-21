import {waterAt,inAqua,aquaX} from './aqua.js';

const unit=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const u=unit(x);return u*u*(3-2*u)};
export const breathSeconds=6;
const offset=(p,yaw,d)=>({x:p.x-d*Math.sin(yaw),z:p.z-d*Math.cos(yaw),yaw});

export function swimTarget(p){
  if(!p||p.ride||p.activity||p.admission||p.slide||p.order||p.bike||p.carrying||p.bank)return;
  if(p.dive)return p.dive.up==null?{label:'Ngoi lên',kind:'rise'}:undefined;
  if(p.water){
    if(p.water.depth>.78)return {label:'Lặn',kind:'dive'};
    return;
  }
  if(!inAqua(p.x,p.z))return;
  // Check the facing direction first, then either side of it at the rim.
  for(const turn of [0,.4,-.4,.8,-.8,1.2,-1.2]){
    const yaw=p.yaw+turn;
    const lip=offset(p,yaw,1.3),end=offset(p,yaw,3);
    const w=waterAt(end.x,end.z,0);
    if(w?.depth>.82&&waterAt(lip.x,lip.z,0)?.id===w.id)
      return {label:'Nhảy xuống hồ',kind:'jump',end};
  }
}
export function startBank(p,end,kind,now,clear){
  for(let n=1;n<=8;n++){
    const f=n/8;
    if(!clear({x:p.x+(end.x-p.x)*f,z:p.z+(end.z-p.z)*f,yaw:p.yaw}))return false;
  }
  p.bank={kind,start:now,x:p.x,z:p.z,end,u:0,from:p.water&&waterRig(p)};
  p.facing=end.yaw;
  p.moving=p.running=false;
  delete p.glideUntil;
  delete p.dive;
  return true;
}
export function swimAction(car,clear){
  const p=car.onFoot,action=swimTarget(p);
  if(!action)return !!(p?.bank||p?.water);
  if(action.kind==='jump'){
    if(!startBank(p,action.end,'jump',car.datClock,clear))car.notice='Lối xuống hồ bị chắn';
  }else if(action.kind==='dive')p.dive={start:car.datClock,depth:0};
  else p.dive.up=car.datClock;
  return true;
}
export function waterRig(p){
  const {depth,surface,stroke=0}=p.water;
  const breath=p.dive?.breath??0;
  const dive=p.dive?.depth??0;
  const lean=depth*(.24+.78*stroke)*(1-breath*.8)*(1-dive)+1.38*dive;
  return {lean,offset:1.27*Math.sin(lean),
    y:surface-1.31*depth*Math.cos(lean)-2.18*dive+.13*breath};
}
export function transitionRig(p){
  const {kind,u,from}=p.bank;
  const pose=bankPose(kind,u);
  const water=from??{lean:.24,offset:.3,y:-1.01};
  const blend=from?1-ease(u/.52):ease((u-.78)/.22);
  return {lean:pose.lean+(water.lean-pose.lean)*blend,offset:water.offset*blend,
    y:pose.y+(water.y-pose.y)*blend};
}
export function bankPose(kind,u){
  if(kind==='jump'){
    const flight=unit((u-.16)/.84),bend=Math.sin(Math.PI*unit(u/.32));
    return {travel:flight,y:.07+3.5*flight*(1-flight)-.16*bend-.4*flight,
      tuck:bend+.62*Math.sin(Math.PI*flight),reach:Math.sin(Math.PI*flight),lean:.28*Math.sin(Math.PI*flight)};
  }
  const pull=ease(u/.61),step=ease((u-.32)/.68);
  return {travel:ease((u-.18)/.82),y:-.75+.54*pull+.29*step,
    tuck:Math.sin(Math.PI*step),reach:1-ease((u-.4)/.5),lean:.55*Math.sin(Math.PI*u)};
}
export function stepBank(p,t){
  const b=p.bank;
  b.u=unit((t-b.start)/(b.kind==='jump'?.94:1.12));
  const pose=bankPose(b.kind,b.u);
  p.x=b.x+(b.end.x-b.x)*pose.travel;
  p.z=b.z+(b.end.z-b.z)*pose.travel;
  if(b.u<1)return;
  delete p.bank;
  p.water=waterAt(p.x,p.z,t);
  if(p.water){p.splash=t;p.water.stroke=0}
}
export function stepDive(p,t){
  const d=p.dive;
  if(!d)return;
  if(!p.water){delete p.dive;return}
  if(d.up==null&&(t-d.start>=breathSeconds||p.water.depth<.76))d.up=t;
  if(d.up!=null&&p.water.id==='river')d.riseDepth??=d.depth;
  const rise=d.up==null?0:t-d.up;
  d.depth=ease((t-d.start)/.82)*(1-ease(rise/.82))*p.water.depth;
  d.breath=Math.sin(Math.PI*unit((rise-.52)/1.1));
  if(rise>=1.62)delete p.dive;
}
export function tryClimb(p,t,dx,dz,clear){
  if(!p.water||p.water.id==='sea'||p.water.depth>.5||(!dx&&!dz))return false;
  const yaw=Math.atan2(-dx,-dz),end=offset(p,yaw,1.28);
  if(waterAt(end.x,end.z,t))return false;
  return startBank(p,end,'climb',t,clear);
}

// Swim out and back in separate lanes, taking turns along the north deck.
export function laneGuest(i,time){
  const age=(time+i*6)%24,x=aquaX-13+i*8.5;
  if(age<.94||age>=20&&age<21.12){
    const jump=age<1,pose=bankPose(jump?'jump':'climb',jump?age/.94:(age-20)/1.12);
    if(jump)pose.y-=.64*ease((age-.7)/.24);
    else pose.y-=.22*(1-ease((age-20)/.38));
    return {x,z:jump?649+3*pose.travel:651-1.28*pose.travel,yaw:jump?Math.PI:0,pose};
  }
  if(age>=21.12)return {x,z:649.72-.72*ease((age-21.12)/2),yaw:Math.PI*ease((age-22)/1.5),y:.08};
  const z=age<10?652+13*ease((age-.94)/9.06):665-14*ease((age-10)/10);
  return {x,z,yaw:Math.PI*(1-ease((age-9)/2)),splash:age-.94,
    dive:ease((age-3)/.9)*(1-ease((age-7)/.9)),breath:Math.sin(Math.PI*unit((age-7.5)/1.2))};
}

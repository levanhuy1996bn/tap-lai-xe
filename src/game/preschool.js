import {datTimestamp,VIETNAM_OFFSET,SIMULATION_RATE} from '../dat-clock.js';

export const schools={
  'anh-sao':['Vườn Sao','star','#436399','#f6b63d','#d96467'],
  'an-binh':['Tổ Chim','nest','#bd5142','#f1ae68','#3d9485'],
  'thien-an':['Mây Trắng','cloud','#5eabd5','#ffbc6a','#71beaa'],
  'duc-ba':['Cầu Vồng','rainbow','#cf6554','#efb140','#659ece'],
  'thanh-giuse':['Rừng Thông','forest','#397660','#c69454','#93b970'],
  fatima:['Hướng Dương','sun','#dc9037','#f6d65b','#5da997'],
  'la-vang':['Búp Sen','lotus','#ac4935','#f289a5','#4b9680'],
  'man-coi':['Vườn Hoa','flower','#805da0','#ee8aa7','#efbc68'],
  'thanh-phero':['Cánh Buồm','sail','#287597','#ef855b','#70bbb0'],
  'kito-vua':['Lâu Đài Nhỏ','castle','#59669a','#e4ad41','#d87069'],
  'nam-dinh':['Hoa Gạo','flower','#b85436','#efc773','#357179']
};
export const classrooms=['Mầm','Chồi','Lá'];
export const schoolX=64,schoolZ=-42;
const sides=[-1,1];
export function schoolAt(p,route){
  return route.churches?.find(c=>Math.abs(p.x-c.x-schoolX)<15&&
    p.z-c.z-schoolZ> -9&&p.z-c.z-schoolZ<12);
}

// All rooms open onto the same veranda. Structural and furniture dimensions
// are shared with the walking collision model.
export function playSide(id){
  return ['an-binh','duc-ba','fatima','man-coi','kito-vua'].includes(id)?-1:1;
}
export function sandSide(id){
  return ['duc-ba','thanh-giuse','man-coi','thanh-phero'].includes(id)?-1:1;
}
export function schoolPlan(id,put){
  put(0,-7.3,24,.22,3.65,'wall');
  for(const x of [-12,-4,4,12])put(x,-3.65,.2,7.3,3.65,'wall');
  for(const x of [-8,0,8]){
    for(const s of sides){
      put(x+s*2.58,0,2.84,.23,3.65,'front');
      put(x+s*2.48,-3.37,1.49,1.08,.55,'table');
      for(const k of sides)put(x+s*2.48,-3.37+k*.93,.56,.54,.34,'chair');
    }
    put(x-2.77,-6.72,1.94,.67,1.23,'shelf');
    put(x+2.64,-6.68,1.94,.72,.57,'cot');
  }
  for(const s of sides){
    put(s*12.46,4.9,.16,11.2,1.26,'fence');
    put(s*7.24,10.5,10.6,.18,1.26,'fence');
    put(s*1.94,10.5,.39,.44,2.88,'gate');
  }
  put(-6*playSide(id),5.61,2.18,5.86,1.9,'slide');
  put(6*playSide(id),5.78,4.3,4.79,2.82,'swings');
  put(-10*sandSide(id),5.6,1.57,4.49,1.23,'seesaw');
  put(10.13*sandSide(id),5.8,2.82,3.2,.42,'sand');
}

export function schoolSchedule(car){
  const ms=datTimestamp(car)+VIETNAM_OFFSET;
  const day=(Math.floor(ms/86400000)+4)%7,hour=(ms%86400000)/3600000;
  if(!day||day===6||hour<6.5||hour>=17.5)return {phase:'closed'};
  if(hour<8||hour>=16){
    const pickup=hour>=16;
    return {phase:pickup?'pickup':'arrival',seconds:(hour-(pickup?16:6.5))*3600/SIMULATION_RATE};
  }
  return {phase:hour<9.5||hour>=15?'play':hour>=11.5&&hour<14?'nap':'class'};
}

// Visits last 56 seconds for cars and 44 for scooters, staggered within the 60 seconds
// available before class. Pickup uses the same walk with the escort reversed.
export const visitLength=i=>i<2?56:44;
export function familyTime(i,schedule){
  if(schedule.phase!=='pickup'&&schedule.phase!=='arrival')return -1;
  return schedule.seconds-i*3.5;
}
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const families=[-8,8,-4,4].map((bay,i)=>{
  const side=Math.sign(bay),bike=i>=2,room=[-8,8,0,0][i];
  const exit=bay+(bike?.88:1.35)*side;
  const lane=side*.53;
  const desk=room+(room===0?side*.79:0);
  const points=[[exit,16.83],[exit,13.36],[lane,13.36],[lane,1.78],[room||lane,1.78],[desk,-2.38]];
  const legs=[];
  let length=0;
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],d=Math.hypot(u-x,v-z);
    if(!d)continue;
    length+=d;
    legs.push({x,z,dx:u-x,dz:v-z,d,length,yaw:Math.atan2(u-x,v-z)});
  }
  return {bay,side,bike,room,desk,legs,length};
});
function walkPath(f,distance,back){
  const leg=f.legs.find(l=>distance<=l.length)??f.legs.at(-1);
  const u=clamp(1+(distance-leg.length)/leg.d);
  const next=f.legs[f.legs.indexOf(leg)+1];
  const turn=next?next.yaw-leg.yaw:0;
  const yaw=leg.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(1-(leg.length-distance)/.6);
  return {x:leg.x+u*leg.dx,z:leg.z+u*leg.dz,yaw:yaw+(back?Math.PI:0),gait:1};
}
function schoolDrive(f,time){
  const {bay,side,bike}=f;
  const out=time>43,parked=time>=4&&time<=43;
  if(parked)return {x:bay,z:16.96,yaw:0};
  // Local forward is -Z. Pull in from the outer edge of the apron.
  if(!out){
    const r=4.45,run=17-Math.abs(bay)-r;
    const distance=(run+r*Math.PI/2)*(1-(1-time/4)**1.55);
    const a=Math.max(0,distance-run)/r;
    return {x:side*(17-Math.min(run,distance)-r*Math.sin(a)),z:16.96+r*Math.cos(a),yaw:side*(Math.PI/2-a)};
  }
  // Reverse into the aisle, pause to shift, then leave nose first.
  const radius=bike?2.2:3.4;
  const a=ease((time-44)/2.6)*Math.PI/2;
  const x=bay-side*radius*(1-Math.cos(a));
  const z=16.96+(4.45-radius)*ease(time-43)+radius*Math.sin(a);
  const forward=clamp((time-46.85)/2.15);
  return {x:x+(side*17-x)*forward**1.6,z,yaw:-side*a,reverse:time<46.85};
}
export function familyAt(i,schedule,time=familyTime(i,schedule)){
  const f=families[i],pickup=schedule.phase==='pickup';
  const waiting={x:f.desk+.27,z:-2.38,yaw:0,gait:0};
  // The outer bays serve the two more distant classroom doors.
  const extra=visitLength(i)-49;
  if(time<0||time>=visitLength(i)){
    return (pickup?time<0:time>=visitLength(i))?{child:waiting}:null;
  }
  const mid=23.5+extra/2;
  const vehicle=schoolDrive(f,time>mid?time-extra:time);
  const transfer=time<6?ease((time-4)/2):ease((43+extra-time)/2);
  const door=f.bike?0:Math.sin(transfer*Math.PI);
  const together=pickup?time>=mid:time<mid;
  const pair={vehicle,door,together,side:f.side,bike:f.bike,transfer};
  if(time<6||time>41+extra){
    pair.riding=transfer===0;
    if(!pair.riding){
      const leaving=time>41+extra;
      const direction=leaving?1:-1;
      const board=(child)=>{
        const u=ease((transfer-(child?.36:.15))/.61);
        const offset=child?.275:-.275;
        const seatX=f.bay+(f.bike?0:child?.38:-.38);
        const seatZ=16.96+(child?.49:-.12);
        const targetX=f.legs[0].x+(together?direction*offset:0);
        return {x:seatX+(targetX-seatX)*u,z:seatZ+(16.83-seatZ)*u,
          yaw:Math.PI*(leaving?1-u:1)+f.side*.86*Math.sin(u*Math.PI),
          y:.11+(f.bike?.68:child?.44:.23)*(1-u),sit:1-u,gait:0};
      };
      pair.adult=board(false);
      if(together)pair.child=board(true);
    }
    if(!together)pair.child=waiting;
    return pair;
  }
  const back=time>=mid;
  const duration=mid-7;
  const distance=f.length*clamp((back?41+extra-time:time-6)/duration);
  const p=walkPath(f,distance,back);
  if(distance>=f.length-.00001){
    p.gait=0;
    p.yaw=Math.PI*(1-ease((time-mid+1)/2));
  }
  pair.adult={...p};
  const separate=ease((distance-f.length+1)/1);
  if(together){
    const dx=.55*Math.cos(p.yaw)*(1-separate)+.54*separate;
    const dz=-.55*Math.sin(p.yaw)*(1-separate);
    pair.adult.x-=dx*.5;pair.adult.z-=dz*.5;
    pair.child={...p,x:p.x+dx*.5,z:p.z+dz*.5};
    pair.hand={x:p.x+dx*.08,z:p.z+dz*.08};
  }else{
    pair.adult.x-=.27*separate;
    pair.child=waiting;
  }
  return pair;
}

export function slidePose(seconds){
  const t=seconds%10;
  if(t<2.7)return {x:-6,z:2.57+t*.44,y:.12+t*.6,yaw:0,sit:0};
  if(t<3.5)return {x:-6,z:3.758+(t-2.7)*.72,y:1.74,yaw:0,sit:(t-2.7)/.8};
  if(t<5.5){
    const u=((t-3.5)/2)**1.45;
    return {x:-6,z:4.334+3.62*u,y:1.74-1.34*u,yaw:0,sit:1};
  }
  if(t<6.3)return {x:-6,z:7.954+(t-5.5)*1.36,y:.4-(t-5.5)*.35,yaw:0,sit:1-(t-5.5)/.8};
  const path=[[6.3,-6,9.042],[7,-4.4,9.04],[9.2,-4.4,2.4],[10,-6,2.57]];
  const j=path.findIndex(([end])=>end>t);
  const [a,x,z]=path[j-1],[b,u,v]=path[j],f=(t-a)/(b-a);
  return {x:x+(u-x)*f,z:z+(v-z)*f,y:.12,yaw:Math.atan2(u-x,v-z),sit:0};
}

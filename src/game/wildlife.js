import {SIMULATION_RATE} from '../dat-clock.js';

export const wildlife={x:-601,z:659};
export const safari={id:'safari',name:'Vườn thú & Thủy cung',wildlife:true,
  x:wildlife.x+582,z:wildlife.z-320,angle:0,seats:2,period:12};
export const species=['Voi châu Á','Hươu cao cổ','Ngựa vằn','Sư tử','Gấu trúc','Hươu sao','Hồng hạc','Chim cánh cụt'];
export const exhibits=species.map((name,i)=>({
  name,i,x:i%2?10:-10,z:675+Math.floor(i/2)*23
}));
export const showHours=[9,12,15,18,21];
export function dolphinShow(hour){
  const start=showHours.find(h=>hour>=h&&hour<h+.75);
  const next=showHours.find(h=>h>hour)??showHours[0];
  return {active:start!=null,next,time:start==null?0:(hour-start)*3600/SIMULATION_RATE};
}
export function dolphinPose(i,t,show){
  const u=(show.active?show.time:t)%6;
  const side=i?1:-1,a=(u-3)*Math.PI/3;
  const jump=show.active?Math.max(0,1-((u-3)/1.65)**2):0;
  const ball=show.active&&Math.floor(show.time/6)%2===1;
  const pitch=jump>0?Math.atan((3-u)*.79):0;
  const x=side*(7-3*Math.cos(a)),z=821-5*Math.sin(a);
  const yaw=Math.atan2(-side*3*Math.sin(a),5*Math.cos(a));
  const y=.41+(ball?2.45:5.4)*jump;
  const push=Math.max(0,1-((u-3.42)/.84)**2);
  return {x,z,y,yaw,pitch,jump,ball:ball&&u>1&&u<5?{
    x:x-1.98*Math.sin(yaw)*Math.cos(pitch),z:z-1.98*Math.cos(yaw)*Math.cos(pitch),
    y:Math.max(.72,y+1.98*Math.sin(pitch)+push*3.3)}:null};
}
export function performance(show){
  const t=show.time%6;
  return {ball:show.active&&Math.floor(show.time/6)%2===1,
    cue:show.active&&t<2?Math.sin(t*Math.PI/2):0,
    clap:show.active&&t>3.4?Math.min(1,(t-3.4)*4,(6-t)*3):0};
}
export const feeders=[...exhibits.map(e=>({i:e.i,s:Math.sign(e.x),z:e.z-3,name:e.name})),
  ...[-1,1].map((s,j)=>({i:8+j,s,z:778,name:'đàn cá'}))];
export function wildlifeTarget(p){
  if(p?.activity?.seat?.arena)return {label:'Đứng dậy',leave:true};
  if(!p||p.activity||p.ride||p.admission||p.bike||p.carrying||p.order||p.water||!inWildlife(p.x,p.z))return;
  const x=p.x-wildlife.x;
  const feeder=feeders.find(f=>Math.hypot(x-f.s*3.15,p.z-f.z)<1.88);
  if(feeder)return {feeder,label:'Cho '+feeder.name.toLowerCase()+' ăn'};
  if(Math.abs(x)<3||Math.abs(x)>15||p.z<801.5||p.z>808.8)return;
  const row=Math.max(0,Math.min(3,Math.round((807-p.z)/1.42)));
  const spots=row?[5,7.5,10.5,13.6]:[5,7,9,11,13.6];
  const dx=spots.reduce((a,b)=>Math.abs(a-Math.abs(x))<Math.abs(b-Math.abs(x))?a:b)*Math.sign(x);
  return {label:'Ngồi xem cá heo',seat:{arena:true,x:wildlife.x+dx,z:807-row*1.42,
    lift:row*.38+.19,facing:Math.PI+Math.atan2(-dx,16)}};
}
export function wildlifeAction(car){
  const p=car.onFoot,target=wildlifeTarget(p);
  if(!target)return false;
  if(target.leave)delete p.activity;
  else if(target.seat){
    p.activity={seat:target.seat};
    p.moving=p.running=false;
  }else{
    const f=target.feeder;
    if(car.feed?.start+7>car.datClock){car.notice='Đợi thú ăn xong nhé';return true}
    car.feed={i:f.i,start:car.datClock,x:p.x-wildlife.x,z:p.z};
    p.facing=Math.atan2(car.feed.x-f.s*4,p.z-f.z);
    p.feeding=1;
    p.moving=p.running=false;
  }
  return true;
}
export function feeding(f,car){
  const age=car.datClock-car.feed?.start;
  const player=car.feed?.i===f.i&&age>=0&&age<7;
  const t=player?age:(car.datClock+f.i*7)%24;
  if(t>=7)return;
  return {t,player,x:player?car.feed.x:f.s*2.89,z:player?car.feed.z:f.z,
    blend:Math.max(0,Math.min(1,t/2.6,(7-t)/2))};
}
export function inWildlife(x,z,m=0){
  return x>=-618-m&&x<=-584+m&&z>=624-m&&z<=855+m||inReserve(x,z,m);
}
export function inReserve(x,z,m=0){
  return x>=-621-m&&x<=-532+m&&z>=855-m&&z<=999+m||
    x>=-585-m&&x<=-573+m&&z>=852-m&&z<=855+m;
}
export function wildlifeBlocks(put){
  const add=(x,z,w,d)=>put('Vườn thú Hồ Sen',wildlife.x+x,z,w,d);
  for(const s of [-1,1]){
    add(s*16.7,747,.4,180);
    add(s*8.8,657,15.8,.45);
    add(s*10,778,13,38);
  }
  for(const e of exhibits)add(e.x,e.z,12.5,20);
  add(0,821,29,24);
  for(const wall of reserveWalls)add(...wall);
  for(const e of reserves)add(e.x,e.z,39,25);
}
// Entry is driven by stepAdmission. Walking out is always allowed.
export function outsideGate(from,to){
  return from.z<657&&to.z>=657&&Math.abs(to.x-wildlife.x)<1.3;
}

// Local X relative to the main entrance. The new promenade runs along x=25.
export const reserves=[
  ['Tê giác trắng','Thảo nguyên keo','#b7ae62'],
  ['Hà mã','Đầm lau sậy','#719c59'],
  ['Hổ Bengal','Rừng gió mùa','#527f44'],
  ['Lạc đà hai bướu','Ốc đảo cát đỏ','#e3ad66'],
  ['Kangaroo đỏ','Đồng cỏ Úc','#b78c4d'],
  ['Gấu nâu','Rừng thông núi đá','#608459'],
  ['Cá sấu','Rừng ngập nước','#54765c'],
  ['Đà điểu','Đồng cỏ khô','#d2b676'],
  ['Sứa mặt trăng','Vùng biển sâu','#15305b'],
  ['Cá đuôi gai xanh','Rạn san hô','#117d94']
].map(([name,habitat,color],i)=>({i,name,habitat,color,x:i%2?48:2,z:870+28*Math.floor(i/2),s:i%2?1:-1}));
export const reserveWalls=[
  [-2.5,836,28,.5],
  [-16.7,845.5,.4,19],[16.7,844,.4,16],[22.35,852,11.3,.4],[28,853.5,.4,3],
  [-18,855,3.4,.4],[48.5,855,41,.4],
  [-19.5,927,.4,144],[69,927,.4,144],[24.75,999,89,.4]
];
export const lagoon={offset:-7,rx:10,rz:11,surface:.4};
export function reservePose(e,j,t){
  const sea=e.i>=8,wet=e.i===1||e.i===6;
  const phase=t*[.105,.095,.15,.09,.18,.116,.078,.2,.23,.36][e.i]+j*2.4;
  const rx=sea?3.2:wet?9:6,rz=sea?7.5:wet?3.5:4.5;
  const x=e.x+e.s*((sea?-12:wet?-5:j?-3:-10)+rx*Math.cos(phase));
  const z=e.z+(sea?1.5*Math.sin(j*4):j?5:-5)+rz*Math.sin(phase);
  const radius=Math.hypot((x-e.x-e.s*lagoon.offset)/lagoon.rx,(z-e.z)/lagoon.rz);
  const u=wet?Math.max(0,Math.min(1,(1.08-radius)*3)):0;
  const depth=u*u*(3-2*u);
  const scale=j?.83:1;
  const afloat=lagoon.surface-scale*(e.i===1?.87:.34)+.047*Math.sin(t*2+j);
  const y=sea?3.7+2*Math.sin(1.4*phase+j):.17+(afloat-.17)*depth;
  const yaw=Math.atan2(e.s*rx*Math.sin(phase),-rz*Math.cos(phase));
  return {x,z,y,yaw,phase,depth};
}

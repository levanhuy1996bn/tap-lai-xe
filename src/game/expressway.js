import {path,locationOnPath} from '../exam-layout.js';

export const plazas=[
  {id:'west',label:'Tây',x:-415,z:550,inward:1},
  {id:'east',label:'Đông',x:-205,z:550,inward:1},
  {id:'south',label:'Nam',x:-315,z:815,inward:-1}
];
const trunk=path('connector',null,[[-415,460],[-415,740],[-205,740],[-205,460]],{radius:35,width:9,expressway:true});
const spur=path('connector',null,[[-315,740],[-315,865]],{width:9,expressway:true});
export const patrolRoad=path('traffic',null,[[-417,620],[-417,742],[-203,742],[-203,525],[-207,525],[-207,738],[-413,738],[-413,525],[-417,525],[-417,620]],{radius:26});
export const benches=[-398,-390,-382].map(x=>({x,z:637,facing:0}));
export function installExpressway(world,road,block){
  world.sideRoads.push(trunk,spur);
  road([[-315,865],[-520,865],[-520,460],[-415,460]],5);
  road([[-415,605],[-390,605],[-390,620],[-415,620]],5);
  world.expressway=[
    ...plazas.map(g=>({id:'toll-'+g.id,label:'Trạm '+g.label,stop:{x:g.x-2.1*g.inward,z:g.z-28*g.inward},icon:'T'})),
    {id:'sen-rest',label:'Trạm dừng nghỉ Hồ Sen',stop:{x:-390,z:620},icon:'P'}
  ].map(p=>({...p,...p.stop,color:'#135b6a'}));
  block('Nhà nghỉ ven đường',-390,647,25,9);
  for(const g of plazas)for(const s of [-1,1])block('Cột trạm thu phí',g.x+s*9.65,g.z,.6,1);
}

export function highwayPosition(route,p){
  if(!route.expressway||p.z<515||p.z>850||p.x< -430||p.x> -190)return;
  const a=locationOnPath(trunk,p),b=locationOnPath(spur,p);
  if(a.distance>9&&b.distance>9)return;
  const plaza=plazas.find(g=>Math.abs(g.x-p.x)<10&&Math.abs(g.z-p.z)<34);
  return {plaza,shoulder:Math.min(a.distance,b.distance)>6.5,limit:plaza?40:90};
}

// Chainages from the junction on the rounded centreline. No wheel spin or detour charges.
const junction=locationOnPath(trunk,{x:-315,z:740}).at;
export const lengths=Object.fromEntries(plazas.map(g=>[g.id,g.id==='south'?75:Math.round(Math.abs(locationOnPath(trunk,g).at-junction))]));
export function quote(entry,exit){
  if(!Object.hasOwn(lengths,entry)||!Object.hasOwn(lengths,exit))throw Error('Unknown plaza');
  const metres=entry===exit?0:lengths[entry]+lengths[exit];
  return {metres,amount:metres*10};
}

export function payToll(profile,key,p){
  const [entry,exit]=key.split(':');
  const {amount}=quote(entry,exit);
  const gate=plazas.find(g=>g.id===exit);
  if(!amount||key!==entry+':'+exit||!p||!(Math.abs(p.x-gate.x)<10&&(p.z-gate.z)*gate.inward>=0&&(p.z-gate.z)*gate.inward<=25)||profile.balance<amount)
    throw Error('Invalid toll');
  return {...profile,balance:profile.balance-amount};
}

export function approach(car,gate){
  if(!gate||car.onFoot)return;
  const dir=Math.cos(car.yaw)<0?1:-1;
  const remaining=(gate.z-car.z)*dir;
  const lane=(gate.x-car.x)*dir;
  if(remaining<=0||remaining>25||Math.abs(Math.cos(car.yaw))<.7||lane<0||car.speed<0)return;
  const entering=dir===gate.inward;
  if(!entering&&!car.highwayEntry)return;
  const entry=entering?gate.id:car.highwayEntry;
  const bill=quote(entry,gate.id);
  return {...bill,gate,dir,entry,entering,remaining,manual:lane>=3.5,key:entry+':'+gate.id};
}

export function admit(car,pass){
  if(!pass.entering&&pass.amount)car.paidExit=pass.key;
  car.tollPass=pass;
  car.tollQueued=null;
}

export function tollStep(route,car){
  const pos=highwayPosition(route,car);
  const gate=pos?.plaza;
  const pass=car.tollPass;
  if(pass){
    const distance=(car.z-pass.gate.z)*pass.dir;
    if(distance>=0&&gate===pass.gate){
      car.highwayEntry=pass.entering?pass.gate.id:null;
      car.tollMessage={until:car.datClock+5,text:pass.entering?'Đã vào cao tốc · Trạm '+pass.gate.label:
        'Đã ra cao tốc · '+pass.metres+' m'+(car.reports?' · −'+pass.amount.toLocaleString('vi-VN')+' ₫':'')};
      car.paidExit=null;
      car.tollPass=null;
    }else if(gate!==pass.gate)car.tollPass=null;
  }
  const next=approach(car,gate);
  car.tollApproach=next;
  if(!next||next.manual||next.key!==car.tollQueued?.key)car.tollQueued=null;
  if(!next||car.tollRetry!==next.key)car.tollRetry=null;
  if(!next||car.tollPass)return pos;
  if(car.paidExit===next.key)admit(car,next);
  else if(!next.manual&&next.remaining<=Math.max(12,-car.vehicle.body.front+4)){
    if(next.amount&&car.reports)car.tollQueued??=next;
    else admit(car,next);
  }
  return pos;
}

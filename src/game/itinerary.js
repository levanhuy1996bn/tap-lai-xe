import {metroTimes} from './rail-network.js';
import {slotList} from './rail-tickets.js';
import {quote,stops} from './city-trips.js';
import {nextCoach} from './coach.js';
import {airFare,durations} from './air-passenger.js';
import {bayFare,gangwayMs,passageMs} from './bay-trip.js';
import {coastSites} from './hai-minh.js';

export const planKey=owner=>'vnl:itinerary:1:'+(owner||'guest');
export function readPlan(owner){
  try{
    const p=JSON.parse(localStorage.getItem(planKey(owner)));
    if(p?.legs?.length&&Array.isArray(p.legs)&&p.legs.every(l=>l?.name&&Number.isFinite(l.end)))return p;
  }catch{}
  return null;
}
function nextDeparture(id,ready){
  if(id.startsWith('metro'))return metroTimes(ready,id==='metro'?0:2,id==='metro'?2:0).depart;
  if(id.startsWith('rail'))return slotList(ready,id==='rail'?0:2)[0];
  return id.startsWith('coach')?nextCoach(ready):ready;
}
// Keep completed stops and the original deadline when a connection is missed.
export function reconnect(plan,index,now){
  let time=now;
  const legs=plan.legs.map((leg,i)=>{
    if(i<index)return leg;
    const begin=nextDeparture(leg.id,time+plan.buffer*1000);
    const end=begin+(leg.end-leg.begin),wait=(begin-time)/1000;
    time=end;
    return {...leg,begin,end,wait};
  });
  return {...plan,legs,end:time};
}
export function schedule({origin,rail=false,air,island,room,mall,start,buffer}){
  const legs=[];
  let time=start,cost=0;
  const add=(id,name,ms,fare=0,transfer=buffer)=>{
    const ready=time+transfer*1000;
    const begin=nextDeparture(id,ready);
    const end=begin+ms;
    legs.push({id,name,begin,end,wait:(begin-time)/1000,fare});
    time=end;cost+=fare;
  };
  function city(back){
    const route=quote(back?3:origin,back?origin:3);
    const name=stops[route.from].name+' → '+stops[route.to].name;
    if(rail){
      if(!back)add('metro','M1 · Khu nhà trọ → Ga Bắc Thành',14000,3000);
      add(back?'railBack':'rail',back?'Tàu · Hải Minh → Bắc Thành':'Tàu · Bắc Thành → Hải Minh',104000,6000);
      if(back)add('metroBack','M1 · Ga Bắc Thành → Khu nhà trọ',14000);
    }else if(air)add(back?'airBack':'air','Bay · '+name,Object.values(durations).reduce((a,b)=>a+b,0)+30000,back?0:airFare);
    else add(back?'coachBack':'coach','Xe khách · '+name,route.seconds*1000,route.fare);
  }
  city(false);
  if(room){
    const hotel=coastSites.find(s=>s.id==='room');
    add('room',hotel.name+' · Phòng 302',60000,hotel.price);
  }
  add('beach','Phố biển Hải Minh',45000);
  if(mall)add('gift','Bến Ngọc Mall · Tham quan',45000);
  if(island){
    const sailing=passageMs+2*gangwayMs;
    add('port','Tàu · Hải Minh → Vịnh Ngọc',sailing,bayFare('A1'));
    add('island','Đảo Ngọc Trai · Bãi biển',60000);
    add('boatBack','Tàu · Vịnh Ngọc → Hải Minh',sailing,bayFare('A1'));
  }
  city(true);
  return {origin,rail,air,island,room,mall,start,buffer,legs,cost,end:time};
}
export function suggest({budget,deadline,start,origin,buffer,hotel=false,destination='any',mode='any'}){
  if(![budget,deadline,start,buffer].every(Number.isFinite)||budget<0||deadline<=start||
    ![0,1,2].includes(origin)||buffer<10||buffer>600)return [];
  const list=[];
  for(const air of [false,true])for(const island of [true,false])for(const room of [true,false])for(const mall of [true,false]){
    if(hotel&&!room||destination==='bay'&&!island||destination==='city'&&island||
      mode==='rail'&&(origin!==0||air)||mode==='air'&&!air||mode==='coach'&&air)continue;
    const plan=schedule({origin,rail:mode==='rail',air,island,room,mall,start,buffer});
    if(plan.cost<=budget&&plan.end<=deadline)list.push({...plan,deadline,budget});
  }
  return list.sort((a,b)=>b.legs.length-a.legs.length||a.cost-b.cost||a.end-b.end);
}
export function currentLeg(plan,life={}){
  const ids=plan.legs.map(l=>l.id);
  if(plan.rail&&life.arrival!==3){
    if(plan.arrived||life.railHome>=plan.start)return life.metroStop===0?ids.length:ids.indexOf('metroBack');
    return life.metroStop===2||life.railRide?ids.indexOf('rail'):0;
  }
  if(life.arrival!==3)return plan.arrived&&(life.arrival===plan.origin||life.arrival==null&&!life.parking)?ids.length:0;
  const done=plan.checked??[];
  for(const id of ['room','beach','gift']){
    if(ids.includes(id)&&!(id==='room'?life.visit?.room:done.includes(id)))return ids.indexOf(id);
  }
  if(plan.island&&(life.bayReturns??0)<=plan.returns){
    if(life.bayTrip?.back)return ids.indexOf('boatBack');
    if(life.bayTrip?.stage==='island')return ids.indexOf('island');
    return ids.indexOf('port');
  }
  return plan.rail?ids.indexOf('railBack'):ids.length-1;
}

import {parkingKey} from './city-trips.js';
import {slotList} from './rail-tickets.js';

export const metroStops=[
  {name:'Khu nhà trọ',x:394,z:-113},
  {name:'Bắc Thành Center',x:420.21,z:-108.05},
  {name:'Ga Bắc Thành',x:614,z:-13}
];
export function metroTimes(now,from,to){
  const offset=7000*Math.abs(from-(from<to?0:2));
  const day=Math.floor((now-offset+25200000)/86400000)*86400000-25200000;
  const last=day+84600000+offset;
  const slot=Math.max(day+18000000+offset,Math.ceil((now+3000-offset)/30000)*30000+offset);
  const depart=slot>last?day+104400000+offset:slot;
  return {depart,last,arrival:depart+7000*Math.abs(from-to)};
}
export function nearbyMetro(car){
  const p=car.onFoot||car;
  return metroStops.findIndex(s=>Math.hypot(p.x-s.x,p.z-s.z)<18);
}
export function manifest(slot){
  const n=slot/160000;
  return {off:2+n%4,on:6+n%7};
}
export function networkAction(p,action,key,id,car,now=Date.now()){
  const l={...p.driver_life},s=l.railStaff,r=l.metroRide;
  const fail=()=>{throw Error('Invalid rail network')};
  if(!id||p.active||l.ticket||l.airTrip||l.work?.shift||l.mallOps?.shift||l.pilot||l.skiff?.seat||l.railMiddle||l.arrival===3)fail();
  let delta=0;
  if(action==='rail_staff'&&!r){
    if(!s&&['dispatch','chief'].includes(key)){
      const slot=l.railNotice?.slot>now+15000?l.railNotice.slot:slotList(now+15000,0)[0];
      if(l.railLog?.[key]>=slot)fail();
      l.railStaff={role:key,slot,start:now,stage:0};
    }else if(!s)fail();
    else if(key==='quit')delete l.railStaff;
    else{
      const {off,on}=manifest(s.slot);
      const dispatch=s.role==='dispatch';
      if(now>=s.slot||key!==(dispatch?['platform','delay','publish']:['off'+off,'on'+on,'close'])[s.stage])fail();
      if(s.stage<2)l.railStaff={...s,stage:s.stage+1};
      else{
        if(now<s.start+5000)fail();
        l.railLog={...l.railLog,[s.role]:s.slot};
        if(dispatch)l.railNotice={slot:s.slot,platform:2,delay:10};
        delete l.railStaff;delta=1500;
      }
    }
  }else if(action==='rail_metro'&&!s){
    if(r){
      if(key!=='exit'||now<r.arrival)fail();
      l.metroStop=r.to;delete l.metroRide;l.arrival=0;
    }else if(key==='buy'&&!l.passes){
      l.passes=3;delta=-3000;
    }else{
      const [op,a,b,d,pose]=key.split('|'),from=+a,to=+b;
      const times=metroTimes(+d-3000,from,to);
      if(op!=='go'||!l.passes||!metroStops[from]||!metroStops[to]||from===to||nearbyMetro(car)!==from||
        car.onFoot?.bike||car.taxiPickup||Math.abs(car.speed)>.05||parkingKey(car)!==pose||
        times.depart!==+d||+d<=now||+d>now+33000)fail();
      l.parking??={pose,vehicle:p.vehicle??null,origin:0};
      l.metroRide={from,to,depart:+d,arrival:times.arrival};l.passes--;
    }
  }else fail();
  if(p.balance+delta<0)throw Error('Insufficient funds');
  return {...p,driver_life:l,balance:p.balance+delta,revision:p.revision+1};
}

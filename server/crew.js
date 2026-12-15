import {randomUUID} from 'node:crypto';
import {datPoint} from '../src/dat-geometry.js';

const stopped=p=>p&&!p.away&&Math.abs(p.run.car.speed)<.1;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const passenger=(players,id)=>[...players.values()].find(m=>m.riding===id);
export function seatAction(players,p,other,type){
  if(type==='unseat'){
    const rider=p.riding?p:passenger(players,p.id);
    if(!rider||!stopped(players.get(rider.riding)))return false;
    detach(rider);
    return true;
  }
  if(type==='cancelRide'){p.request=null;return true}
  if(!other||p===other||!stopped(p)||!stopped(other)||p.riding||other.riding||
    passenger(players,p.id)||passenger(players,other.id)||gap(p.run.car,other.run.car)>15)return false;
  if(type==='askRide'){p.request=other.id;return true}
  if(type!=='allowRide'||other.request!==p.id)return false;
  p.request=other.request=null;
  other.riding=p.id;
  other.input=null;
  other.ready=false;
  return true;
}
export function detach(rider){
  rider.riding=null;
  rider.input=null;
  Object.assign(rider.run.car,{gear:'P',speed:0,engineOn:false,handbrake:true});
}
export function startCrew(players,host,type,payable){
  const drivers=[...players.values()].filter(m=>m.ready&&!m.riding);
  if(drivers.length<2||!drivers.includes(host)||!drivers.every(d=>stopped(d)&&gap(d.run.car,host.run.car)<=120))return null;
  const {main}=host.run.route;
  const direction=host.run.progress+1250<main.length?1:-1;
  const stops=(type==='tour'?[350,750,1150]:[600]).map(m=>datPoint(main,host.run.progress+direction*m,2));
  if(stops.some(s=>gap(s,host.run.car)<220))return null;
  const paid=type==='freight'&&payable&&drivers.every(d=>d.identity.startsWith('user:'));
  return {id:randomUUID(),type,stops,index:0,stage:'driving',share:paid?554400/drivers.length:0,
    ids:drivers.map(d=>d.id),accounts:drivers.map(d=>d.identity.slice(5)),
    start:drivers.map(d=>d.run.distanceDriven)};
}
export function crewProgress(crew,players){
  if(crew?.stage!=='driving')return false;
  const goal=crew.stops[crew.index];
  const arrived=crew.ids.every((id,i)=>{
    const p=players.get(id);
    return stopped(p)&&gap(p.run.car,goal)<12&&p.run.distanceDriven-crew.start[i]>=(crew.type==='freight'?400:180);
  });
  if(!arrived)return false;
  if(crew.index+1<crew.stops.length){
    crew.index++;
    crew.start=crew.ids.map(id=>players.get(id).run.distanceDriven);
  }else crew.stage=crew.share?'paying':'done';
  return true;
}
export function paymentEnabled(){
  return !!(process.env.CONVOY_SERVICE_ROLE_KEY&&process.env.VITE_SUPABASE_URL);
}
export async function payCrew(crew){
  const key=process.env.CONVOY_SERVICE_ROLE_KEY;
  const result=await fetch(process.env.VITE_SUPABASE_URL+'/rest/v1/rpc/vdo_freight_pay',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({p_trip:crew.id,p_members:crew.accounts})
  });
  if(!result.ok||await result.json()!==crew.share)throw Error('Payment unavailable');
}

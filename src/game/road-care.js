import {datSignal} from '../dat-streets.js';
import {datPoint} from '../dat-geometry.js';
import {recordWear,equipment,serviceCost} from './garage.js';

export const offences={speed:['Quá tốc độ',20000],red:['Vượt đèn đỏ',40000],
  wrong:['Đi ngược chiều',50000],park:['Đỗ trong giao lộ',15000]};
export const sides={front:'Đầu xe',rear:'Đuôi xe',left:'Hông trái',right:'Hông phải'};
export const reputation=p=>Math.max(0,100-10*(p.road?.due??[]).length);
export function roadEvent(car,key){
  const state=car.rules??={};
  if(car.datClock<(state[key]??0))return;
  state[key]=car.datClock+30;
  car.roadAlert={text:offences[key][0]+(car.reports?' · Xem Cứu hộ':' · Cảnh báo'),until:car.datClock+4};
  if(car.reports?.length<10)car.reports.push(key);
}
export function monitorRoad(car,route,at,onRoad,dt){
  const r=car.rules??={};
  const point=datPoint(route.main,at);
  const along=-Math.sin(car.yaw+point.angle);
  const dir=along>0?1:-1;
  const offset=(car.z-point.z)*Math.cos(point.angle)-(car.x-point.x)*Math.sin(point.angle);
  let parked=false;
  for(const j of route.junctions){
    if(Math.abs(at-j.at)>25)continue;
    const line=dir===1?j.stopAt??j.crossingAt-2.2:j.reverseStopAt??j.at+7.7;
    if(onRoad&&r.main&&Math.abs(along)>.8&&car.speed>0&&Math.abs(at-r.at)<3&&
      (r.at-line)*dir<0&&(at-line)*dir>=0&&datSignal(j,car.datClock).main==='red')roadEvent(car,'red');
    if(Math.abs(at-j.at)<5&&car.handbrake&&Math.abs(car.speed)<.1)parked=true;
  }
  r.main=onRoad;r.at=at;
  for(const [key,condition,seconds] of [['speed',car.speed*3.6>car.roadLimit+3,2],
    ['wrong',onRoad&&car.speed>3&&Math.abs(along)>.85&&offset*dir<-.9,3],['park',parked,5]]){
    const timer=key+'Time';
    r[timer]=condition?(r[timer]??0)+dt:0;
    if(r[timer]>=seconds&&!r[key+'Seen']){roadEvent(car,key);r[key+'Seen']=true}
    if(!condition)r[key+'Seen']=false;
  }
}
export function crashSide(car,normal){
  if(!normal)return car.speed<0?'rear':'front';
  const right=normal.x*Math.cos(car.yaw)-normal.z*Math.sin(car.yaw);
  const front=-normal.x*Math.sin(car.yaw)-normal.z*Math.cos(car.yaw);
  return Math.abs(right)>Math.abs(front)?right>0?'right':'left':front>0?'front':'rear';
}
export function stationQuote(p,index,now=Date.now()){
  const day=Math.floor((now+25200000)/86400000);
  const electric=['vf3','dat-ebike'].includes(p.vehicle);
  const scale=p.owned.includes('dat-city-bike')&&!p.vehicle.startsWith('dat-')?9:1;
  const unit=scale*((electric?120:200)+((day*7+index*11)%31-15)*2);
  return {unit,cost:unit*Math.ceil(100-equipment(p).energy),key:index+':'+unit,
    label:(electric?'Sạc':'Xăng')+' '+unit.toLocaleString('vi-VN')+' ₫/1%'};
}
export function assistance(p,tow){
  const repair=serviceCost(p,'repair');
  return (tow?30000:10000)+(p.road?.insured?.[p.vehicle]?Math.ceil(repair/4):repair);
}
export function roadAction(p,action,key,car){
  const road={...p.road},due=[...(road.due??[])],insured={...road.insured};
  let cost=0;
  if(action==='report'){
    if(Object.hasOwn(offences,key)){if(due.length<10)due.push(key)}
    else if(Object.hasOwn(sides,key))road.crashes=[key,...(road.crashes??[])].slice(0,10);
    else throw Error('Invalid incident');
  }else if(action==='fine'){
    if(!due.includes(key))throw Error('Missing ticket');
    due.splice(due.indexOf(key),1);
    road.paid=[key,...(road.paid??[])].slice(0,10);
    cost=offences[key][1];
  }else{
    if(!car||!(Math.abs(car.speed)<=.1))throw Error('Stop first');
    p=recordWear(p,car);
    const kit=equipment(p);
    if(action==='fuel'){
      const index=Number(key.split(':')[0]),quote=stationQuote(p,index);
      const station=car.stations?.[index];
      if(!station||Math.hypot(car.x-station.x,car.z-station.z)>25||quote.key!==key||!quote.cost)throw Error('Invalid station');
      cost=quote.cost;kit.energy=100;
      if(p.active)p.active={...p.active,fuelPaid:(p.active.fuelPaid??0)+cost};
    }else if(action==='insure'){
      if(insured[p.vehicle]||kit.damage>0)throw Error('Invalid insurance');
      cost=25000;insured[p.vehicle]=true;
    }else{
      if(!kit.damage)throw Error('No damage');
      cost=assistance(p,action==='tow');
      if(p.active?.status==='picked_up')p.active={...p.active,damaged:p.active.damaged||kit.damage>p.active.damage,damage:0};
      kit.damage=0;delete insured[p.vehicle];
    }
    p.garage[p.vehicle]=kit;
  }
  if(p.balance<cost)throw Error('Insufficient funds');
  return {...p,balance:p.balance-cost,road:{...road,due,insured}};
}

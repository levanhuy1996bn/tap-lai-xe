import {fillAmount,tankSize,fuelPrice} from './fuel.js';
import {isCareerBike,isElectric} from './special-career.js';
import {datSignal} from '../dat-streets.js';
import {datPoint} from '../dat-geometry.js';
import {recordWear,equipment,serviceCost} from './garage.js';

export const offences={speed:['Quá tốc độ',20000],red:['Vượt đèn đỏ',40000],
  wrong:['Đi ngược chiều',50000],park:['Đỗ trong giao lộ',15000]};
export const sides={front:'Đầu xe',rear:'Đuôi xe',left:'Hông trái',right:'Hông phải'};
export const reputation=p=>Math.max(0,100-10*(p.road?.due??[]).length);
export function roadEvent(car,key,source='camera'){
  const state=car.rules??={};
  const id=key==='red'?key+':'+source:key;
  if(car.datClock<(state[id]??0))return;
  state[id]=car.datClock+(key==='red'?4:15);
  const [title,amount]=offences[key];
  const actor=car.onFoot??car;
  const nearby=bot=>bot.patrol&&bot.visible&&bot.active!==false&&Math.hypot(bot.x-actor.x,bot.z-actor.z)<70;
  const patrol=car.blockCars?.find(nearby)??car.datTraffic?.find(nearby);
  const checkpoint=state.checkpoint;
  const canStop=!!(patrol||checkpoint);
  const career=!!car.reports;
  const full=career&&((car.ticketCount??0)+car.reports.filter(v=>Object.hasOwn(offences,v)).length>=10||car.reports.length>=10);
  const method=checkpoint?'Chốt CSGT':patrol?'Tuần tra':'Phạt nguội';
  if(career&&!full){
    car.reports.push(key);
    const record={key,method,speed:Math.round(Math.abs(actor.bike?.speed??car.speed)*3.6),
      limit:car.roadLimit,kg:car.freight?.kg??0,x:Math.round(actor.x),z:Math.round(actor.z)};
    (car.evidence??=[]).push(record);
    (car.pendingFrames??=[]).push(record);
  }
  const text=title+(career?(full?' · Đã đủ 10 biên bản':' · '+amount.toLocaleString('vi-VN')+' ₫'):' · Cảnh báo');
  car.roadAlert={text:method+' · '+text+(career?' · Giao thông':''),until:car.datClock+6};
  if(canStop&&!car.police?.active){
    car.police={active:true,checkpoint,patrol,started:car.datClock,held:0,text};
  }
}
export function trafficWarning(car){
  const order=car.police;
  if(order?.active){
    const message=order.held>0?'Giữ xe đứng yên '+Math.ceil(2-order.held)+' giây':
      (order.guide??'Tấp phải ngoài giao lộ')+' · '+Math.max(0,Math.ceil(28-(car.datClock-order.started)))+' s';
    return 'CSGT · '+message+' · '+order.text;
  }
  return car.roadAlert?.until>car.datClock?car.roadAlert.text:null;
}
function checkStop(car,route,at,onRoad,offset,dir,dt,width){
  const order=car.police;
  if(!order?.active)return;
  const actor=car.onFoot??car;
  const elapsed=car.datClock-order.started;
  const clear=route.junctions.every(j=>at<(j.stopAt??j.at-8)-2||at>(j.reverseStopAt??j.at+8)+2);
  const right=offset*dir;
  const edge=onRoad?right>=Math.max(1.1,width-2.1):
    Math.abs(offset)<width+2?right>0:route.pavement&&!route.pavement(actor,{margin:-1.25})&&route.pavement(actor,{margin:1.6});
  order.guide=car.highway?'Tấp vào làn khẩn cấp':!clear?'Ra khỏi giao lộ':!edge?'Tấp vào lề phải':'Dừng hẳn ở lề phải';
  order.held=Math.abs(actor.bike?.speed??car.speed)<.12&&clear&&(car.highway?car.highway.shoulder:edge)?order.held+dt:0;
  if(order.held>=2||elapsed>28){
    order.active=false;
    const outcome=order.held>=2?'Đã kiểm tra · Có thể đi tiếp':'Hết hiệu lệnh · Không dừng kịp';
    car.roadAlert={text:outcome+(car.reports?' · Xem Giao thông':''),until:car.datClock+5};
  }
}
export function monitorRoad(car,route,at,onRoad,dt,width=route.width??3.35){
  const r=car.rules??={};
  const actor=car.onFoot??car,speed=actor.bike?.speed??car.speed;
  const point=datPoint(route.main,at);
  const along=-Math.sin(actor.yaw+point.angle);
  const dir=along>0?1:-1;
  const offset=(actor.z-point.z)*Math.cos(point.angle)-(actor.x-point.x)*Math.sin(point.angle);
  const nose=actor.bike?actor.bike.vehicle.wheelbase/2:Math.max(0,-(car.vehicle?.body?.front??0));
  const cross=-Math.cos(actor.yaw+point.angle);
  const frontAt=at+nose*along,frontSide=offset+nose*cross;
  const moved=r.at!=null&&Math.hypot(at-r.at,offset-r.offset)<Math.max(3,speed*dt+1);
  let parked=false;
  const previousPost=r.checkpoint;
  r.checkpoint=null;
  for(const [index,j] of route.junctions.entries()){
    if(Math.abs(at-j.at)>42)continue;
    if(index%2===0&&Math.hypot(at-j.at+14,offset-(j.width??width))<39)r.checkpoint=j;
    if(Math.abs(at-j.at)<5&&!actor.bike&&car.handbrake&&Math.abs(speed)<.1)parked=true;
    if(!moved||speed<=0)continue;
    const signal=datSignal(j,car.datClock);
    const line=dir===1?j.stopAt??j.crossingAt-2.2:j.reverseStopAt??j.at+7.7;
    if(onRoad&&r.main&&Math.abs(along)>.42&&(r.frontAt-line)*dir<0&&(frontAt-line)*dir>=0&&signal.main==='red'){
      roadEvent(car,'red','main'+j.at);
    }
    // A side approach crosses the near edge of the main carriageway.
    const edge=j.width+1;
    if(Math.abs(frontAt-j.at)<5.5&&Math.abs(cross)>.45&&Math.abs(r.frontSide)>edge&&
      Math.abs(frontSide)<=edge&&cross*r.frontSide<0&&signal.side==='red'&&
      (!route.pavement||route.pavement(actor,{ignore:route.main,margin:.4}))){
      roadEvent(car,'red','side'+j.at);
    }
  }
  if(r.checkpoint&&r.checkpoint!==previousPost&&car.freight?.limit&&!(car.roadAlert?.until>car.datClock)){
    car.roadAlert={text:'Trạm cân · '+car.freight.kg+' kg · Tối đa '+car.roadLimit+' km/h',until:car.datClock+4};
  }
  Object.assign(r,{main:onRoad,at,offset,frontAt,frontSide});
  for(const [key,condition,seconds] of [['speed',speed*3.6>car.roadLimit+3,2],
    ['wrong',onRoad&&speed>3&&Math.abs(along)>.85&&offset*dir<-.9,3],['park',parked,5]]){
    const timer=key+'Time';
    r[timer]=condition?(r[timer]??0)+dt:0;
    if(r[timer]>=seconds&&!r[key+'Seen']){roadEvent(car,key);r[key+'Seen']=true}
    if(!condition)r[key+'Seen']=false;
  }
  checkStop(car,route,at,onRoad,offset,dir,dt,width);
}
export function crashSide(car,normal){
  if(!normal)return car.speed<0?'rear':'front';
  const right=normal.x*Math.cos(car.yaw)-normal.z*Math.sin(car.yaw);
  const front=-normal.x*Math.sin(car.yaw)-normal.z*Math.cos(car.yaw);
  return Math.abs(right)>Math.abs(front)?right>0?'right':'left':front>0?'front':'rear';
}
export function stationQuote(p,index,now=Date.now(),requested=Infinity){
  if(tankSize(p.vehicle)){
    const fill=fillAmount(p.vehicle,equipment(p).energy,requested);
    return {...fill,unit:fill.capacity*fuelPrice/100,key:index+':'+fuelPrice+':'+fill.ml,label:'Xăng 18.000 ₫/lít'};
  }
  const day=Math.floor((now+25200000)/86400000);
  const electric=isElectric(p.vehicle);
  const scale=p.owned.includes('dat-city-bike')&&!isCareerBike(p.vehicle)?9:1;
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
    if(Object.hasOwn(offences,key)&&due.length<10){
      due.push(key);
      road.tickets=[{key,at:Date.now(),vehicle:p.vehicle,paid:false},...(road.tickets??[])].slice(0,30);
    }else if(Object.hasOwn(offences,key))return p;
    else if(Object.hasOwn(sides,key))road.crashes=[key,...(road.crashes??[])].slice(0,10);
    else throw Error('Invalid incident');
  }else if(action==='fine'){
    if(!due.includes(key))throw Error('Missing ticket');
    const pending=road.tickets?.filter(t=>!t.paid&&t.key===key)??[];
    if(pending.length===due.filter(k=>k===key).length){
      road.tickets=road.tickets.map(t=>t===pending.at(-1)?{...t,paid:true}:t);
    }
    due.splice(due.indexOf(key),1);
    road.paid=[key,...(road.paid??[])].slice(0,10);
    cost=offences[key][1];
  }else{
    if(!car||!(Math.abs(car.speed)<=.1))throw Error('Stop first');
    p=recordWear(p,car);
    const kit=equipment(p);
    if(action==='fuel'){
      const index=Number(key.split(':')[0]),quote=stationQuote(p,index,Date.now(),Number(key.split(':')[2]??Infinity));
      const station=car.stations?.[index];
      if(!station||Math.hypot(car.x-station.x,car.z-station.z)>25||quote.key!==key||!quote.cost)throw Error('Invalid station');
      cost=quote.cost;kit.energy=quote.after??100;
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

import {northTaxi} from './north-center.js';
import {newId} from '../uuid.js';
import {roadTrip,travelPose,passengerSeats,exitPoint,offset} from './passenger-route.js';
import {locationOnPath} from '../exam-layout.js';
import {datPoint} from '../dat-geometry.js';
import {datHighway,datRoadWidth} from '../dat.js';
import {overlapsFootprint,rectangleFootprint} from '../driving.js';
import {clearForPlayer} from './on-foot.js';
import {stops} from './trip-stops.js';

export const taxiPlaces=[...stops,{name:'Hồ Sen Plaza',x:-367,z:257},{name:'Vịnh Sao',x:333,z:-366},northTaxi,{name:'Ga Bắc Thành',x:590,z:5}];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const drivers=[['Mai','43A-218.65'],['Tuấn','43A-357.92'],['An','43A-502.18']];
const approach=22;
function pose(plan,left){
  const {road,at,side,width}=plan;
  const inset=(plan.inset??1.14)+Math.min(1,left/14)*Math.min(1,width*.18);
  const p=datPoint(road,at-side*left,side*(width-inset));
  return {...p,yaw:-p.angle+side*Math.PI/2,footprint:rectangleFootprint(p.x,p.z,p.angle,4.95,2.08)};
}
function free(route,car,p){
  return !overlapsFootprint(p.footprint,car.onFoot.footprint??rectangleFootprint(car.onFoot.x,car.onFoot.z,0,.6,.6))
    &&clearForPlayer(route,car,p,false,p.footprint);
}
export function findPickup(route,car,point,limit=70){
  const roads=[route.main,...route.sideRoads];
  const sorted=roads.map(road=>({road,...locationOnPath(road,point)}))
    .filter(r=>r.distance<limit+10&&r.road.length>32).sort((a,b)=>a.distance-b.distance);
  let best,score=limit;
  const shifts=Array.from({length:73},(_,i)=>Math.ceil(i/2)*(i%2?2:-2));
  for(const {road,at:nearest,distance:d} of sorted){
    if(d>score+10)break;
    const main=road===route.main;
    const anchor=datPoint(road,nearest);
    const preferred=(point.z-anchor.z)*Math.cos(anchor.angle)-(point.x-anchor.x)*Math.sin(anchor.angle)>=0?1:-1;
    for(const side of [preferred,-preferred])for(const shift of shifts){
      const at=nearest+shift;
      if(Math.min(at,road.length-at)<7||Math.min(at-side*approach,road.length-at+side*approach)<3)continue;
      const width=main?datRoadWidth(route,at):road.width;
      if(!(width>=3)||main&&(datHighway(route,at)||route.junctions.some(j=>
        [j.at,j.crossingAt,j.reverseCrossingAt].some(x=>Math.abs(x-at)<10))))continue;
      for(const inset of [1.14,1.65]){
        const curb=datPoint(road,at,side*(width+1.89-inset));
        const gap=distance(point,curb);
        if(gap>=limit||gap+(side===preferred?0:12)>=score||!clearForPlayer(route,car,curb))continue;
        const center=datPoint(road,at);
        if(sorted.some(r=>r.road!==road&&locationOnPath(r.road,center).distance<(r.road.width??8.6)+5))continue;
        const plan={road,at,side,width,curb,gap,inset};
        if(!exitPoint({route,car},pose(plan,0)))continue;
        let ok=true;
        for(let i=0;i<=approach;i+=2){
          const p=pose(plan,i);
          if(!free(route,car,p)||Math.cos(p.angle-center.angle)<.85){ok=false;break}
        }
        if(ok){score=gap+(side===preferred?0:12);best=plan}
      }
    }
  }
  return best;
}
export function requestTaxi(run,pickup=-1,destination=1,wave=false,seat='taxi'){
  const {car,route}=run;
  const person=car.onFoot;
  if(car.taxiPickup||!person||person.homeFloor||person.climbHome||person.bike||person.water||person.activity||car.voyage||person.carrying)return 'Hãy đứng đi bộ ở nơi trống để gọi xe.';
  const point=pickup===-1?person:taxiPlaces[pickup],to=taxiPlaces[destination];
  if(!point||!to||distance(point,to)<25)return 'Chọn điểm đến khác điểm đón.';
  const plan=findPickup(route,car,point,wave?14:pickup===4?180:75);
  if(!plan)return 'Chưa có chỗ dừng trống. Hãy đến gần lề đường, tránh giao lộ.';
  const [driver,plate]=drivers[Math.floor(plan.at)%drivers.length];
  const fare=taxiFare(plan.curb,to);
  car.taxiPickup={code:newId(),seat,plan,driver,plate,fare,to,wave,left:approach,wait:3,eta:10,status:'coming',blocked:0};
  if(wave)person.waveUntil=performance.now()+2500;
  return null;
}
export function cancelTaxi(car){
  if(car.onFoot)delete car.onFoot.waveUntil;
  delete car.taxiPickup;
}
export function stepTaxi(run,dt){
  const {car,route}=run,t=car.taxiPickup;
  if(!t)return;
  if(!car.onFoot||car.onFoot.bike){cancelTaxi(car);return}
  if(t.status==='payment')return;
  if(t.trip)return passengerStep(run,t,dt);
  if(t.status==='arrived'||t.status==='failed')return;
  if(t.wait>0){t.wait=Math.max(0,t.wait-dt);t.eta=Math.ceil(t.wait+7);return}
  const left=Math.max(0,t.left-dt*Math.min(5,1+t.left*.55));
  const p=pose(t.plan,left);
  if(!free(route,car,p)){
    t.blocked+=dt;
    t.status=t.blocked>15?'failed':'blocked';
    if(t.status==='failed')delete t.pose;
    return;
  }
  t.blocked=0;
  t.pose=p;t.left=left;
  t.eta=Math.ceil(left>7?(left-7)/5+3:Math.log(1+.55*left)/.55);
  t.status=left?'coming':'arrived';
}

export function taxiFare(a,b){
  return 1000*Math.ceil((7000+distance(a,b)*12)/1000);
}
export function directTaxi(run,to,balance,early=false){
  const {route,car}=run,t=car.taxiPickup;
  const drop=findPickup(route,car,to,early?26:to===taxiPlaces[4]?180:85);
  if(!drop)return 'Không có lề trống ở điểm này. Chọn điểm khác.';
  const finish=pose(drop,0);
  if(early&&distance(finish,t.pose)<7)return 'Chọn lề xa hơn.';
  const line=roadTrip(route,t.pose,finish);
  if(!line)return 'Không có tuyến đường phù hợp.';
  const fare=early?Math.min(t.fare,taxiFare(t.plan.curb,drop.curb)):taxiFare(t.plan.curb,to);
  if(fare>balance)return 'Ví chưa đủ tiền cho tuyến này.';
  Object.assign(t,{line,finish,drop,progress:0,fare,to,blocked:0,early,noStop:false});
  return '';
}
export function boardTaxi(run,balance){
  const {car}=run,t=car.taxiPickup,p=car.onFoot;
  if(!p||t?.status!=='arrived'||p.bike||p.ride||p.water||p.activity)return 'Hãy đứng bên cửa xe.';
  if(distance(p,t.plan.curb)>7)return 'Đến gần điểm đón hơn.';
  const door=exitPoint(run,t.pose);
  if(!door)return 'Cửa xe đang bị chắn.';
  const n=Math.ceil(distance(p,door)/.25);
  for(let i=1;i<=n;i++){
    if(!clearForPlayer(run.route,car,{x:p.x+(door.x-p.x)*i/n,z:p.z+(door.z-p.z)*i/n}))
      return 'Lối đi bị chắn. Hãy đi bộ tới cửa sau bên phải.';
  }
  const err=directTaxi(run,t.to,balance);
  if(err)return err;
  Object.assign(t,{trip:true,status:'opening',clock:0,door:0,preview:false,start:{x:p.x,z:p.z},entry:door,speed:0});
  return '';
}
export function requestStop(run){
  const t=run.car.taxiPickup;
  if(t?.status!=='moving')return;
  if(t.line.length-t.progress<23){t.early=true;return}
  for(let ahead=16;ahead<t.line.length-t.progress-5;ahead+=14){
    const future=travelPose(t.line,t.progress+ahead);
    const target={...offset(future,0,4),name:'Dừng theo yêu cầu'};
    if(!directTaxi(run,target,t.fare,true))return;
    if(ahead>=300)break;
  }
  t.early=true;
  t.noStop=true;
}
export function alightTaxi(run){
  const {car}=run,t=car.taxiPickup;
  if(t?.status!=='stopped')return;
  const point=exitPoint(run,t.pose);
  if(!point)return 'Lề phải đang bị chắn. Chờ chỗ trống hoặc chọn điểm khác.';
  Object.assign(t,{exit:point,status:'leaving',clock:0});
}
function passengerStep(run,t,dt){
  const {car,route}=run,p=car.onFoot;
  t.clock+=dt;
  if(t.status==='opening'){
    const f=Math.min(1,t.clock/1.25);
    p.x=t.start.x+(t.entry.x-t.start.x)*f;
    p.z=t.start.z+(t.entry.z-t.start.z)*f;
    p.footprint=rectangleFootprint(p.x,p.z,0,.56,.56);
    p.moving=f<1;p.distance=(p.distance??0)+dt*2;
    t.door=t.seat==='bike'?0:Math.min(1,t.clock*2);
    if(t.clock<1.5)return;
    t.status='closing';t.clock=0;
  }
  if(t.status==='closing'){
    t.door=t.seat==='bike'?0:Math.max(0,1-t.clock*2);
    if(!t.door)t.status='moving';
  }else if(t.status==='moving'){
    const remain=t.line.length-t.progress;
    const limit=Math.min(13,Math.sqrt(6*remain)+.3);
    t.speed=Math.min(limit,t.speed+3.2*dt);
    const at=Math.min(t.line.length,t.progress+t.speed*dt);
    const next=travelPose(t.line,at);
    const conflict=b=>b.footprint&&overlapsFootprint(next.footprint,b.footprint);
    if(car.datTraffic.some(conflict)||car.blockCars?.some(conflict)){
      t.blocked+=dt;t.speed=0;
    }else{
      t.blocked=0;t.progress=at;t.pose=next;
      if(at>=t.line.length){t.pose=t.finish;t.status='stopped';t.speed=0}
    }
  }else if(t.status==='leaving'){
    t.door=t.seat==='bike'?0:Math.min(1,t.clock*2);
    if(t.clock>=.65){
      const q=exitPoint(run,t.pose);
      if(!q){t.status='stopped';t.door=0;return}
      delete p.ride;
      Object.assign(p,q,{yaw:t.pose.yaw,facing:t.pose.yaw,moving:false,footprint:rectangleFootprint(q.x,q.z,0,.56,.56)});
      t.status='payment';t.trip=false;t.door=0;
      return;
    }
  }
  const seat=passengerSeats[t.seat];
  const q=offset(t.pose,-seat.back,seat.right);
  Object.assign(p,q,{moving:false,footprint:null,yaw:t.pose.yaw+Math.PI,
    ride:{id:'taxi',seat:t.seat,inside:true,height:route.heightAt(q.x,q.z)}});
}

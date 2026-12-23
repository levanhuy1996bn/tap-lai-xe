import {ticketPort} from './ferry.js';
import {quayAt} from './river-bus.js';
import {landingAt} from './river-piers.js';
import {booths,northPoint,northTaxi,bays} from './north-center.js';
import {benches as highwayBenches} from './expressway.js';
import {marketFair} from './neighborhood.js';
import {lakeSites,guests} from './lake-life.js';
import {datHour} from '../dat-clock.js';
import {nearbyService} from './living-world.js';
import {benches,parkPoint} from './parks.js';
import {carts,cityOpen} from './city-lots.js';

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const vehicleCanBoard=v=>v.serviceBus||['minibus','coach','dat-bus'].includes(v.id);

export const sports={
  ball:{name:'Bóng rổ',label:'Ném bóng',hit:'Vào rổ!'},
  football:{name:'Bóng đá',label:'Sút bóng',hit:'Vào gôn!'},
  badminton:{name:'Cầu lông',label:'Giao cầu',hit:'Cầu trong sân!'}
};

export function sportChallenge(car){
  const events=Object.entries(sports).map(([kind,{name}])=>{
    const best=car.sportBest?.[kind];
    return {kind,name,best,won:best>=3};
  });
  return {events,complete:events.every(e=>e.won)};
}

export function nearestCourts(parks,p){
  return Object.entries(sports).flatMap(([kind,sport])=>{
    let site,metres=Infinity;
    for(const park of parks){
      if(kind==='ball'?!park.court:park.feature!==kind)continue;
      const d=distance(park,p);
      if(d<metres){site=park;metres=d}
    }
    return site?[{kind,site,name:sport.name,metres:Math.round(metres)}]:[];
  });
}

import {branch as bankBranch} from './bank.js';
export function cityAction(route,car){
  const p=car.onFoot,hour=datHour(car);
  if(!p){
    if(!vehicleCanBoard(car.vehicle)||Math.abs(car.speed)>.08||car.boardUntil>car.datClock)return;
    if(!car.passengers&&(hour<5||hour>=22))return;
    const site=route.places?.find(s=>s.kind==='station'&&distance(s,car)<6&&distance(s.stop,car)<s.width+2);
    if(!site)return;
    const trip=car.passengers;
    if(trip?.from===site.id||site.id===car.lastStop&&car.boardUntil+15>car.datClock)return;
    return {site,kind:'bus',label:trip?'Trả khách':'Đón khách'};
  }
  if(p.carrying||p.bike&&(!p.bike.side||Math.abs(p.bike.speed)>.08))return;
  if(p.activity?.seat?.arena||p.activity?.seat?.garden||p.activity?.seat?.church||p.activity?.prayer)return;
  if(p.activity)return {kind:'stop',label:p.activity.seat?'Đứng dậy':'Dừng tập'};
  if(route.seed==='vdo3'&&!p.bike&&Math.abs(p.z-bankBranch.z)<1.6&&Math.abs(p.x-bankBranch.x)<3.5)
    return {kind:'bank80',site:bankBranch,label:p.x>403?'Dùng ATM':'Giao dịch tại quầy'};
  const station=route.railway?.find(s=>s.entrance&&distance(p,s.entrance)<5);
  if(station&&!p.bike)return {kind:'rail-hall',site:station,label:'Vào sảnh ga Bắc Thành'};
  const port=route.ports&&!p.bike&&ticketPort(p);
  if(port)return {kind:'deck-duty',site:port,label:'Điều độ phà và tàu hàng'};
  const quay=route.landings&&quayAt(p);
  if(quay)return {kind:'river-bus',site:quay,label:'Buýt sông · '+quay.name};
  const landing=route.landings&&landingAt(p);
  if(landing)return {kind:'river-pier',site:landing,label:'Xem giờ đò ngang'};
  let best,range=Infinity;
  function add(site,kind,label,point,r,extra){
    const gap=distance(point,p);
    if(gap<=r&&gap<range){
      best={site,kind,label,point,...extra};
      range=gap;
    }
  }
  if(route.expressway&&!p.bike)for(const seat of highwayBenches)
    add(seat,'rest','Ngồi nghỉ tại trạm',seat,2.1,{seat});
  if(route.district&&!p.bike)for(const site of lakeSites){
    if(!site.label)continue;
    add(site,site.type,'Vào '+site.label,{x:site.x,z:260.8},3.6,{open:guests(site.type,hour)>0});
  }
  const vehicle=car.careerCycle?p:car;
  if(!p.bike||car.careerCycle&&p.bike.vehicle.motor){
    const station=nearbyService(vehicle,route.places??[]);
    if(!p.bike&&Math.abs(car.speed)<.1){
      if(station?.kind==='garage')add(station,'garage','Vào xưởng',station,5,{open:true});
      if(station?.kind==='showroom')add(station,'showroom','Vào Showroom',station,5);
      if(station?.kind==='energy'&&car.energy>=100)add(station,'energy','Vào trạm',station,5,{open:true});
    }
    if(station?.kind==='energy'&&car.energy<100&&Math.abs(car.speed)<.1)
      add(station,'energy',car.vehicle.motor==='electric'||p.bike?.vehicle.motor==='electric'?'Sạc đầy':'Đổ đầy',station,5);
  }
  for(const site of route.parks??[]){
    if(p.bike||distance(site,p)>16)continue;
    for(const [x,z] of benches){
      const seat=parkPoint(site,x,z);
      if(!car.neighbors?.some(n=>distance(n.pose,seat)<.9))
        add(site,'rest','Ngồi nghỉ',seat,1.8,{seat:{...seat,facing:-site.angle+(z<0?Math.PI:0)}});
    }
    add(site,'exercise','Tập thể dục',parkPoint(site,-3,-5),2.6);
    if(site.court===false)add(site,'pairs','Lật ô tìm cặp',parkPoint(site,2,0),2);
    if(car.shot?.start+2>car.datClock)continue;
    if(site.feature==='football'||site.feature==='badminton')
      add(site,site.feature,sports[site.feature].label,parkPoint(site,-3.3,0),2.35);
    if(site.court)add(site,'ball','Ném bóng rổ',parkPoint(site,4,0),3.4);
  }
  for(const site of route.cityLots??[]){
    if(site.north){
      if(distance(site,p)>21)continue;
      const open=cityOpen('mall',hour);
      for(const [zone,label,x] of booths)add(site,'mall',label,northPoint(x,.9),3.05,{open,zone});
      add(site,'mall','Bắc Thành Center',site.stop,3.5,{open,zone:'hall'});
      add(site,'mall','Điểm đón taxi',northTaxi,3,{open,zone:'taxi'});
      for(const bay of bays)add(site,'mall','Bãi xe Bắc Thành',bay,3.4,{open,zone:'parking'});
      continue;
    }
    if(distance(site,p)>13)continue;
    const at=(x,z)=>parkPoint(site,x,z);
    if(site.type==='cafe'){
      const seat=at(-4,3.7);
      const free=!p.bike&&distance(p,seat)<2.4&&!car.neighbors?.some(n=>distance(n.pose,seat)<.65);
      add(site,'cafe','Cà phê',at(0,2),4,{open:hour>=6&&hour<22});
      for(const x of [-5,5])add(site,'cafe','Cà phê',at(x,3.7),3.3,
        {open:hour>=6&&hour<22,seat:free?{...seat,facing:Math.PI/2-site.angle}:null});
    }
    if(['market','night'].includes(site.type))for(const x of [-3,3])for(const z of [-2,2])
      {
        const fair=site.type==='market'&&marketFair(car);
        add(site,site.type,fair?'Ghé chợ cuối tuần':'Ghé sạp hàng',at(x,z),3.7,{open:cityOpen(site.type,hour),fair});
      }
    if(site.type==='hospital'){
      add(site,'hospital','A · Lối khách',at(-3.3,5.6),2.6,{open:true,zone:'guest'});
      add(site,'hospital','B · Bàn giao cấp cứu',at(3.3,5.6),2.6,{open:true,zone:'emergency'});
    }
    if(site.type==='school')add(site,'school','Điểm đón BM01',at(4,6),2.1,{open:true,zone:'pickup'});
    const labels={library:'Đại học Ánh Dương · Thư viện',hospital:'Quầy tiếp đón',school:'Cổng trường',mall:'Sảnh mua sắm'};
    if(labels[site.type])add(site,site.type,labels[site.type],at(0,2.3),4.5,{open:cityOpen(site.type,hour)});
    if(site.type==='mart')add(site,'mart','Siêu thị',at(0,2),4.5,{open:true});
    if(site.type==='walk')for(const [x,z] of carts)
      add(site,'walk','Xe hàng rong',at(x,z),3,{open:hour>=15&&hour<23&&!['rain','snow'].includes(car.drivingWeather)});
  }
  if(!p.bike)for(const n of car.neighbors??[]){
    if(n.resident&&!n.reaction)add(n.resident,'resident','Trò chuyện · '+n.resident.name,n.pose,2.2,{open:true});
  }
  return best;
}

export function boardPassengers(car,site){
  if(car.passengers?.from===site.id||car.boardUntil>car.datClock)return false;
  car.lastStop=site.id;
  car.boardUntil=car.datClock+5;
  car.boardingOut=!!car.passengers;
  car.passengers=car.boardingOut?null:{from:site.id};
  car.notice=car.boardingOut?'Đang trả khách tại bến':'Đang đón khách · Đến bến khác để trả khách';
  return true;
}

export function startActivity(car,action){
  const p=car.onFoot;
  if(!p)return;
  if(action.kind==='stop'){delete p.activity;return}
  p.moving=false;
  p.running=false;
  if(action.kind==='rest'||action.kind==='exercise'){
    p.activity={seat:action.seat,exercise:!action.seat};
    return;
  }
  const person=car.neighbors?.filter(n=>n.site===action.site&&!n.reaction&&!n.mobile&&
    (action.kind!=='ball'||n.job.role==='basketball'))
    .sort((a,b)=>distance(a.pose,p)-distance(b.pose,p))[0];
  if(person&&distance(person.pose,p)<5){
    person.gaze={angle:Math.atan2(p.z-person.pose.z,p.x-person.pose.x),until:car.datClock+3};
    p.facing=Math.atan2(p.x-person.pose.x,p.z-person.pose.z);
  }
}

export function shoot(car,site,accuracy,kind='ball'){
  const p=car.onFoot;
  const scored=Math.abs(accuracy-.5)<=.15+Number.EPSILON;
  const side=Math.sign(accuracy-.5);
  const target=kind==='football'?parkPoint(site,-10,scored?(accuracy-.5)*5:side*1.85):
    kind==='badminton'?parkPoint(site,-8.6,scored?(accuracy-.5)*12:side*3.25):
    parkPoint(site,7.66,scored?0:side*.97);
  p.yaw=p.facing=Math.atan2(p.x-target.x,p.z-target.z);
  const mate=kind==='ball'?car.neighbors?.find(n=>n.site===site&&n.job.role==='basketball'):null;
  const shot={kind,ground:mate?.ground??site.ground??0,start:car.datClock,from:{x:p.x,z:p.z},target,scored,mate:mate?.pose};
  if(mate)mate.passUntil=car.datClock+2;
  car.shot=shot;
  const rounds=car.sportRounds??={};
  const previous=rounds[kind]??[];
  rounds[kind]=[...(previous.length===5?[]:previous),scored];
  if(rounds[kind].length===5){
    const best=car.sportBest??={};
    const before=sportChallenge(car).complete;
    best[kind]=Math.max(best[kind]??0,rounds[kind].filter(Boolean).length);
    shot.champion=!before&&sportChallenge(car).complete;
  }
  if(kind==='football')p.kickUntil=performance.now()+480;
  else p.throwUntil=performance.now()+650;
  return shot;
}

export function shotNotice(car){
  if(car.shot.champion)return 'Đã chinh phục 3 môn thể thao!';
  const {kind,scored}=car.shot;
  const results=car.sportRounds[kind];
  const hits=results.filter(Boolean).length;
  const status=results.length===5?'Kết quả':('Lượt '+results.length);
  return (scored?sports[kind].hit:'Trượt rồi')+' · '+status+' · '+hits+'/5 điểm';
}

export function ballAt(shot,time){
  const t=time-shot.start;
  if(t<0||t>=2)return null;
  if(shot.kind==='football'||shot.kind==='badminton'){
    const shuttle=shot.kind==='badminton';
    const f=Math.min(1,t);
    const y=shuttle ? .14+1.55*(1-f)+6*f*(1-f):
      t<1 ? .21+.52*f+1.55*f*(1-f):.21+.52*Math.max(0,1-10*(t-1)**2);
    return {x:shot.from.x+(shot.target.x-shot.from.x)*f,z:shot.from.z+(shot.target.z-shot.from.z)*f,y};
  }
  const end=shot.mate??shot.from;
  const [a,b,f]=t<1?[shot.from,shot.target,t]:[shot.target,end,t-1];
  // Gravity on the shot, then a bounce pass to the partner.
  const y=t<1?1.64+1.44*f+4.9*f*(1-f)
    :f<=.5?3.08-3.46*f-4.9*f*f:.125+4.12*(f-.5)-4.9*(f-.5)**2;
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y};
}

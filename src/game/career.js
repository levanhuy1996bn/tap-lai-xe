import {tourAction} from './tour.js';
import {bankAction,invoice} from './bank.js';
import {bankNow} from './bank-clock.js';
import {factoryAction} from './factory.js';
import {villageAction} from './village.js';
import {propertyAction} from './property.js';
import {householdAction} from './household.js';
import {academyAction} from './academy.js';
import {hospitalAction} from './hospital.js';
import {networkAction,metroStops} from './rail-network.js';
import {railCommands,railMission} from './rail-journey.js';
import {railAction} from "./rail-tickets.js";
import {passengerAction} from './air-passenger.js';
import {carrierAction} from './carrier-duty.js';
import {airOpsAction} from './air-ops.js';
import {pilotAction} from './pilot.js';
import {freightAction} from './sea-freight.js';
import {bayAction} from './bay-trip.js';
import {captainAction} from './captain.js';
import {deckAction,syncDeck} from './deck-duty.js';
import {riverAction,syncRiver} from './river-bus.js';
import {skipperAction,syncSkipper} from './skipper.js';
import {resumeSkiff,skiffAction} from './skiff.js';
import {mallOperation} from './mall-ops.js';
import {retailAction} from './mall-retail.js';
import {serviceAction} from './service-shift.js';
import {coachStep,reliefStops} from './coach-route.js';
import {taxiTransaction} from './taxi-bill.js';
import {tripAction,restorePassenger,placePedestrian} from './city-trips.js';
import {payResort} from './resort.js';
import {buyTicket as buyWinterTicket} from './winter-tickets.js';
import {buyGift} from './gift-shop.js';
import {toggleOnFoot} from './on-foot.js';
import {prepareGarage} from './garage-lot.js';
import {prepareHomes} from './walk-home.js';
import {specialistFor,extendMarket} from './special-career.js';
import {courierBike} from './bicycle.js';
import {SPECIAL_VEHICLES} from '../vehicles.js';
import {contact,directRoute,remember,regularBonus} from './regulars.js';
import {crops,purchasePrice,supplyAfter} from './agriculture.js';
import {construction} from './construction.js';
import {airportJobs,arrivalAt} from './airport.js';
import {municipal,finishSite,workSite} from './municipal.js';
import {worldPoint} from '../driving.js';
import {setupSemi} from './semi.js';
import {parkingAction} from './smart-parking.js';
import {freightLoad} from './traffic-records.js';
import {roadAction,reputation} from './road-care.js';
import {changeSupply} from './supplies.js';
import {newId} from '../uuid.js';
import {assigned,businessActions,businessAction} from './business.js';
import {DAT_CARS} from '../dat-vehicle-types.js';
import {claimAttendance} from './attendance.js';
import {payToll} from './expressway.js';
import {buyTicket} from './ferry.js';
import {bicycles,poweredBikes,twoWheelers,startBike} from './bicycle.js';
import {homeActions,estateAction,homes,homeBay,inHomeBay} from './homes.js';
import {unlockXP, tuned, garageAction, equipment, recordWear} from './garage.js';
import {locationOnPath} from '../exam-layout.js';
import { generateDatExploration, newDatRun } from '../dat.js';
import { SPORTS_CARS, DAT_EXPLORATION_VEHICLES, WORK_VEHICLES } from '../vehicles.js';
import { coldStart } from '../drive-controls.js';

export const prices={xforce:65000000,vf3:35000000,'truck-c1':100000000,minibus:80000000,tipper:135000000,coach:170000000,'bmw-330i':250000000,'strale-82':650000000,'corsa-6s':950000000,'falco-r':1450000000};
export const fleet = Object.keys(prices).map(id=>[...DAT_EXPLORATION_VEHICLES,...WORK_VEHICLES,...SPORTS_CARS].find(v=>v.id===id));
export const starter=bicycles[0].id;
export const careerBike=p=>p.vehicle===courierBike.id?courierBike:twoWheelers.find(b=>b.id===p.vehicle);
const usedSedan={...DAT_EXPLORATION_VEHICLES.find(v=>v.id==='manual'),label:'Sedan cũ · Số sàn'};
const starterFleet=[...twoWheelers,usedSedan,...['vf3','xforce','minibus','truck-c1','tipper','coach','bmw-330i','strale-82','corsa-6s','falco-r'].map(id=>fleet.find(v=>v.id===id))];
const bikePrices={'dat-road-bike':300000,'dat-ebike':1000000,'dat-underbone':3000000,'dat-scooter':6000000};
const bikeXP={'dat-road-bike':100,'dat-ebike':200,'dat-underbone':400,'dat-scooter':700};
const legacyMarket={prices:{...prices,...bikePrices,xforce:0},fleet:[...fleet,bicycles[1],...poweredBikes],unlockXP:{...unlockXP,...bikeXP},homes,base:'xforce'};
const starterMarket={
  fleet:starterFleet,
  prices:{[starter]:0,...bikePrices,manual:20000000,...prices},
  unlockXP:{[starter]:0,...bikeXP,manual:1100,vf3:1400,xforce:1900,minibus:2100,'truck-c1':2400,tipper:2700,coach:3000,'bmw-330i':3400,'strale-82':4200,'corsa-6s':5000,'falco-r':6000},
  homes:{...Object.fromEntries(['creek','grove'].map(k=>[k,{...homes[k],land:homes[k].land*100,price:homes[k].price*100}])),tile:{...homes.tile,price:5000000},garden:{...homes.garden,price:45000000}},
  base:starter,
};
// The unsellable starter identifies the economy, even after buying a car.
for(const shop of [starterMarket,legacyMarket])extendMarket(shop,[courierBike,...SPECIAL_VEHICLES]);
export const market=p=>p.owned.includes(starter)?starterMarket:legacyMarket;
export const jobs = {
  ...municipal,...airportJobs,...construction,...crops,
  shuttle:{title:'Đưa đón công nhân',vehicle:'minibus',reward:245000,xp:95,level:150,item:'Ca làm tại nhà máy',offset:1,passenger:true},
  transfer:{title:'Trung chuyển khách cảng',vehicle:'minibus',reward:275000,xp:105,level:150,item:'Hành khách xuống tàu',offset:2,passenger:true},
  sand:{title:'Chở cát san lấp',vehicle:'tipper',reward:345000,xp:125,level:250,item:'Cát xây dựng',offset:3},
  gravel:{title:'Chở đá cấp phối',vehicle:'tipper',reward:370000,xp:135,level:250,item:'Đá làm đường',offset:4},
  intercity:{title:'Chở khách liên tỉnh',vehicle:'coach',reward:390000,xp:145,level:300,item:'Khách tuyến đường dài',offset:5,passenger:true},
  charter:{title:'Chở đoàn tham quan',vehicle:'coach',reward:415000,xp:150,level:300,item:'Đoàn khách đặt xe',offset:6,passenger:true},
  paper:{title:'Giao báo',reward:35000,xp:40,level:0,item:'Báo sáng',cycle:true},
  bread:{title:'Giao bánh mì',reward:40000,xp:45,level:0,item:'Giỏ bánh mì',cycle:true},
  parcel:{title:'Giao bưu kiện',reward:90000,xp:50,level:0},
  food:{title:'Giao đồ ăn',reward:110000,xp:55,level:0,item:'Túi cơm nóng',offset:1,buffer:55},
  taxi:{title:'Taxi',reward:170000,xp:80,level:50,item:'Một hành khách',offset:2,passenger:true},
  express:{title:'Giao nhanh',reward:145000,xp:65,level:100,item:'Hồ sơ hỏa tốc',offset:3,buffer:35},
  ambulance:{title:'Cứu thương',reward:285000,xp:110,level:200,item:'Bệnh nhân',offset:2,passenger:true,
    steps:['Đón bệnh nhân','Bàn giao bệnh nhân'],thanks:'Cảm ơn bạn đã đưa mình đến nơi an toàn!'},
  fire:{title:'Cứu hỏa',reward:360000,xp:135,level:300,item:'Thiết bị cứu hỏa',offset:5,truck:true,
    steps:['Nhận thiết bị','Dập lửa'],thanks:'Đám cháy đã được dập tắt!'},
  mechanic:{title:'Sửa xe lưu động',reward:240000,xp:95,level:150,item:'Bộ dụng cụ thay lốp',offset:3,
    steps:['Lấy dụng cụ','Thay lốp'],thanks:'Lốp mới đã sẵn sàng, cảm ơn bạn!'},
  assist:{title:'Cứu hộ tại chỗ',reward:195000,xp:90,level:150,item:'Bộ kích bình',offset:4},
  tea:{title:'Giao trà sữa',reward:125000,xp:60,level:100,item:'Khay trà sữa',handoff:true,offset:6},
  school:{title:'Đưa đón học sinh',reward:185000,xp:85,level:100,item:'Học sinh',passenger:true,offset:1},
  tour:{title:'Chở khách du lịch',reward:235000,xp:100,level:200,item:'Du khách',passenger:true,offset:4},
  farm:{title:'Chở nông sản',reward:155000,xp:75,level:100,item:'Sọt rau củ',handoff:true,offset:3},
  container:{title:'Container kho – cảng',reward:440000,xp:145,level:350,item:'Container niêm phong',truck:true},
  material:{title:'Chở vật liệu',reward:310000,xp:120,level:200,item:'Kiện vật liệu',truck:true,handoff:true,offset:2},
  waste:{title:'Giao rác phân loại',reward:275000,xp:105,level:150,item:'Bao rác phân loại',truck:true,handoff:true,offset:5},
  bus:{title:'Lái xe buýt',reward:295000,xp:115,level:250,item:'Khách đi tuyến',truck:true,passenger:true,offset:6},
  vip:{title:'Khách VIP',reward:260000,xp:110,level:300,item:'Khách dự hội nghị',offset:5,passenger:true},
};
// Stable indices shared with vdo_career. Distances are rounded GPS routes on vdo3.
export const rideFare=10000;
export const stations=[
  ['0:0','Trạm xăng'], ['0:1','Showroom'], ['1:1','Kho công nghiệp'], ['3:1','Bến cảng'],
  ['access/1/-2','Gara nhánh Bắc'], ['access/1/4','Trạm xăng nhánh Nam'],
  ['sight:6/-2/x','Quán mái ngói Đông Bắc'], ['sight:1/4/x','Quán mái ngói Tây Nam'],
];
const distances=[
  [0,243,779,2130,1131,1326,2374,1622],
  [243,0,536,1887,892,1082,2131,1635],
  [779,536,0,1351,483,784,1595,2011],
  [2130,1887,1351,0,1513,1722,908,2967],
  [1131,892,483,1513,0,1140,1346,2367],
  [1326,1082,784,1722,1140,0,2078,1258],
  [2374,2131,1595,908,1346,2078,0,3324],
  [1622,1635,2011,2967,2367,1258,3324,0]
];
const firstDrop={ambulance:3,fire:5,mechanic:4,shuttle:2,transfer:3,sand:4,gravel:5,intercity:6,charter:7,tea:2,school:1,tour:7,farm:5,material:3,waste:2,bus:6,parcel:1, food:4, taxi:2, express:5, assist:6, vip:7};
const names=['Mai Anh','Quang Minh','Thu Hà','Bảo Nam','Linh Chi','Đức Anh'];
const items=['Hộp bánh','Sách','Hoa khô','Đồ thủ công'];
// Prefer short return links on the old bike. Express batches include the branches.
const localDrops={paper:[1,0,1,2,2,2,3,5],bread:[1,2,1,2,2,2,3,5]};
const batchDrops={paper:[2,5,4,2,1,2,3,5],bread:[4,2,5,6,2,1,3,5]};
export function rushFare(now=Date.now()){
  const h=new Date(now+7*3600000).getUTCHours();
  return h>=6&&h<9||h>=16&&h<19?20000:0;
}
export function taxiDemand(end,now=Date.now()){
  const h=new Date(now+7*3600000).getUTCHours();
  if(h>=6&&h<18)return [2,3].includes(end)?35000:0;
  return [6,7].includes(end)?45000:0;
}
export const qualityBonus={container:85000,vip:75000,bus:45000,assist:55000,mechanic:55000};
export function mealXP(profile,xp,now=Date.now()){
  return profile.driver_life?.meal>now?Math.round(xp*.05):0;
}
function nextStop(profile,kind,start){
  // Fixed coach circuit, including connections from every possible starting stop.
  if(kind==='intercity')return [6,2,3,7,1,0,4,5][start];
  const job=jobs[kind];
  if(job.cycle){
    const routes=profile.vehicle==='dat-road-bike'?batchDrops:localDrops;
    return routes[kind][start];
  }
  if(profile.station==null)return firstDrop[kind];
  return (start+1+(profile.xp+start+(job.offset??0))%7)%8;
}
// Rotate through the seven valid destinations, skipping the pickup station.
export function taxiRequest(profile,index=0){
  const {start,end}=offer(profile,'taxi');
  const drop=(start+1+((end-start+8)%8-1+index)%7)%8;
  return offer({...profile,active:{start,end:drop}},'taxi');
}
export function offer(profile,kind){
  const active=profile.active, job=jobs[kind];
  const start=active?.start??job.start??(kind==='container'?(profile.station===3?3:2):profile.station??(kind==='taxi'?1:0));
  const end=active?.end??job.end??(municipal[kind]?start+1:undefined)??(kind==='container'?5-start:active?start+1:nextStop(profile,kind,start));
  const [pickup,from]=stations[start], [drop,to]=stations[end];
  const metres=job.metres??distances[start][end];
  const seed=profile.xp+start*7+end;
  const sport=profile.vehicle==='dat-road-bike';
  const motor=careerBike(profile)?.motor;
  const scale=market(profile)===starterMarket?9:1;
  const handoffPay=job.handoff&&!motor?20000*scale:0;
  const distancePay=motor||job.cycle?0:(job.vehicle?metres*25:Math.max(0,metres-500)*20)*scale;
  const price=job.crop?(active?.kind===kind?active.price:null)??purchasePrice(profile.supply??0,kind):job.reward;
  const reward=motor ? (job.passenger?490000:320000)+metres*(motor==='electric'?240:320) : job.cycle ? job.reward+(sport?255000:0)+Math.max(0,metres-243)*(sport?350:65) :
    price*scale+distancePay+handoffPay;
  // The contracted fare is settled once at drop-off. Distance is paid separately.
  let tickets;
  if(kind==='bus'){
    tickets={seats:10,fare:(reward-distancePay)/10,groups:[4,3,3]};
  }
  if(kind==='intercity'){
    const seats=metres>=1800?10:metres>=900?13:15;
    const group=Math.floor(seats/3);
    tickets={seats,fare:(reward-distancePay)/seats,groups:[group,group,seats-2*group]};
  }
  const now=Date.now();
  const locked=active?.kind==='taxi';
  const demand=kind!=='taxi'?0:locked?active.demand??0:taxiDemand(end,now);
  const surcharge=demand+(kind!=='taxi'?0:locked?active.rush??0:rushFare(now));
  const npc=kind==='taxi'?contact(profile,active?.npc??end):null;
  return {...job,npc,purchase:price*scale,demand,surcharge,quoted:reward+surcharge,tickets,handoffPay,distancePay,title:motor&&kind==='taxi'?'Xe ôm':sport?job.title+' theo lô':job.title,reward,start,end,pickup,from,drop,to,metres,
    customer:npc?.name??names[seed%names.length],seconds:Math.floor((job.buffer??90)+metres/5),item:sport?(kind==='paper'?'Bó 30 tờ báo':'Thùng 15 ổ bánh mì'):job.item??items[(kind==='parcel'?start*7+end:seed)%items.length]};
}
export const levelReward=50000;
export function levelInfo(xp){
  const level=Math.floor(xp/100)+1;
  return {level,percent:xp%100,left:100-xp%100,
    title:level>=10?'Bậc thầy đường phố':level>=5?'Tài xế kỳ cựu':level>=2?'Tay lái vững':'Tân binh'};
}
export const money = n=>n.toLocaleString('vi-VN')+' ₫';
export const guestKey='vdo:career:guest:1';
export const initialProfile=()=>({balance:20000,xp:0,owned:[starter],paints:{},vehicle:starter,homes:['room'],home:'room',active:null,history:[],revision:0});
export function compatibleJob(profile,kind){
  const spec=specialistFor(profile.vehicle);
  if(spec)return spec.jobs.includes(kind);
  if(kind==='tipper'&&profile.vehicle==='tipper')return true;
  if(jobs[kind].airport)return jobs[kind].vehicles.includes(profile.vehicle);
  if(jobs[kind].vehicle || WORK_VEHICLES.some(v=>v.id===profile.vehicle))return jobs[kind].vehicle===profile.vehicle;
  const bike=careerBike(profile);
  if(kind==='ambulance'&&profile.vehicle==='truck-c1')return false;
  if(jobs[kind].truck)return profile.vehicle==='truck-c1';
  if(bike?.motor)return ['parcel','food','tea'].includes(kind)||(kind==='taxi'&&bike.motor==='petrol');
  return !!jobs[kind].cycle===!!bike;
}
export function canDrive(profile,kind) {
  return (kind!=='vip'||reputation(profile)>=80) && Object.hasOwn(jobs,kind) && compatibleJob(profile,kind) && profile.xp>=jobs[kind].level &&
    (kind==='bus' || !jobs[kind].passenger || profile.vehicle!=='truck-c1');
}
// Match the server order by distance from the shared pickup, then station index.
export const pairs=['bread,paper','food,parcel','tea,food','farm,material','food,parcel,express'];
export function pairedOffers(p,key){
  if(p.active || !pairs.includes(key))return [];
  const kinds=key.split(',');
  if(!kinds.every(k=>canDrive(p,k)))return [];
  let start=p.station??0;
  const row=distances[start];
  const stops=row.map((_,i)=>i).filter(i=>i!==start).sort((a,b)=>row[a]-row[b]||a-b);
  return kinds.map((kind,i)=>{
    const end=stops[i];
    const trip=offer({...p,active:{start,end}},kind);
    start=end;
    return {...trip,kind};
  });
}
// Road normal points toward the shop. The car's right side must face it.
// Keep the original stop for the NPC and Supabase station coordinates.
export function handoffBay(stop){
  const {x,z,angle,width,side}=stop;
  const offset=side*(width-2.1);
  return {...stop,x:x-Math.sin(angle)*offset,z:z+Math.cos(angle)*offset,
    yaw:-angle-side*Math.PI/2,stop};
}
export function parkingHint(car,bay){
  if(!bay?.stop)return 'Tìm ô đỗ bên phải';
  const dx=car.x-bay.x,dz=car.z-bay.z;
  const lateral=dx*Math.cos(bay.yaw)-dz*Math.sin(bay.yaw);
  const distance=Math.hypot(dx,dz);
  if(distance<=25&&Math.cos(car.yaw-bay.yaw)<-.5)return 'Ngược chiều ô đỗ · Tìm chỗ quay đầu';
  if(!(distance<=3))return 'Đỗ sát lề phải trong ô vàng';
  if(!(Math.cos(car.yaw-bay.yaw)>=Math.cos(Math.PI/7)))return 'Chỉnh đầu xe theo mũi tên trên đường';
  if(Math.abs(lateral)>.95)return lateral>0?'Dịch xe sang trái':'Dịch xe sang phải';
  if(!(Math.abs(car.speed)<=.05))return 'Dừng hẳn trong ô đỗ';
  return '';
}
export function recipient(target){
  const {x,z,width,side,angle}=target.stop??target;
  return {x:x-Math.sin(angle)*(width+.55)*side,z:z+Math.cos(angle)*(width+.55)*side};
}
// The recipient walks the gap before taking the parcel. The vehicle and
// player coordinates used to validate the job never move during the animation.
export const handoffDuration=1300;
export function handoffPose(person,customer,now){
  const distance=Math.hypot(customer.x-person.x,customer.z-person.z);
  const t=Math.min(1,Math.max(0,(now-person.givingAt)/handoffDuration));
  const advance=Math.max(0,distance-.95)*Math.min(1,t/.72);
  const reach=Math.min(1,Math.max(0,(t-.72)/.28));
  return {advance,ratio:advance/Math.max(distance,.001),reach:reach*reach*(3-2*reach)};
}
// Camera-relative bearing, using the same yaw as walk() and worldPoint().
export function handoffGuide(foot,point){
  const dx=point.x-foot.x,dz=point.z-foot.z;
  const angle=Math.atan2(dx,-dz)+foot.yaw;
  const index=(Math.round(angle*4/Math.PI)%8+8)%8;
  const lateral=dx*Math.cos(foot.yaw)-dz*Math.sin(foot.yaw);
  const side=Math.abs(lateral)<1 ? (Math.cos(angle)>0?'phía trước':'phía sau')
    : lateral<0?'bên trái xe':'bên phải xe';
  return {metres:Math.hypot(dx,dz),side,arrow:['↑','↗','→','↘','↓','↙','←','↖'][index]};
}
export function handoffHint(car,target){
  const reason=parkingHint(car,target);
  if(reason)return car.onFoot?'Quay lại xe · '+reason:reason;
  if(!car.onFoot)return 'Xuống xe lấy hàng (Enter)';
  if(car.onFoot.bike)return 'Xuống xe hai bánh để giao hàng';
  return 'Bê hàng đến cách người nhận ≤ 3 m';
}
export function readyForJob(car,target,walk){
  if(!walk)return canStop(car,target);
  const point=recipient(target);
  return !!car.onFoot && !car.onFoot.bike && !car.careerCycle && !parkingHint(car,target) &&
    Math.hypot(car.onFoot.x-point.x,car.onFoot.z-point.z)<=3;
}
// Saves written by older builds may lack counters or name content that has since
// been removed. Repair those on read. Never guess a wallet or a vehicle list.
export function readGuest(storage) {
  const raw=storage.getItem(guestKey);
  let data;
  try{data=JSON.parse(raw)}catch{throw damagedSave()}
  if(data==null)return initialProfile();
  if(!Number.isFinite(data.balance)||!Array.isArray(data.owned))throw damagedSave();
  if(!Number.isSafeInteger(data.revision))data.revision=0;
  if(!Number.isFinite(data.xp))data.xp=0;
  if(!Array.isArray(data.history))data.history=[];
  data.paints??={};
  // The first saves predate housing. No list means no home, not a free room.
  if(!Array.isArray(data.homes))data.homes=[];
  if(data.active&&!Object.hasOwn(jobs,data.active.kind))data.active=null;
  if(data.vehicle||data.owned.length){
    const known=id=>!!careerBike({vehicle:id})||market(data).fleet.some(v=>v.id===id);
    if(!known(data.vehicle)){
      data.vehicle=data.owned.find(known);
      if(!data.vehicle){
        data.owned=[...data.owned,starter];
        data.vehicle=starter;
      }
      // The contract was priced and loaded for the vehicle that no longer exists.
      data.active=null;
    }
  }
  return data;
}
function damagedSave(){
  return Object.assign(Error('Damaged guest save'),{code:'GUEST_SAVE'});
}
// Only on the player's request. If the copy cannot be stored, the save stays as is.
export function resetGuest(storage,now=Date.now()){
  const raw=storage.getItem(guestKey);
  if(raw!=null)storage.setItem(guestKey+':backup:'+now,raw);
  const fresh=initialProfile();
  storage.setItem(guestKey,JSON.stringify(fresh));
  return fresh;
}
export const milestones=[
  {key:'daily',title:'Hôm nay',target:3,reward:60000},
  {key:'daily6',counter:'daily',title:'Tăng ca hôm nay',target:6,reward:120000},
  {key:'weekly',title:'Tuần này',target:12,reward:250000},
  {key:'weekly24',counter:'weekly',title:'Bền bỉ trong tuần',target:24,reward:500000},
  {key:'season',title:'Mùa tháng',target:40,reward:1000000},
];
export function challenges(profile,now=Date.now()){
  const local=new Date(now+7*3600000);
  const day=local.toISOString().slice(0,10);
  local.setUTCDate(local.getUTCDate()-(local.getUTCDay()+6)%7);
  const week=local.toISOString().slice(0,10);
  const c=profile.challenges;
  const month=day.slice(0,7);
  return {day,week,month,season:c?.month===month?(c.season??0):0,daily:c?.day===day?c.daily:0,weekly:c?.week===week?c.weekly:0};
}
export function guestAction(profile,action,key,id,car,goal) {
  const next=invoice(profile,transition(profile,action,key,id,car,goal),action,key);
  const amount=next.balance-profile.balance;
  if(!amount)return next;
  const entry={action,kind:key??profile.active?.kind,amount,revision:next.revision};
  return {...next,transactions:[entry,...(profile.transactions??[])].slice(0,20)};
}
function transition(profile,action,key,id,car,goal) {
  if((profile.driver_life?.railStaff&&action!=='rail_staff'||profile.driver_life?.metroRide&&action!=='rail_metro')&&action!=='report')throw Error('Finish rail journey first');
  if((profile.driver_life?.railRide||profile.driver_life?.railDuty)&&!railCommands.includes(action)&&action!=='report')throw Error('Finish rail journey first');
  if(action==='carrier')return carrierAction(profile,key);
  if(profile.driver_life?.carrierDuty&&action!=='report')throw Error('Finish carrier duty first');
  if(action==='air_trip')return passengerAction(profile,key,id,car);
  if(profile.driver_life?.airTrip&&action!=='report')throw Error('Finish flight first');
  if(action==='air_ops')return airOpsAction(profile,key,id);
  if(profile.driver_life?.airOps&&action!=='report'&&!(action==='pilot'&&profile.driver_life.pilot?.cargo))throw Error('Finish airport duty first');
  if(action==='pilot')return pilotAction(profile,key,car?.pilotPlane);
  if(profile.driver_life?.pilot&&action!=='report')throw Error('Finish pilot duty first');
  if(action==='sea_freight')return freightAction(profile,key,id);
  if(profile.driver_life?.seaFreight&&action!=='report')throw Error('Finish freight first');
  if(action==='bay_trip')return bayAction(profile,key);
  if(profile.driver_life?.bayTrip&&action!=='report')throw Error('Finish bay passage first');
  if(action==='captain')return captainAction(profile,key,car);
  if(profile.driver_life?.captain&&action!=='report')throw Error('Finish captain voyage first');
  if(action==='deck')return deckAction(profile,key,car);
  if(profile.driver_life?.deck&&action!=='report')throw Error('Finish deck duty first');
  if(action==='river')return riverAction(profile,key,car);
  if(profile.driver_life?.river&&action!=='report')throw Error('Finish river journey first');
  if(action==='skipper')return skipperAction(profile,key,car);
  if(profile.driver_life?.skipper&&action!=='report')throw Error('Finish skipper duty first');
  if(action==='skiff')return skiffAction(profile,key,id,car);
  if(action==='mall_ops')return mallOperation(profile,key,car);
  if(action==='mall')return retailAction(profile,key,car);
  if(action==='work_shift')return serviceAction(profile,key);
  if(profile.driver_life?.work?.shift&&['accept','regular','trip_book'].includes(action))throw Error('Finish service shift first');
  if(['taxi_pay','taxi_rate'].includes(action))return taxiTransaction(profile,action,key,id,car);
  if(action==='vntrip')return tourAction(profile,key,id);
  if(action==='bank')return bankAction(profile,key,id,bankNow(profile),car);
  if(action==='insure'&&profile.driver_life?.bank?.cover[0]?.asset===profile.vehicle)throw Error('Already covered');
  if(action==='factory')return factoryAction(profile,key,id);
  if(action==='village')return villageAction(profile,key,id,Date.now(),car?.climate?.season);
  if(action==='household')return householdAction(profile,key,id);
  if(action==='academy')return academyAction(profile,key,id);
  if(action==='hospital')return hospitalAction(profile,key,id);
  if(['rail_staff','rail_metro'].includes(action))return networkAction(profile,action,key,id,car);
  if(railCommands.includes(action))return railMission(profile,action,key,id,car);
  if(action.startsWith("rail_"))return railAction(profile,action,key,id);
  if(action.startsWith('trip_'))return tripAction(profile,action,key,id,car);
  if(action==='resort')return payResort(profile,key,car);
  if(action==='winter_ticket')return buyWinterTicket(profile,key,car?.onFoot);
  if(action==='gift')return buyGift(profile,key,car?.onFoot);
  if(action==='attendance')return claimAttendance(profile);
  if(action==='contract'){
    if(profile.active||profile.driver_life?.contract!=null||key!=='five')throw Error('Invalid contract');
    return {...profile,revision:profile.revision+1,driver_life:{...profile.driver_life,contract:0}};
  }
  car=careerPosition(car);
  const p={...profile, revision:profile.revision+1};
  const {prices,unlockXP,homes,base}=market(p);
  if(action==='coach_step')return coachStep(p,key,car,goal);
  if(action==='work_site')return finishSite(p,key,car);
  if(action==='parking_start'||action==='parking_pay')return parkingAction(p,action,key,car);
  if(action==='toll')return payToll(p,key,car);
  if(action==='ferry')return buyTicket(p,key,car);
  if(['report','fine','fuel','insure','roadfix','tow'].includes(action))return roadAction(p,action,key,car);
  if(['supply','consume'].includes(action))return changeSupply(p,action,key);
  if(businessActions.includes(action))return businessAction(p,action,key);
  const reservedVehicle=['select','sell'].includes(action)?key:
    ['driveout','yard'].includes(action)?key.split(':')[1]:null;
  if(reservedVehicle&&assigned(p,reservedVehicle))throw Error('Vehicle on shift');
  if(action==='property')return propertyAction(profile,key,id,homes);
  if(['plot','house','sellhome','build'].includes(action)){
    const record=p.estate?.properties?.[key.split(':')[0]];
    if(p.estate?.transfers?.[key]?.units.some(u=>u?.due>Date.now())||record?.job||record?.deal||record?.stay)throw Error('Property reserved');
  }
  if(homeActions.includes(action)){
    const result=estateAction(p,action,key,homes);
    if(action==='sellhome'&&result.estate.properties){
      result.estate.properties={...result.estate.properties};delete result.estate.properties[key];
    }
    return result;
  }
  const own=p.owned.includes(key);
  if(action==='enter' && !p.active && car && Math.abs(car.speed)<.1){
    const [home,value]=key.split(':');
    if(!p.homes?.includes(home)||! /^-?[0-9]{1,13}$/.test(value))throw Error('Invalid home');
    return {...recordWear(p,car),estate:{...p.estate,offset:Number(value)}};
  }
  if(action==='ride'){
    if(p.active||!car||car.onFoot||!(Math.abs(car.speed)<.1)||p.balance<rideFare||
      !stations.some(([code])=>code===key))throw Error('Ride unavailable');
    return {...recordWear(p,car),balance:p.balance-rideFare,station:stations.findIndex(([code])=>code===key)};
  }
  const cycle=careerBike(p);
  if(cycle && ['service','paint','rim','stripe','upgrade','rescue'].includes(action)){
    const refuel=action==='service'&&key==='energy';
    if(!cycle.motor || !(refuel||action==='rescue'))throw Error('Car required');
  }
  if(!p.active && car && Object.hasOwn(homes,key)){
    const h=homes[key];
    if(action==='plot'&&h.land&&!p.estate?.plots?.[key]&&!p.homes?.includes(key)&&p.balance>=h.land&&
       Math.abs(car.speed)<.1&&Math.hypot(car.x-h.x,car.z-h.z)<=17)
      return {...p,balance:p.balance-h.land,estate:{...p.estate,plots:{...p.estate?.plots,[key]:'land'}}};
    if(action==='house' && !h.land && !p.homes?.includes(key) && p.balance>=h.price &&
       Math.abs(car.speed)<.1 && Math.hypot(car.x-h.x,car.z-h.z)<=17)
      return {...p,balance:p.balance-h.price,homes:[...(p.homes??[]),key]};
    if(action==='homepark' && !p.estate?.leases?.[key] && p.homes?.includes(key) && inHomeBay(car,key))
      return {...recordWear(p,car),home:key};
  }
  if(action==='service'&&key==='energy'&&car){
    if(Math.abs(car.speed)>.1)throw Error('Stop before refuelling');
    return garageAction(recordWear(p,car),action,key);
  }
  if(action==='service' && key==='repair' && car){
    if(Math.abs(car.speed)>.1)throw Error('Stop before repair');
    if(p.active?.status==='picked_up'){
      p.active={...p.active,damaged:p.active.damaged||car.damage>p.active.damage,damage:0};
    }
    return garageAction(recordWear(p,car),action,key);
  }
  if(['upgrade','stripe','rim','service','rescue'].includes(action))return garageAction(p,action,key);
  if(action==='park' && key===(p.active?.id??'roam') && car)return recordWear(p,car);
  if(!p.active && action==='paint' && /^#[0-9a-f]{6}$/.test(key)) {
    return {...p,paints:{...p.paints,[p.vehicle]:key}};
  }
  if (!p.active && Object.hasOwn(prices,key)) {
    if (['buy','order'].includes(action) && !own && p.xp>=unlockXP[key] && p.balance>=prices[key]) {
      return {...p,balance:p.balance-prices[key],owned:[...p.owned,key],vehicle:action==='order'?p.vehicle:key};
    }
    if (action==='select' && own) return {...p,vehicle:key};
    if (action==='sell' && own && key!==base) {
      const garage={...p.garage}, paints={...p.paints};
      if(p.estate?.yard){
        const yard={...p.estate.yard};
        delete yard[key];
        p.estate={...p.estate,yard};
      }
      delete garage[key];
      delete paints[key];
      return {...p,garage,paints,balance:p.balance+prices[key]*.6,
      owned:p.owned.filter(v=>v!==key),vehicle:p.vehicle===key?base:p.vehicle};
    }
  }
  if(action==='accept' && pairs.includes(key)){
    const [first,last,third]=pairedOffers(p,key);
    if(!first)throw Error('Invalid pair');
    return {...p,active:{kind:first.kind,id,status:'accepted',start:first.start,end:first.end,
      ...(third?{leg:1}:{}),next:{kind:last.kind,start:last.start,end:last.end,
        ...(third?{leg:2,next:{kind:third.kind,start:third.start,end:third.end,leg:3}}:{})}}};
  }
  const acceptedAt=Date.now();
  const direct=/^npc:([0-7]):(chat|quiet)(:deal)?$/.exec(key);
  if(action==='accept'&&direct){
    const npc=Number(direct[1]),reply=direct[2],deal=!!direct[3];
    const customer=contact(p,npc);
    if(p.active||!canDrive(p,'taxi')||!customer.rides||(deal&&customer.trust<3))throw Error('Invalid regular');
    const {start,end}=directRoute(p,npc);
    return {...p,active:{kind:'taxi',id,status:'accepted',start,end,npc,reply,deal,rush:rushFare(acceptedAt),demand:taxiDemand(end,acceptedAt)}};
  }
  const scheduled=/^taxi:([0-6]):(60|180)$/.exec(key);
  if(action==='accept'&&!p.active&&(scheduled||/^taxi:[1-6]$/.test(key))&&canDrive(p,'taxi')){
    const {start,end}=taxiRequest(p,Number(key.split(':')[1]));
    const appointment=scheduled?{pickupAt:acceptedAt+Number(scheduled[2])*1000}:{};
    return {...p,active:{kind:'taxi',id,status:'accepted',start,end,...appointment,rush:rushFare(acceptedAt),demand:taxiDemand(end,acceptedAt)}};
  }
  if (action==='accept' && !p.active && canDrive(p,key)) {
    const {start,end}=offer(p,key);
    const extra=jobs[key].sites?{completed:0,...(jobs[key].crop?{price:purchasePrice(p.supply??0,key)}:{}),...(key==='airpickup'?{flightAt:arrivalAt(acceptedAt)}:{})}:key==='taxi'?{rush:rushFare(acceptedAt),demand:taxiDemand(end,acceptedAt)}:{};
    if(key==='intercity'&&p.vehicle==='coach')extra.routeStep=0;
    return {...p,active:{kind:key,id,status:'accepted',start,end,...extra}};
  }
  if (p.active && p.active.id===id) {
    const job=jobs[p.active.kind];
    if(action==='deliver'&&workSite(p.active))throw Error('Incomplete municipal route');
    if (action==='cancel') return {...p,active:null};
    if(p.active.routeStep!=null){
      if(p.active.routeStep!==(action==='pickup'?5:8))throw Error('Incomplete route sheet');
      if(action==='pickup')p.active={...p.active,routeStep:6};
    }
    if(!goal || !readyForJob(car,goal,action==='deliver' && job.handoff && !cycle)) throw Error('Invalid stop');
    if(action==='pickup'&&p.active.pickupAt>Date.now())throw Error('Passenger not ready');
    if (action==='pickup' && p.active.status==='accepted') return {...recordWear(p,car),active:{...p.active,status:'picked_up',since:Date.now(),damage:car.damage??0}};
    if (action==='deliver' && p.active.status==='picked_up'){
      const trip=offer(p,p.active.kind);
      const precise=Math.hypot(car.x-goal.x,car.z-goal.z)<=3;
      const now=Date.now();
      const timely=now-p.active.since<=trip.seconds*1000;
      const safe=!p.active.damaged && (car.damage??0)<=p.active.damage;
      const stars=job.passenger?5-Number(!precise)-Number(!timely)-2*Number(!safe):null;
      const xp=p.xp+job.xp+mealXP(p,job.xp,now)+(precise?10:0)+(safe&&timely?5:0);
      const progress=challenges(p,now);
      const bonuses={};
      if(p.active.kind==='taxi'){
        if(p.active.demand)bonuses.demand=p.active.demand;
        if(stars===5)bonuses.tip=15000;
        if(p.active.rush)bonuses.rush=p.active.rush;
      }
      if(safe&&timely&&precise&&qualityBonus[p.active.kind])bonuses.quality=qualityBonus[p.active.kind];
      const driver_life={...p.driver_life};
      if(p.active.kind==='ambulance')driver_life.hospital={...driver_life.hospital,incoming:p.active.id};
      if(p.active.kind==='container'&&p.active.end===3)
        driver_life.freightQueue=[...(driver_life.freightQueue??[]),p.active.id];
      if(p.active.kind==='taxi'){
        const result=remember(p,stars);
        driver_life.regulars=result.regulars;
        if(result.paid)bonuses.regular=regularBonus;
      }
      if(driver_life.contract!=null&&++driver_life.contract===5){
        bonuses.contract=100000;
        delete driver_life.contract;
      }
      for(const counter of ['daily','weekly','season'])progress[counter]++;
      for(const {key,counter=key,target,reward} of milestones){
        if(progress[counter]===target)bonuses[key]=reward;
      }
      if(p.active.kind==='express'&&timely)bonuses.express=30000;
      const reward=trip.reward+(levelInfo(xp).level-levelInfo(p.xp).level)*levelReward+
        Object.values(bonuses).reduce((sum,n)=>sum+n,0);
      const active=p.active.next?{...p.active.next,id:newId(),status:'picked_up',since:now,damage:car.damage??0,second:true}:null;
      return {...recordWear(p,car),active,driver_life,...(job.crop?{supply:supplyAfter(p.supply??0,p.active.kind)}:{}),...(job.construction?{construction:Math.min(4,(p.construction??0)+1)}:{}),station:trip.end,balance:p.balance+reward,xp,challenges:progress,
        history:[{...p.active,status:'rewarded',reward,stars,bonuses,...(stars?{review:{precise,timely,safe}}:{})},...p.history].slice(0,20)};
    }
  }
  throw Error('Invalid career transition');
}

export function syncBikeLoad(car,active){
  const b=car?.onFoot?.bike;
  if(!b?.vehicle.motor)return;
  const kind=active?.status==='picked_up'?active.kind:null;
  b.load=kind==='taxi'?65:freightLoad(active)?.kg??0;
  b.passenger=kind==='taxi';
}
export function careerRun(profile,previous,arrival=false,street=null) {
  const route=street?.route??previous?.route??generateDatExploration('vdo3',['city','industry','plains','coast']);
  if(route.mill)Object.assign(route.mill,{batch:profile.driver_life?.factory?.batch,shelf:profile.driver_life?.factory?.shelf});
  if(route.village)route.village.state=profile.driver_life?.village;
  for(const site of route.places.filter(s=>s.plot)){
    const sold=profile.estate?.transfers?.[site.home];
    const occupied=sold?.units.some(u=>u?.due>Date.now());
    const style=occupied?sold.model:profile.estate?.plots?.[site.home];
    site.roof=(occupied?sold.plan:profile.estate?.properties?.[site.home]?.plan)?.roof;
    site.design=style==='land'?null:style;
    site.label=(site.design?'Nhà ':style?'Đất của bạn · ':'Đất trống · ')+homes[site.home].label;
    site.obstacles=site.design?site.walls:[];
  }
  prepareHomes(route,profile);
  prepareGarage(route,profile,market(profile).fleet);
  const contract=profile.active ? offer(profile,profile.active.kind) : null;
  const find=key=>{
    const place=route.places.find(p=>p.id==='vdo3:'+key);
    return {...place.stop,side:place.direction,width:place.width};
  };
  const delivery=arrival==='showroom';
  const pickup=contract ? find(contract.pickup) : delivery ? find('0:1') : arrival ? find(stations[profile.station][0]) : null;
  const destination=contract?find(contract.drop):null;
  const drop=contract?.handoff&&!careerBike(profile)?handoffBay(destination):destination;
  const pickupBay=contract?.passenger&&profile.active.kind!=='ambulance'?handoffBay(pickup):null;
  function prepare(run){
    if(profile.active?.kind==='container')setupSemi(run.car,pickup,drop,profile.active.status==='picked_up');
    else delete run.car.semi;
    return run;
  }
  if(previous)return prepare(Object.assign(previous,{pickup,drop,pickupBay}));
  const cycle=careerBike(profile);
  const pedestrian=!profile.vehicle&&!profile.owned.length;
  const model=cycle||pedestrian?fleet[0]:market(profile).fleet.find(v=>v.id===profile.vehicle);
  const vehicle=tuned(model,profile);
  if(model.id==='tipper'&&profile.active?.status==='picked_up')vehicle.carrying=profile.active.kind;
  const bus=DAT_CARS.find(v=>v.id==='dat-bus');
  const run=newDatRun(route,profile.active?.kind==='bus'&&!vehicle.special?
    {...vehicle,...bus,id:model.id,serviceBus:true}:vehicle);
  const {energy,damage}=equipment(profile);
  run.car.datStartedAt+=profile.estate?.offset??0;
  const stops=route.places.filter(site=>site.kind==='energy');
  stops.forEach((site,index)=>site.pump=index);
  Object.assign(run.car,{energy,damage,stations:stops.map(site=>site.stop),reports:[],freight:freightLoad(profile.active,vehicle),ticketCount:profile.road?.due?.length??0});
  if (pickup && (arrival || cycle || profile.active.status==='picked_up'||profile.station!=null)) {
    // Branch stations use their own tangent and chainage, not the main road's.
    const offset=delivery?pickup.side*(pickup.width-2.3):Math.min(2,pickup.width/2);
    Object.assign(run.car,{x:pickup.x-Math.sin(pickup.angle)*offset,
      z:pickup.z+Math.cos(pickup.angle)*offset,yaw:-pickup.angle-Math.PI/2});
    if(delivery&&pickup.side<0)run.car.yaw+=Math.PI;
    if(cycle && drop && (drop.x-pickup.x)*Math.cos(pickup.angle)+(drop.z-pickup.z)*Math.sin(pickup.angle)<0)run.car.yaw+=Math.PI;
    if(pickupBay&&profile.active.status==='accepted'){
      const {x,z,yaw}=pickupBay;
      Object.assign(run.car,{x,z,yaw});
    }
    run.progress=locationOnPath(route.main,run.car).at;
    run.car.datTraffic=run.car.datTraffic.filter(bot=>Math.abs(bot.at-run.progress)>16);
  }
  if(profile.active?.routeStep>=7){
    const mid=reliefStops[profile.active.start];
    const anchor=profile.active.routeStep===8?drop:mid;
    Object.assign(run.car,{x:anchor.x,z:anchor.z,yaw:-(anchor.angle??0)-Math.PI/2});
    run.progress=locationOnPath(route.main,run.car).at;
    run.car.datTraffic=run.car.datTraffic.filter(bot=>Math.hypot(bot.x-anchor.x,bot.z-anchor.z)>18);
  }
  // The rental is a room at the tiled house, not ownership of the lot.
  const lot=profile.home==='room'?'tile':profile.home;
  if(!contract && !arrival && profile.homes?.includes(profile.home) && Object.hasOwn(homes,lot)){
    const bay=homeBay(lot,model);
    const mid=(model.body.front+model.body.rear)/2;
    Object.assign(run.car,bay,{z:bay.z-mid*Math.cos(bay.yaw)});
    run.progress=locationOnPath(route.main,run.car).at;
  }
  prepare(run);
  if(run.car.semi&&!run.car.semi.attached&&profile.station!=null){
    const origin=run.car.semi.origin;
    Object.assign(run.car,worldPoint(origin,0,-3),{yaw:origin.yaw});
  }
  coldStart(run.car);
  if(delivery){
    run.homeDestination=route.places.find(site=>site.home===lot)?.stop;
    run.car.datTraffic=run.car.datTraffic.filter(bot=>Math.hypot(bot.x-run.car.x,bot.z-run.car.z)>22);
    if(!cycle){
      if(!street)toggleOnFoot(run,0);
      delete run.car.doorStep;
      run.car.freshKeys=true;
      if(!street)run.car.notice='Đã nhận chìa khóa · Lên xe để lái về nhà';
    }
  }
  if(cycle){
    run.car.careerCycle=true;
    const {x,z,yaw}=run.car;
    if(!startBike(run,cycle,0,{x,z,yaw,stamina:100,travel:0,pushing:delivery}))throw Error('No bicycle spawn');
    syncBikeLoad(run.car,profile.active);
  }
  if(pedestrian){
    run.car.careerCycle=true;
    run.car.pedestrian=true;
    placePedestrian(run);
  }
  if(!arrival&&!street){
    restorePassenger(run,profile);
    if(profile.driver_life?.parking&&profile.driver_life.arrival===0&&metroStops[profile.driver_life.metroStop])placePedestrian(run,metroStops[profile.driver_life.metroStop]);
    if(profile.driver_life?.deck)syncDeck(run.car,profile.driver_life.deck);
    if(profile.driver_life?.river)syncRiver(run.car,profile.driver_life.river);
    resumeSkiff(run.car,profile.driver_life?.skiff);
    if(profile.driver_life?.skipper)syncSkipper(run.car,profile.driver_life.skipper);
  }
  return {...run,id:arrival?'ride-'+profile.revision:run.id,pickup:arrival?null:pickup,drop,pickupBay};
}
export function careerPosition(car){
  if(car?.pedestrian)return {...car.onFoot,speed:0};
  if(!car?.careerCycle)return car;
  const p=car.parkedCycle??car.onFoot;
  return {x:p.x,z:p.z,yaw:p.yaw,speed:p.bike.speed,stations:car.stations,pushing:!!p.bike.side,vehicle:p.bike.vehicle,damage:0,energy:car.energy};
}
export function canStop(car,goal) {
  car=careerPosition(car);
  return !car.onFoot && !car.pushing && Math.abs(car.speed)<.1 && Math.hypot(car.x-goal.x,car.z-goal.z)<=10;
}

import {pathway} from './enterprise.js';
import {fillAmount,tankSize} from './fuel.js';
import {isCareerBike,isElectric} from './special-career.js';
import {branches,branchFor,companyAction,fleetDay,fleetLimit,hoursUsed} from './carrier.js';
// Amounts in the legacy economy, scaled together for bicycle-start profiles.
export const companies={
  transport:{name:'Công ty vận tải',service:'Điều hành đội xe',cost:5000000,xp:1000},
  flowers:{name:'Tiệm hoa',service:'Cắm hoa theo đơn',cost:180000,xp:120,gross:39000,expenses:25000},
  tea:{name:'Nhà trà',service:'Pha chế trà',cost:550000,xp:300,gross:97000,expenses:59000},
  cafe:{name:'Quán ăn',service:'Suất ăn',cost:300000,xp:200,gross:52000,expenses:32000},
  shop:{name:'Cửa hàng',service:'Hàng tiêu dùng',cost:800000,xp:400,gross:145000,expenses:95000},
  garage:{name:'Gara sửa xe',service:'Bảo dưỡng',cost:2500000,xp:700,gross:310000,expenses:160000},
  fuel:{name:'Trạm xăng',service:'Nhiên liệu',cost:6000000,xp:1100,gross:1150000,expenses:810000},
  delivery:{name:'Công ty giao hàng',service:'Chuyển phát',cost:4000000,xp:900,gross:470000,expenses:250000}
};
export const drivers={
  an:{name:'Minh An',specialty:'bike'},
  vy:{name:'Thảo Vy',specialty:'car'},
  lan:{name:'Thu Lan',specialty:'car',carrierOnly:true},
  son:{name:'Hoàng Sơn',specialty:'truck'}
};
export const staff={
  mai:{name:'Ngọc Mai',role:'Bán hàng',specialty:['shop','flowers']},
  linh:{name:'Khánh Linh',role:'Pha chế',specialty:['cafe','tea']},
  bao:{name:'Quốc Bảo',role:'Kỹ thuật',specialty:['garage','fuel']}
};
export const shiftMs=4*3600000;
export const businessActions=['brand','branch','rent_out','rent_return','fleetcare','invest','dispatch','settle','recruit','haul','payout'];
export const assigned=(p,vehicle)=>Object.values(p.business??{}).some(b=>b.shift?.vehicle===vehicle);
export const hired=(p,driver)=>Object.values(p.business??{}).some(b=>b.shift?.driver===driver);
export const vehicleClass=id=>(['truck-c1','tipper','coach'].includes(id)||(id.startsWith('pro-')&&!['pro-taxi','pro-courier','pro-limo','pro-van','pro-ambulance'].includes(id)))?'truck':isCareerBike(id)?'bike':'car';
export const classNames={bike:'Xe hai bánh',car:'Ô tô con',truck:'Xe tải và xe khách'};
export const scale=p=>p.owned.includes('dat-city-bike')?10:1;
export const capital=(p,key)=>companies[key].cost*scale(p);
export const canFound=(p,kind)=>p.xp>=companies[kind].xp||pathway(p,kind).qualified;
export function canAssign(p,id){
  const kit=p.garage?.[id];
  return p.owned.includes(id)&&id!==p.vehicle&&id!==(p.owned.includes('dat-city-bike')?'dat-city-bike':'xforce')
    &&!assigned(p,id)&&(kit?.energy??100)>0&&(kit?.damage??0)<100;
}
export function forecast(p,key,driver,vehicle){
  const company=companies[key],mult=scale(p);
  const type=vehicle&&vehicleClass(vehicle);
  const extra=type?{bike:22000,car:42000,truck:70000}[type]:0;
  const employee=Object.hasOwn(staff,driver)?staff[driver]:null;
  const wage=employee?12000:driver?9000:0;
  const travel=type?{bike:3000,car:11000,truck:24000}[type]:0;
  const bonus=employee?(employee.specialty.includes(key)?34000:19000):
    driver&&drivers[driver].specialty===type?5000:0;
  const gross=(company.gross+extra+bonus)*mult;
  const expenses=company.expenses*mult;
  return {gross,expenses,wage:wage*mult,travel:travel*mult,net:gross-expenses-(wage+travel)*mult};
}
export function fleetCareCost(p,id){
  const kit=p.garage?.[id];
  if(!p.business?.transport||p.active||id===p.vehicle||!p.owned.includes(id)||assigned(p,id)||!kit)return 0;
  const rate=p.owned.includes('dat-city-bike')&&!isCareerBike(id)?9:1;
  const energy=kit.energy??100;
  const refill=tankSize(id)?fillAmount(id,energy).cost:rate*Math.ceil(100-energy)*(isElectric(id)?120:200);
  return rate*Math.ceil(kit.damage??0)*500+refill;
}
export function businessAction(p,action,key,now=Date.now()){
  if(action==='brand'||action==='branch')return companyAction(p,action,key,scale(p));
  if(action==='rent_out'||action==='rent_return')return rentalAction(p,action,key,now);
  if(action==='fleetcare'){
    const cost=fleetCareCost(p,key);
    if(!cost||cost>p.balance)throw Error('Vehicle unavailable');
    return {...p,balance:p.balance-cost,garage:{...p.garage,[key]:{...p.garage[key],damage:0,energy:100}}};
  }
  if(['recruit','haul','payout'].includes(action))return transportAction(p,action,key,now);
  const args=key.split(':'),[kind,driver,vehicle]=args;
  if(!Object.hasOwn(companies,kind)||p.active)throw Error('Unavailable business');
  const company=companies[kind],old=p.business?.[kind];
  const business={...p.business};
  if(action==='invest'&&!old&&args.length===1&&canFound(p,kind)&&p.balance>=capital(p,kind)){
    const cost=capital(p,kind);
    business[kind]={cost,count:0,gross:0,expenses:0};
    return {...p,business,balance:p.balance-cost};
  }
  if(kind==='transport')throw Error('Use fleet dispatch');
  if(action==='dispatch'&&old&&!old.shift){
    if(args.length===2&&kind!=='delivery'){
      if(!Object.hasOwn(staff,driver)||hired(p,driver))throw Error('Unavailable staff');
    }else if(args.length===3){
      if(!Object.hasOwn(drivers,driver)||drivers[driver].carrierOnly||hired(p,driver)||!canAssign(p,vehicle))throw Error('Unavailable team');
    }else if(args.length!==1||kind==='delivery')throw Error('Team required');
    const shift={...forecast(p,kind,driver,vehicle),id:p.revision,due:now+shiftMs,driver:driver??null,vehicle:vehicle??null};
    business[kind]={...old,shift};
    return {...p,business};
  }
  const shift=old?.shift;
  if(action==='settle'&&shift&&args.length===2&&driver===String(shift.id)&&now>=shift.due){
    business[kind]={...old,shift:null,last:shift,count:old.count+1,gross:old.gross+shift.gross,
      expenses:old.expenses+shift.expenses+shift.travel+shift.wage};
    return {...p,business,balance:p.balance+shift.net};
  }
  throw Error('Invalid business transition');
}

// Each recruited driver uses a separate business slot. Existing vehicle and
// staff reservations therefore also cover freight shifts and the second-hand market.
export const routes={
  local:{label:'Nội thành',hours:2,gross:170000,expenses:55000,wage:30000,travel:15000},
  regional:{label:'Liên tỉnh',hours:4,gross:410000,expenses:130000,wage:60000,travel:40000},
  airport:{label:'Đón khách sân bay',hours:5,gross:560000,expenses:155000,wage:85000,travel:55000},
  port:{label:'Container đường dài',hours:8,gross:990000,expenses:290000,wage:135000,travel:105000},
  depot:{label:'Cảng và kho vận',hours:6,gross:690000,expenses:205000,wage:95000,travel:70000}
};
export const haulVehicle=(id,route,vehicle)=>route==='port'?vehicle==='truck-c1':vehicleClass(vehicle)===drivers[id].specialty;
export const haulRoutes=id=>id==='lan'?['airport']:id==='an'?['local']:id==='vy'?['local','regional']:['regional','depot','port'];
export const fleetSlot=id=>'fleet_'+id;
export const hiringCost=(p,id)=>({an:120000,vy:200000,lan:280000,son:320000})[id]*scale(p);
export function transportQuote(p,id,route){
  const plan=routes[route],level=Math.min(5,Math.floor((p.business?.[fleetSlot(id)]?.count??0)/3));
  const m=scale(p);
  const branch=branchFor(p.business?.transport,route);
  const bonus=(branches[branch]?.bonus??0)*m;
  const gross=(plan.gross+level*5000)*m+bonus;
  return {gross,expenses:plan.expenses*m,wage:plan.wage*m,travel:plan.travel*m,
    net:gross-(plan.expenses+plan.wage+plan.travel)*m,level,...(branch?{branch,bonus}:{})};
}
export function transportAction(p,action,key,now){
  const [id,vehicle,route,...extra]=key.split(':');
  if(p.active||!p.business?.transport||!Object.hasOwn(drivers,id)||extra.length)throw Error('Invalid carrier');
  const business={...p.business},slot=fleetSlot(id),job=business[slot],shift=job?.shift;
  if(action==='recruit'&&!job&&!hired(p,id)&&vehicle===undefined){
    const cost=hiringCost(p,id);
    if(p.balance<cost)throw Error('Insufficient funds');
    business[slot]={cost,count:0,gross:0,expenses:0};
    return {...p,business,balance:p.balance-cost};
  }
  if(action==='haul'&&job&&!shift&&!hired(p,id)&&haulRoutes(id).includes(route)&&
     canAssign(p,vehicle)&&haulVehicle(id,route,vehicle)){
    const hours=hoursUsed(job,now)+routes[route].hours;
    if(hours>fleetLimit)throw Error('Daily fleet limit');
    business[slot]={...job,day:fleetDay(now),hours,shift:{...transportQuote(p,id,route),id:p.revision,vehicle,driver:id,route,
      due:now+routes[route].hours*3600000}};
    return {...p,business};
  }
  if(action==='payout'&&shift&&route===undefined&&vehicle===String(shift.id)&&now>=shift.due){
    business[slot]={...job,wages:(job.wages??0)+shift.wage,travel:(job.travel??0)+shift.travel,
      count:job.count+1,shift:null,last:shift,gross:job.gross+shift.gross,
      expenses:job.expenses+shift.gross-shift.net};
    return {...p,business,balance:p.balance+shift.net};
  }
  throw Error('Invalid fleet action');
}

export const renters={
  2:{name:'Khánh An',trip:'Đi nội thành'},
  6:{name:'Hải Nam',trip:'Làm việc ngoại thành'},
  12:{name:'Bảo Trâm',trip:'Đi liên tỉnh'}
};
export const rentalSlot=id=>'rental_'+id;
export function rentQuote(p,vehicle,hours){
  if(!Object.hasOwn(renters,hours))throw Error('Invalid rental term');
  const rate=scale(p)*{bike:4000,car:20000,truck:36000}[vehicleClass(vehicle)];
  const gross=rate*Number(hours),expenses=gross/5;
  return {vehicle,hours:Number(hours),deposit:rate*4,gross,expenses,net:gross-expenses};
}
function rentalAction(p,action,key,now){
  const [id,arg,...extra]=key.split(':');
  if(p.active||extra.length||!p.owned.includes(id)||p.vehicle===id)throw Error('Unavailable rental');
  const slot=rentalSlot(id),shop=p.business?.[slot]??{cost:0,count:0,gross:0,expenses:0};
  const business={...p.business};
  if(action==='rent_out'){
    if(!canAssign(p,id))throw Error('Unavailable rental');
    const quote=rentQuote(p,id,arg);
    business[slot]={...shop,shift:{...quote,id:p.revision,due:now+quote.hours*3600000}};
    return {...p,business};
  }
  const s=shop.shift;
  if(s?.vehicle!==id||arg!==String(s.id)||!(now>=s.due))throw Error('Rental not due');
  business[slot]={...shop,shift:null,last:s,count:shop.count+1,gross:shop.gross+s.gross,expenses:shop.expenses+s.expenses};
  return {...p,balance:p.balance+s.net,business};
}

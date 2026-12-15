// Amounts in the legacy economy, scaled together for bicycle-start profiles.
export const companies={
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
  son:{name:'Hoàng Sơn',specialty:'truck'}
};
export const staff={
  mai:{name:'Ngọc Mai',role:'Bán hàng',specialty:['shop','flowers']},
  linh:{name:'Khánh Linh',role:'Pha chế',specialty:['cafe','tea']},
  bao:{name:'Quốc Bảo',role:'Kỹ thuật',specialty:['garage','fuel']}
};
export const shiftMs=4*3600000;
export const businessActions=['invest','dispatch','settle'];
export const assigned=(p,vehicle)=>Object.values(p.business??{}).some(b=>b.shift?.vehicle===vehicle);
export const hired=(p,driver)=>Object.values(p.business??{}).some(b=>b.shift?.driver===driver);
export const vehicleClass=id=>['truck-c1','tipper','coach'].includes(id)?'truck':id.startsWith('dat-')?'bike':'car';
export const classNames={bike:'Xe hai bánh',car:'Ô tô con',truck:'Xe tải và xe khách'};
const scale=p=>p.owned.includes('dat-city-bike')?10:1;
export const capital=(p,key)=>companies[key].cost*scale(p);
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
export function businessAction(p,action,key,now=Date.now()){
  const args=key.split(':'),[kind,driver,vehicle]=args;
  if(!Object.hasOwn(companies,kind)||p.active)throw Error('Unavailable business');
  const company=companies[kind],old=p.business?.[kind];
  const business={...p.business};
  if(action==='invest'&&!old&&args.length===1&&p.xp>=company.xp&&p.balance>=capital(p,kind)){
    const cost=capital(p,kind);
    business[kind]={cost,count:0,gross:0,expenses:0};
    return {...p,business,balance:p.balance-cost};
  }
  if(action==='dispatch'&&old&&!old.shift){
    if(args.length===2&&kind!=='delivery'){
      if(!Object.hasOwn(staff,driver)||hired(p,driver))throw Error('Unavailable staff');
    }else if(args.length===3){
      if(!Object.hasOwn(drivers,driver)||hired(p,driver)||!canAssign(p,vehicle))throw Error('Unavailable team');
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

export const supplies={
  coffee:{label:'Cà phê sữa',price:18000,effect:'Chạy nhanh hơn trong 5 phút'},
  milkTea:{label:'Trà sữa',price:25000,effect:'Nhảy mừng và vẫy tay'},
  pho:{label:'Phở bò',price:40000,effect:'+5% XP nghề trong 10 phút'},
  bread:{label:'Bánh mì',price:12000,effect:'Hồi đầy sức chạy và đạp xe'},
  water:{label:'Nước suối',price:8000,effect:'Tăng sức trong 90 giây'}
};

export function effectSeconds(car,id,now=Date.now()){
  if(id==='water')return Math.max(0,Math.ceil((car.boostUntil??0)-car.datClock));
  const until=id==='pho'?car.mealUntil:id==='coffee'?car.coffeeUntil:0;
  return Math.max(0,Math.ceil(((until??0)-now)/1000));
}

export function changeSupply(profile,action,key){
  if(!Object.hasOwn(supplies,key)||!['supply','consume'].includes(action))throw Error('Unknown supply');
  const count=profile.supplies?.[key]??0;
  const buy=action==='supply';
  const balance=profile.balance-(buy?supplies[key].price:0);
  if(balance<0||(buy?count>=9:count<=0))throw Error('Unavailable supply');
  const life={...profile.driver_life};
  if(!buy&&key==='pho')life.meal=Date.now()+600000;
  if(!buy&&key==='coffee')life.coffee=Date.now()+300000;
  return {...profile,balance,driver_life:life,supplies:{...profile.supplies,[key]:count+(buy?1:-1)}};
}

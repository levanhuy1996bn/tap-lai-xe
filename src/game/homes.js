// Reserved level lots on the vdo3 career map. Keys and prices match vdo_career.
export const homes = {
  creek:{label:'Bến Suối',land:160000,price:400000,x:318.8903,z:-111.9033,side:-1},
  grove:{label:'Vườn Trúc',land:250000,price:490000,x:918.076,z:-88.8203,side:1},
  tile:{label:'Nhà mái ngói',price:85000,x:388.8903,z:-111.9033,side:-1},
  garden:{label:'Nhà sân vườn',price:240000,x:938.076,z:-88.8203,side:1},
};
// Keep both axle orientations inside the server's original parking tolerance.
export const homePad=vehicle=>vehicle?.id==='coach'?{depth:10.4,offset:1.1}:{depth:7.2,offset:0};
export function homeBay(key,vehicle){
  const h=homes[key];
  return {x:h.x-2*h.side,z:h.z+h.side*homePad(vehicle).offset,yaw:h.side===1?0:Math.PI};
}
export function inHomeBay(car,key){
  const bay=homeBay(key,car.vehicle);
  const {front,rear,halfWidth}=car.vehicle.body;
  const middle=(front+rear)/2, length=(rear-front)/2;
  const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw);
  return Math.abs(car.speed)<.1 && Math.abs(car.z-homes[key].z)<=3.6 && Math.abs(car.x-bay.x)<=1.85 &&
    Math.abs(car.x+middle*sin-bay.x)+Math.abs(sin)*length+Math.abs(cos)*halfWidth<=1.85 &&
    Math.abs(car.z+middle*cos-bay.z)+Math.abs(cos)*length+Math.abs(sin)*halfWidth<=homePad(car.vehicle).depth/2;
}

export const furnishings={
  bed:['Giường',0],plant:['Cây cảnh',15000],desk:['Bàn làm việc',65000],
  sofa:['Sofa',120000],lamp:['Đèn đọc sách',25000],rug:['Thảm',40000]
};
export const layout=(p,home)=>p.estate?.rooms?.[home]??{bed:0};
export const rentRate=(prices,home)=>Math.floor(prices[home].price*.05);
export const designs={modern:{name:'Nhà cấp 4',cost:240000},duplex:{name:'Nhà phố hai tầng',cost:350000},apartment:{name:'Căn hộ chung cư',cost:420000}};
export const housingScale=p=>p.owned.includes('dat-city-bike')?100:1;
export const capacity=(p,home)=>p.estate?.capacity?.[home]??3;
export const expansionFee=(p,home)=>capacity(p,home)===9?null:(capacity(p,home)===3?90000:160000)*housingScale(p);
export const themes={
  oak:['Gỗ ấm','#ce995f','#f3d6a0','#92ac9c'],
  sea:['Ven biển','#d2c7ac','#dce7e8','#438796'],
  rose:['Đất nung','#a56850','#f2d2bb','#bc7770']
};
export function homeType(home,design){
  return designs[design]?.name??({room:'Phòng trọ',tile:'Nhà phố mái ngói',garden:'Biệt thự sân vườn'}[home]??'Nhà riêng');
}
export function resale(p,key,prices){
  const h=prices[key],design=designs[p.estate?.plots?.[key]];
  if(!h||!p.homes?.includes(key)||p.home===key||p.active||p.estate?.leases?.[key]||
     Object.values(p.estate?.yard??{}).some(v=>v.startsWith(key+':'))||h.land&&!design)return 0;
  return Math.floor((h.land?h.land+design.cost*housingScale(p):h.price)*7/10);
}
export const homeActions=['arrange','decorate','sellhome','build','expand','furnish','sleep','yard','driveout','lease','collect'];
export function estateAction(p,action,key,prices,now=Date.now()){
  const [home,item,cell,...extra]=key.split(':');
  const e={...p.estate};
  if(action==='build'){
    const plot=e.plots?.[home];
    if(p.active||!prices[home]?.land||plot!=='land'||p.homes?.includes(home)||!Object.hasOwn(designs,item)||cell!==undefined)throw Error('Invalid construction');
    const fee=designs[item].cost*housingScale(p);
    if(p.balance<fee)throw Error('Insufficient funds');
    return {...p,balance:p.balance-fee,homes:[...(p.homes??[]),home],estate:{...e,plots:{...e.plots,[home]:item}}};
  }
  const lease=e.leases?.[home];
  if(p.active||!p.homes?.includes(home)||extra.length||!!lease!==(action==='collect'))throw Error('Unavailable home');
  const yard={...e.yard};
  const next={...p,estate:e};
  if(action==='sellhome'){
    const price=resale(p,home,prices);
    if(!price||item!==undefined)throw Error('Unavailable home');
    next.homes=p.homes.filter(id=>id!==home);
    next.balance+=price;
    for(const name of ['rooms','capacity','plots','themes'])if(e[name]){
      e[name]={...e[name]};
      delete e[name][home];
    }
  }else if(action==='arrange'){
    const room=decodeRoom(cell);
    const current=layout(p,home);
    if(!room||!Object.hasOwn(themes,item)||!sameItems(current,room))throw Error('Invalid layout');
    e.rooms={...e.rooms,[home]:room};
    e.themes={...e.themes,[home]:item};
  }else if(action==='decorate'&&Object.hasOwn(themes,item)&&cell===undefined){
    e.themes={...e.themes,[home]:item};
  }else if(action==='expand'&&home!=='room'&&item===undefined){
    const fee=expansionFee(p,home);
    if(!fee||p.balance<fee)throw Error('Cannot expand');
    next.balance-=fee;
    e.capacity={...e.capacity,[home]:capacity(p,home)+3};
  }else if(action==='furnish'){
    const room=layout(p,home);
    if(!Object.hasOwn(furnishings,item)||!/^([0-9]|1[01])$/.test(cell)||Object.values(room).includes(+cell))throw Error('Invalid placement');
    const price=Object.hasOwn(room,item)?0:furnishings[item][1];
    if(p.balance<price)throw Error('Insufficient funds');
    next.balance-=price;
    e.rooms={...e.rooms,[home]:{...room,[item]:+cell}};
  }else if(action==='sleep' && ['6','12','18','22'].includes(item)){
    const hour=3600000,day=24*hour;
    const current=now+(e.offset??0);
    const wake=Math.floor((current+7*hour)/day)*day+(Number(item)-7)*hour;
    e.offset=wake+(wake<=current?day:0)-now;
    next.home=home;
  }else if(action==='yard' && p.owned.includes(item) && /^[0-9]$/.test(cell) && +cell<=capacity(p,home)){
    const slot=home+':'+cell;
    if(cell==='0'){
      if(!yard[item]?.startsWith(home+':'))throw Error('Not parked here');
      delete yard[item];
    }else{
      if(Object.values(yard).includes(slot))throw Error('Occupied');
      yard[item]=slot;
    }
    e.yard=yard;
  }else if(action==='driveout' && p.owned.includes(item) && cell===undefined && yard[item]?.startsWith(home+':') && (p.garage?.[item]?.damage??0)<100 && (p.garage?.[item]?.energy??100)>0){
    next.home=home;
    next.vehicle=item;
  }else if(action==='lease' && home!=='room' && p.home!==home && !Object.values(yard).some(v=>v.startsWith(home+':'))){
    e.leases={...e.leases,[home]:{due:now+86400000,amount:rentRate(prices,home)}};
  }else if(action==='collect' && lease?.due<=now){
    next.balance+=lease.amount;
    e.leases={...e.leases};
    delete e.leases[home];
  }else throw Error('Invalid home action');
  return next;
}

// Order is shared with migration 048. x denotes an item the player does not own.
const order=['bed','plant','desk','sofa','lamp','rug'];
export function encodeRoom(room){
  return order.map(id=>room[id]==null?'x':room[id].toString(12)).join('');
}
export function decodeRoom(code){
  if(typeof code!=='string'||!/^[0-9ab][0-9abx]{5}$/.test(code))return null;
  const slots=code.replaceAll('x','');
  if(new Set(slots).size!==slots.length)return null;
  return Object.fromEntries(order.flatMap((id,i)=>code[i]==='x'?[]:[[id,parseInt(code[i],12)]]));
}
export function sameItems(a,b){
  return order.every(id=>Object.hasOwn(a,id)===Object.hasOwn(b,id));
}
export function arrangeRoom(current,pattern){
  const result={},used=new Set();
  for(const id of order)if(current[id]!=null&&pattern[id]!=null){
    result[id]=pattern[id];
    used.add(pattern[id]);
  }
  for(const id of order)if(current[id]!=null&&result[id]==null){
    const cell=used.has(current[id])?[0,3,7,4,8,11,1,2,5,6,9,10].find(n=>!used.has(n)):current[id];
    result[id]=cell;
    used.add(cell);
  }
  return result;
}

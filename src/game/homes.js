// Reserved level lots on the vdo3 career map. Keys and prices match vdo_career.
export const homes = {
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
export const homeActions=['furnish','sleep','yard','driveout','lease','collect'];
export function estateAction(p,action,key,prices,now=Date.now()){
  const [home,item,cell,...extra]=key.split(':');
  const e={...p.estate};
  const lease=e.leases?.[home];
  if(p.active||!p.homes?.includes(home)||extra.length||!!lease!==(action==='collect'))throw Error('Unavailable home');
  const yard={...e.yard};
  const next={...p,estate:e};
  if(action==='furnish'){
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
  }else if(action==='yard' && p.owned.includes(item) && /^[0-3]$/.test(cell)){
    const slot=home+':'+cell;
    if(cell==='0'){
      if(!yard[item]?.startsWith(home+':'))throw Error('Not parked here');
      delete yard[item];
    }else{
      if(Object.values(yard).includes(slot))throw Error('Occupied');
      yard[item]=slot;
    }
    e.yard=yard;
  }else if(action==='driveout' && p.owned.includes(item) && yard[item]?.startsWith(home+':')){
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

export const riverX=-325,dockZ=480,fare=5000,crossingTime=14;
export const bank=40,channel={start:410,end:610,bed:-2,current:1.4};
export const ports=[-1,1].map(side=>{
  const x=riverX+side*51;
  return {id:side<0?'west':'east',side,x,z:dockZ,label:'Bến phà Hồ Sen · Bờ '+(side<0?'Tây':'Đông'),
    stop:{x,z:dockZ},color:'#14688a',icon:'P'};
});

export function ticketPort(p){
  return ports.find(port=>Math.abs(port.x-p.x)<=8&&Math.abs(port.z-p.z)<=4);
}

export function buyTicket(profile,key,p){
  if(!p||ticketPort(p)?.id!==key||!(Math.abs(p.speed)<.1)||profile.balance<fare)throw Error('Invalid ferry ticket');
  return {...profile,balance:profile.balance-fare};
}

export function boardFerry(car,port){
  if(car.ferry||!port||ticketPort(car.onFoot??car)!==port)return;
  car.ferry={phase:'boarding',side:port.side,x:riverX+port.side*28,elapsed:0,
    safe:{x:port.x,z:dockZ,yaw:port.side*Math.PI/2}};
}

export const lowBridge={z:390,waterTop:-.62,waterLength:13,deckY:3.72,slab:.52,pierSpacing:20,pierWidth:1.5};
export const inlet={start:lowBridge.z-lowBridge.waterLength/2,end:channel.start,
 halfWidth:(lowBridge.pierSpacing-lowBridge.pierWidth)/2,deckEnd:lowBridge.z+8};
export function riverHalfWidth(z){
  if(z>=inlet.start&&z<=inlet.end)return inlet.halfWidth;
  return z>channel.start&&z<channel.end?bank:0;
}
export function inRiver(route,p){
  return !!route.ports&&Math.abs(p.x-riverX)<riverHalfWidth(p.z);
}

export function offDeck(route,car,p){
  if(p.z<=inlet.deckEnd||!inRiver(route,p))return false;
  const f=car.ferry;
  return !f||Math.abs(p.x-f.x)>11.99||Math.abs(p.z-dockZ)>3.6;
}

export function centered(car){
  const p=car.onFoot??car,f=car.ferry;
  if(!f||f.phase!=='boarding'||Math.abs(p.bike?.speed??p.speed)>=.1)return false;
  const {front,rear,halfWidth}= (p.bike??car).vehicle.body;
  const dx=p.x-f.x-Math.sin(p.yaw)*(p.bike?0:-(front+rear)/2);
  return Math.abs(dx)<2.2&&Math.abs(p.z-dockZ)<1.8&&Math.sin(p.yaw)*f.side>.97&&
    Math.abs(p.z-dockZ)+Math.abs(Math.cos(p.yaw))*Math.max(-front,rear)+halfWidth<4;
}

export function advanceFerry(car,dt){
  const f=car.ferry;
  if(!f)return false;
  const p=car.onFoot??car;
  if(f.phase==='arrived'){
    if((riverX-p.x)*f.side>50)delete car.ferry;
    return false;
  }
  if(f.phase==='boarding'){
    if(Math.hypot(p.x-f.safe.x,p.z-f.safe.z)>43){
      delete car.ferry;
      return false;
    }
    if(!centered(car))return false;
    f.phase='sailing';
    (p.bike??car).speed=0;
  }
  f.elapsed=Math.min(crossingTime,f.elapsed+dt);
  const t=f.elapsed/crossingTime;
  const x=riverX+28*f.side*Math.cos(t*Math.PI);
  const shift=x-f.x;
  p.x+=shift;
  if(p.bike&&p.footprint)p.footprint.x+=shift;
  f.x=x;
  if(t===1){
    f.phase='arrived';
    f.safe={x:riverX-f.side*51,z:dockZ,yaw:p.yaw};
  }
  return true;
}

export function ferryPrompt(car,career,balance){
  const p=car.onFoot??car,f=car.ferry;
  if(f?.phase==='sailing')return {text:'Đang qua sông · '+Math.ceil(crossingTime-f.elapsed)+' giây'};
  if(f?.phase==='arrived')return {text:'Đã cập bến · Lái thẳng lên bờ'};
  if(f?.phase==='boarding'){
    if(Math.sin(p.yaw)*f.side<.97)return {text:'Hướng đầu xe về phía phà'};
    const {front,rear}= (p.bike??car).vehicle.body;
    const gap=(p.x-f.x)*f.side+(p.bike?0:(front+rear)/2);
    if(gap < -2.2)return {text:'Lùi lại '+Math.round(-gap)+' m vào ô vàng'};
    return {text:gap>2.2?'Lái vào ô vàng · '+Math.round(gap)+' m':'Dừng giữa ô vàng trên phà'};
  }
  const port=ticketPort(p);
  if(!port)return null;
  if(Math.abs(p.bike?.speed??p.speed)>=.1)return {text:'Dừng xe để lấy vé phà'};
  if(career&&balance<fare)return {text:'Chưa đủ 5.000 ₫ mua vé phà'};
  return {port,text:career?'Mua vé phà · 5.000 ₫':'Lấy vé phà miễn phí'};
}

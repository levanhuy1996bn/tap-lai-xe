import {datHour} from '../dat-clock.js';

export function dashboard(car,gps,turn){
  const energy=Number.isFinite(car.energy)?Math.ceil(car.energy):null;
  const limit=car.roadLimit;
  const speed=Math.round(Math.abs(car.speed)*3.6);
  const minutes=Math.floor(datHour(car)*60);
  const time=Number.isFinite(minutes)?[Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':'):'';
  const fuel=energy==null?'':(car.vehicle.motor==='electric'?'PIN ':'XĂNG ')+energy+'%';
  const warning=car.damage>=75?'KIỂM TRA XE':energy!=null&&energy<15?fuel:
    limit>0&&speed>limit?'QUÁ TỐC ĐỘ':'';
  const distance=gps?.metres;
  const route=Number.isFinite(distance)?distance<10?'Gần điểm đến':turn?
    'Rẽ '+turn.side+' · '+turn.metres+' m':distance>=1000?(distance/1000).toFixed(1)+' km':Math.round(distance)+' m':'';
  const heading=(360+Math.round(-car.yaw*180/Math.PI))%360;
  const status=warning||[time,fuel,limit>0?limit+' km/h':''].filter(Boolean).join('   ·   ');
  return {status,warning,route,heading};
}

// Plot a heading-up route in metres. Clip at the bezel, without rescaling
// the entire route whenever the destination changes.
export function drawNavigation(ctx,car,gps,box,color){
  const {x,y,w,h}=box;
  const scale=Math.min(w,h)/105;
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.translate(x+w/2,y+h*.79);
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,0);
  for(const p of gps.points){
    const dx=p.x-car.x,dz=p.z-car.z;
    ctx.lineTo((dx*c-dz*s)*scale,(dx*s+dz*c)*scale);
    if(dx*dx+dz*dz>22500)break;
  }
  ctx.strokeStyle=color;ctx.lineWidth=Math.max(5,h*.049);ctx.stroke();
  const r=h*.087;
  ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.77,r);ctx.lineTo(0,r*.5);ctx.lineTo(-r*.77,r);
  ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
  ctx.restore();
}

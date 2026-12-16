import {datHour} from '../dat-clock.js';

// Only the wheel closest to the last impact loses pressure.
export function tyreCompression(damage,hit,tire){
  if(!hit||!(damage>55)||!tire)return 0;
  const front=hit!=='rear';
  if(front!==tire.front||(hit==='left')!==(tire.x<0))return 0;
  return Math.min(.24,(damage-55)*.006);
}

export function dashboard(car,gps,turn){
  const energy=Number.isFinite(car.energy)?Math.ceil(car.energy):null;
  const limit=car.roadLimit;
  const speed=Math.round(Math.abs(car.speed)*3.6);
  const minutes=Math.floor(datHour(car)*60);
  const time=Number.isFinite(minutes)?[Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':'):'';
  const fuel=energy==null?'':(car.vehicle.motor==='electric'?'PIN ':'XĂNG ')+energy+'%';
  const warning=car.damage>=75?(car.hitSide?'KIỂM TRA LỐP':'KIỂM TRA XE'):energy!=null&&energy<15?fuel:
    limit>0&&speed>limit?'QUÁ TỐC ĐỘ':'';
  const distance=gps?.metres;
  const route=Number.isFinite(distance)?distance<10?'Gần điểm đến':turn?
    'Rẽ '+turn.side+' · '+turn.metres+' m':distance>=1000?(distance/1000).toFixed(1)+' km':Math.round(distance)+' m':'';
  const heading=(Math.round(-car.yaw*180/Math.PI)%360+360)%360;
  const status=warning||[time,fuel,limit>0?limit+' km/h':''].filter(Boolean).join('   ·   ');
  return {status,warning,route,heading};
}

// Plot a heading-up route in metres. Clip at the bezel, without rescaling
// the entire route whenever the destination changes.
export function drawNavigation(ctx,car,gps,box,color){
  const {x,y,w,h}=box;
  // See more of the road at speed and zoom in again on the final approach.
  const range=Number.isFinite(gps.metres)&&gps.metres<45?62:105+Math.min(90,Math.abs(car.speed??0)*3);
  const scale=Math.min(w,h)/range;
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.translate(x+w/2,y+h*.79);
  ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,0);
  for(const p of gps.points){
    const dx=p.x-car.x,dz=p.z-car.z;
    ctx.lineTo((dx*c-dz*s)*scale,(dx*s+dz*c)*scale);
    if(dx*dx+dz*dz>range*range*2.25)break;
  }
  ctx.strokeStyle='#071c2c';ctx.lineWidth=Math.max(9,h*.085);ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=Math.max(5,h*.049);ctx.stroke();
  const r=h*.087;
  ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.77,r);ctx.lineTo(0,r*.5);ctx.lineTo(-r*.77,r);
  ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
  ctx.restore();
}

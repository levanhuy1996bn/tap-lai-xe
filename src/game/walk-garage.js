export const stallX=i=>(i-1)*5;
export const stallZ=-4.6;
export const entry=4;
export const resetWalker=()=>({x:0,z:6.6,yaw:0,distance:0,moving:false});
export function stallBox(vehicle,i){
  const bike=vehicle.kind==='motorcycle'||vehicle.kind==='bicycle';
  const length=bike?vehicle.wheelbase+2*vehicle.wheelRadius:vehicle.body.rear-vehicle.body.front;
  return {x:stallX(i),z:stallZ,w:bike?.42:vehicle.body.halfWidth,h:length/2};
}
export function stepGarage(p,keys,dt,door,boxes){
  const turn=Number(keys.has('q'))-Number(keys.has('e'));
  p.yaw+=turn*dt*1.9;
  const lateral=Number(keys.has('d'))-Number(keys.has('a'));
  const forward=Number(keys.has('w'))-Number(keys.has('s'));
  const step=3.8*dt/Math.max(1,Math.hypot(lateral,forward));
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),ox=p.x,oz=p.z;
  function clear(x,z){
    if(Math.abs(x)>7.55||z< -11.6||z>7.4)return false;
    if(z>entry-.4&&Math.abs(x)>2.65)return false;
    if(door<.95&&Math.abs(z-entry)<.4)return false;
    return !boxes.some(b=>b&&Math.abs(x-b.x)<b.w+.38&&Math.abs(z-b.z)<b.h+.38);
  }
  const x=ox+step*(lateral*c-forward*s),z=oz-step*(forward*c+lateral*s);
  if(clear(x,oz))p.x=x;
  if(clear(p.x,z))p.z=z;
  const walked=Math.hypot(p.x-ox,p.z-oz);
  p.moving=walked>.001;p.distance+=walked;
  if(p.z>entry-.4)return -1;
  let nearest=-1,limit=2.55;
  boxes.forEach((b,i)=>{
    if(!b)return;
    const distance=Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.w),Math.max(0,Math.abs(p.z-b.z)-b.h));
    if(distance<limit){nearest=i;limit=distance}
  });
  return nearest>=0?nearest:boxes.findIndex((b,i)=>!b&&Math.abs(p.x-stallX(i))<2&&Math.abs(p.z-stallZ)<5);
}

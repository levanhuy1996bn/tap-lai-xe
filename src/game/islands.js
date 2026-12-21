// World coordinates. The west pier faces open water, swimmers stay east of the buoys.
export const islands=[
  {x:-924,z:830,name:'Đảo San Hô',color:'#ec6748',support:11},
  {x:-1110,z:630,name:'Đảo Hải Âu',color:'#138995',support:13},
  {x:-934,z:404,name:'Đảo Ngọc Trai',color:'#9364bf',support:15}
];
export const ports=islands.map(({x,z},i)=>({
  id:'yacht'+i,name:'Du thuyền → '+islands[(i+1)%3].name,harbor:true,
  x:x-40+582,z:z-320,angle:-Math.PI/2,seats:2,period:12,index:i
}));
export function islandAt(x,z){
  return x< -850&&islands.find(a=>Math.hypot(x-a.x,z-a.z)<=46);
}
export function pier(x,z){
  return x<=-23&&x>=-40.5&&Math.abs(z)<=8;
}
export function islandWalk(a,x,z){
  const u=x-a.x,v=z-a.z;
  if(pier(u,v))return !((Math.abs(u+34.8)<1.1&&Math.abs(v+5)<1.6));
  if(u<0&&Math.hypot(u,v)>30)return false;
  if(Math.hypot(u+13,Math.abs(v)-18)<4.6)return false;
  for(let j=0;j<4;j++){
    if(Math.abs(u-23+j*3)<1.85&&Math.abs(Math.abs(v)-5-j*4)<1.3)return false;
  }
  return !(Math.abs(u)<1.8&&Math.abs(v)<1.8);
}
export function surf(x,z,t){
  const a=islandAt(x,z);
  if(!a||x<a.x)return;
  const d=Math.hypot(x-a.x,z-a.z)-30;
  if(d<=0)return;
  return {id:'sea',depth:Math.min(1,d/3),surface:-.18+.045*Math.sin(t*2+z),vx:.09*Math.cos(t),vz:.07*Math.sin(t*.8)};
}
export const crossing=60;
export function yachtPose(i,time){
  const a=islands[i],b=islands[(i+1)%3];
  const u=Math.min(1,Math.max(0,(time-6)/(crossing-12)));
  const f=u*u*(3-2*u),arc=i===2?334:65;
  const dx=b.x-a.x-arc*Math.PI*Math.cos(f*Math.PI),dz=b.z-a.z;
  const heading=dz>0?Math.atan2(dx,dz)+Math.PI:Math.atan2(-dx,-dz);
  const turn=Math.min(1,u*10,(1-u)*10);
  return {x:a.x-44+(b.x-a.x)*f-arc*Math.sin(f*Math.PI),z:a.z+dz*f,
    yaw:heading*turn+(dz>0&&u>.5?2*Math.PI*(1-turn):0),y:.78+.046*Math.sin(time*Math.PI),f};
}
export function boardYacht(car,index){
  const p=car.onFoot;
  delete p.admission;
  p.ride={id:'yacht',index,start:Math.ceil(car.datClock/crossing)*crossing,inside:false};
  p.moving=false;
}
export function stepYacht(car,dt){
  const p=car.onFoot,r=p.ride,t=car.datClock-r.start;
  if(t<0){car.notice='Chờ du thuyền · '+Math.ceil(-t)+' giây';return}
  const dest=islands[(r.index+1)%3],pose=yachtPose(r.index,t);
  const ramp=Math.min(1,Math.max(0,Math.min(t,crossing-t)/4));
  p.x=pose.x+4*(1-ramp);p.z=pose.z;
  p.yaw=p.facing=ramp===1?pose.yaw:t<6?Math.PI/2:-Math.PI/2;
  r.height=.15+(pose.y-.15)*ramp;r.inside=ramp===1;r.progress=pose.f;
  p.moving=!r.inside;p.stride=(p.stride??0)+dt*9;
  car.notice='Du thuyền · '+dest.name+' · '+Math.max(0,Math.ceil(crossing-t))+' giây';
  if(t>=crossing){
    delete p.ride;p.moving=false;
    car.notice=dest.name+' · Đi thẳng đến ga cáp treo hoặc bãi tắm';
  }
}

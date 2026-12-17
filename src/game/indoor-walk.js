export const levelHeight=3;
export const upstairsRoom={sofa:0,rug:5,desk:7,plant:8,lamp:2};
export const staircase=z=>Math.min(1,Math.max(0,(2.25-z)/4.5));
export function newResident(){
  return {x:0,z:3.33,y:0,floor:0,stairs:false,lift:null};
}
export const atLift=p=>!p.stairs&&p.x>5.5&&p.z>=2.85;
export function callLift(p){
  if(!atLift(p)||p.lift)return false;
  p.lift={elapsed:0,from:p.floor};
  return true;
}

function free(p,x,z,room,multi){
  if(x< -3.45||x>(multi?6.46:3.45)||z< -2.67||z>3.45)return false;
  if(room===fixedRooms.pool&&x<1.55&&z<2.35)return false;
  if(room===fixedRooms.kitchen&&x> -2&&z< -1.55)return false;
  if(multi){
    if(x>5.25&&z<2.85)return false;
    if(p.floor&&!p.stairs&&x>3.55&&z>=2.25&&z<2.84)return false;
    if(p.stairs&&z>-2.25&&z<2.25)return x>=4&&x<=5;
    if(x>=3.6&&x<=5.38&&Math.abs(z)<2.25){
      if(x<4||x>5||p.floor===1&&p.z>2.25||!p.floor&&p.z< -2.25)return false;
      if(!p.stairs&&Math.abs(p.z)<2.25)return false;
    }
    if(x>3.56&&z<=-2.25&&!p.floor&&!p.stairs)return false;
  }
  return Object.entries(p.floor?upstairsRoom:room).every(([id,slot])=>id==='rug'||slot==null||
    Math.abs(x-(slot%4-1.5)*1.8)>(id==='plant'||id==='lamp'?.5:.97)||
    Math.abs(z-(Math.floor(slot/4)-1)*1.85)>(id==='bed'?1.04:.63));
}

export function stepResident(p,x,z,dt,room,multi){
  if(p.lift){
    const lift=p.lift;
    lift.elapsed+=dt;
    const u=Math.min(1,lift.elapsed/2);
    p.y=levelHeight*(lift.from+(1-2*lift.from)*u*u*(3-2*u));
    if(u===1){p.floor=1-lift.from;p.lift=null}
    return;
  }
  const step=Math.min(.05,dt)*1.95/Math.max(1,Math.hypot(x,z));
  if(x&&free(p,p.x+x*step,p.z,room,multi))p.x+=x*step;
  if(z&&free(p,p.x,p.z+z*step,room,multi))p.z+=z*step;
  const wasStairs=p.stairs;
  p.stairs=multi&&p.x>=4&&p.x<=5&&Math.abs(p.z)<2.25;
  if(p.stairs)p.y=levelHeight*staircase(p.z);
  else{
    if(wasStairs)p.floor=p.z<0?1:0;
    p.y=p.floor*levelHeight;
  }
}

export const roomNames={living:'Phòng khách',kitchen:'Bếp',bedroom:'Phòng ngủ',pool:'Vườn và hồ bơi',garden:'Sân vườn',balcony:'Ban công'};
export function roomsFor(home,design){
  if(home==='room')return ['living'];
  const outside=home==='garden'?'pool':design==='modern'?'garden':'balcony';
  return ['living','kitchen','bedroom',outside];
}
export const fixedRooms={
  kitchen:{plant:0,sofa:5,lamp:3},
  bedroom:{bed:1,plant:3,rug:5,lamp:0,desk:7},
  balcony:{plant:0,sofa:2,lamp:3},
  garden:{plant:1,sofa:6,lamp:3},
  pool:{sofa:7,plant:3}
};
export function furniturePoint(slot){
  return {x:(slot%4-1.5)*1.8,z:(Math.floor(slot/4)-1)*1.85};
}
export function stepHeight(z){
  const progress=staircase(z)*15;
  const t=Math.min(1,(progress%1)*3);
  return (Math.floor(progress)+t*t*(3-2*t))*.2;
}
